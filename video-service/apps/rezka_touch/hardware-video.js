'use strict';

const net = require('net');

const SOCKET = '/run/rezka-video-d/ctl.sock';
const FRAME_TIMEOUT = 3000;
let serial = 0;

function monoMs() {
    const t = process.hrtime();
    return t[0] * 1000 + Math.floor(t[1] / 1000000);
}

class HardwareVideo {
    constructor(format, target, onFrame, onFailure, onStats) {
        this.id = 'rezka-' + process.pid + '-' + ++serial;
        this.onFailure = onFailure;
        this.count = 0;
        this.bytes = 0;
        this.paused = true;
        this.since = monoMs();
        this.ctl = this._connect(SOCKET);
        let tail = '';
        this.ctl.setEncoding('utf8');
        this.ctl.on('data', chunk => {
            const lines = (tail + chunk).split('\n');
            tail = lines.pop();
            try {
                for (const line of lines) {
                    if (line.length > 4096) throw new Error('Invalid video service message');
                    const event = JSON.parse(line);
                    if (event.ev === 'hello' && !this.started && !this.closing) {
                        this.started = true;
                        this.command('start', format);
                        continue;
                    }
                    if (event.id !== this.id) continue;
                    if (event.ev === 'stopped' && this.closing) { this.ctl.end(); continue; }
                    if (this.closing) continue;
                    switch (event.ev) {
                    case 'started':
                        this.command('pause');
                        this.command('seek', { ms: target });
                        if (!this.closing) {
                            if (format.download && event.au === undefined) this.direct = true;
                            else this._openAu(event.au);
                        }
                        break;
                    case 'ready': this.ready = true; break;
                    case 'frame':
                        if (!this.frame || event.seq !== this.frame.seq) {
                            this.since = monoMs();
                            this.frame = { file: event.file, w: event.w, h: event.h, seq: event.seq };
                            onFrame(this.frame);
                        }
                        break;
                    case 'eof': this.eof = true; break;
                    case 'error': this._fail(new Error(event.msg || 'Video service error')); break;
                    case 'stats': if (onStats) onStats(event, Date.now()); break;
                    case 'stopped': throw new Error('Video service stopped');
                    }
                }
                if (tail.length > 4096) throw new Error('Invalid video service message');
            } catch (error) { this._fail(error); }
        });
    }

    _connect(file, isAu) {
        const socket = net.createConnection(file);
        const failed = error => {
            if (this.closing) return;
            // The AU socket can close before the daemon's error arrives on the control socket.
            if (isAu) {
                if (!this.auFailure) this.auFailure = { error, at: monoMs() };
            } else this._fail(error);
        };
        socket.on('error', failed);
        socket.on('close', () => {
            failed(new Error('Video service socket closed'));
            if (socket === this.ctl && this.closed) this.closed();
        });
        return socket;
    }

    _openAu(file) {
        if (typeof file !== 'string' || !/^\/run\/rezka-video-d\/session-[\w-]+\/au\.sock$/.test(file)) {
            throw new Error('Invalid video service AU socket');
        }
        this.au = this._connect(file, true);
        let tail = Buffer.alloc(0);
        this.au.on('data', chunk => {
            if (this.closing) return;
            tail = Buffer.concat([tail, chunk]);
            if (tail.length < 4) return;
            if (tail.length !== 4 || !this.ack || tail.readUInt32LE(0) !== this.count) {
                return this._fail(new Error('Invalid video service AU acknowledgement'));
            }
            tail = Buffer.alloc(0);
            const { resolve, bytes } = this.ack;
            this.ack = null;
            this.bytes += bytes;
            resolve();
        });
    }

    command(cmd, fields) {
        if (this.closing) return;
        if (!this.ctl.write(JSON.stringify(Object.assign({ cmd, id: this.id }, fields)) + '\n')) {
            this._fail(new Error('Video service control socket is backed up'));
        }
    }

    setPaused(paused) {
        if (this.paused === paused) return;
        this.command(paused ? 'pause' : 'resume');
        this.paused = paused;
        this.since = monoMs();
    }

    clock(elapsedMs, sampledAt) {
        this.command('clock', { elapsedMs, monoMs: sampledAt });
    }

    checkFrame() {
        if (this.auFailure) {
            if (monoMs() - this.auFailure.at >= FRAME_TIMEOUT) this._fail(this.auFailure.error);
            return;
        }
        if ((!this.frame || (!this.paused && !this.eof)) && monoMs() - this.since >= FRAME_TIMEOUT) {
            this._fail(new Error('No hardware frame for 3 s'));
        }
    }

    write(au) {
        if (this.closing) return Promise.reject(new Error('Video service closing'));
        // Streaming AUs reserve the wire header in their own allocation.
        const packet = au && au.packet;
        const header = packet || Buffer.alloc(9);
        const bytes = au ? au.data.length : 0;
        if (au) {
            header.writeUInt32LE(bytes, 0);
            header.writeUInt32LE(au.pts, 4);
            header[8] = Number(au.key);
            this.count++;
        } else header[8] = 2;
        // One AU in flight. Its ACK confirms both the write and available receive capacity.
        return new Promise((resolve, reject) => {
            this.ack = { resolve, reject, bytes };
            this.au.write(packet || (au ? Buffer.concat([header, au.data]) : header));
        });
    }

    _fail(error) {
        if (!this.closing) this.onFailure(error);
    }

    close() {
        if (this.closing) return this.closing;
        this.closing = new Promise(resolve => {
            const timer = setTimeout(() => this.closed(), 1500);
            this.closed = () => {
                clearTimeout(timer);
                if (this.au) this.au.destroy();
                this.ctl.destroy();
                resolve();
            };
        });
        if (this.ack) { this.ack.reject(new Error('Video service closing')); this.ack = null; }
        // The next seek opens a fresh window after the daemon has released its single decoder.
        if (this.started && !this.ctl.destroyed) this.ctl.write(JSON.stringify({ cmd: 'stop', id: this.id }) + '\n');
        else this.closed();
        return this.closing;
    }
}

module.exports = { HardwareVideo, monoMs };
