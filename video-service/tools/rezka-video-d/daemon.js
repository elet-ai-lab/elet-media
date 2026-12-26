'use strict';

const fs = require('fs');
const net = require('net');
const path = require('path');
const { spawn, execFile } = require('child_process');
const { appUid, bind, lines, receiveAu, unlink } = require('./ipc');
const { DownloadStore, cleanAudioLinks, mountAudioExport, unmountAudioExport, reportAudioMount, AUDIO, ID } = require('./download-store');
const { sessionKey } = require('./session-key');

const OUTPUT = 'mgu-video-rezka-d-';
const MEDIA = '/run/rezka-video-media';
const SHM = '/dev/shm';
const INPUT = ['index.bin', 'video.h264.part', 'video.h264'];
const U32_MAX = 0xffffffff;

const inRange = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;
const dimension = n => inRange(n, 16, 2048) && n % 2 === 0;

function command(m) {
    switch (m.cmd) {
    case 'clock':
        if (inRange(m.elapsedMs, 0, U32_MAX) && inRange(m.monoMs, 0, Number.MAX_SAFE_INTEGER)) {
            return 'clock ' + m.elapsedMs + ' ' + m.monoMs;
        }
        break;
    case 'pause': case 'resume': return m.cmd;
    case 'seek': if (inRange(m.ms, 0, U32_MAX)) return 'seek ' + m.ms; break;
    case 'video': if (typeof m.enabled === 'boolean') return 'video ' + Number(m.enabled); break;
    }
    return null;
}

class Service {
    constructor(options) {
        this.options = options;
        this.ctlFile = path.join(options.runDir, 'ctl.sock');
        this.log = options.log || console.error;
        this.server = this.session = null;
        this.clients = new Map();
        this.owner = null;
        this.downloadError = null;
        this.rotating = this.closed = false;
        this.refresh();
        this.registryTimer = setInterval(() => this.refresh(), 1000);
    }

    // An ambiguous prior owner holds back offline files only. Keep the
    // normal streaming decoder available while the registry settles.
    recoverProfile(uid) {
        const o = this.options;
        if (!o.recover) return true;
        try {
            o.recover(uid);
            if (o.readUid() !== uid) throw new Error('registration changed');
            return true;
        } catch (_) {
            if (!this.pendingProfile) this.log('rezka-video-d: offline profile recovery pending');
            this.pendingProfile = Date.now() + 30000;
            return false;
        }
    }

    refresh() {
        if (this.closed || this.rotating) return;
        const o = this.options, uid = o.readUid();
        if (uid === this.owner) {
            if (uid !== null && this.pendingProfile && !this.session && Date.now() >= this.pendingProfile &&
                this.recoverProfile(uid)) {
                try { o.downloads.prepare(uid); this.pendingProfile = 0; }
                catch (_) { this.pendingProfile = Date.now() + 30000; }
            }
            return;
        }
        this.pendingProfile = 0;
        fs.chmodSync(o.runDir, 0o700);
        for (const client of this.clients.keys()) this.disconnect(client);
        this.rotating = true;
        this.owner = null;
        const publish = () => {
            this.server = null;
            if (this.closed || uid === null || uid !== o.readUid()) {
                this.rotating = false;
                return;
            }
            if (o.downloads && this.recoverProfile(uid)) {
                try { o.downloads.prepare(uid); }
                catch (error) {
                    this.rotating = false;
                    if (this.downloadError !== error.message) this.log('rezka-video-d downloads: ' + error.message);
                    this.downloadError = error.message;
                    return;
                }
                this.downloadError = null;
            }
            if (o.readUid() !== uid) { this.rotating = false; return; }
            const server = this.server = o.server(socket => this.connect(socket));
            server.on('error', error => this.fatal(error));
            bind(server, this.ctlFile, uid, o.socketGid, () => {
                this.owner = uid;
                this.rotating = false;
            });
        };
        // A UID change gets a new listening inode, including a new accept queue.
        if (this.server) this.server.close(publish);
        else publish();
    }

    authorized() {
        return !this.closed && this.owner !== null && this.owner === this.options.readUid();
    }

    connect(socket) {
        socket.on('error', () => socket.destroy());
        if (!this.authorized() || this.clients.size >= 8) return socket.destroy();
        this.clients.set(socket, {});
        socket.on('end', () => this.disconnect(socket));
        socket.on('close', () => this.disconnect(socket));
        lines(socket, line => this.handle(socket, line), () => this.disconnect(socket));
        this.send(socket, { ev: 'hello' });
    }

    disconnect(socket) {
        const client = this.clients.get(socket);
        if (client) {
            this.clients.delete(socket);
            if (this.session && this.session.socket === socket) this.stop(this.session);
            if (client.lease) {
                try { client.lease.close(); }
                catch (error) { this.log('rezka-video-d audio cleanup: ' + error.message); }
            }
        }
        socket.destroy();
    }

    send(socket, value) {
        if (!this.clients.has(socket) || socket.destroyed) return;
        if (!socket.write(JSON.stringify(value) + '\n')) this.disconnect(socket);
    }

    handle(socket, line) {
        const client = this.clients.get(socket);
        if (!client || !this.authorized()) {
            this.disconnect(socket);
            return false;
        }
        let m;
        const error = (msg, id) => this.send(socket, { ev: 'error', id, msg });
        try { m = JSON.parse(line); }
        catch (e) { error('Invalid JSON'); return; }
        if (!m || typeof m.id !== 'string' || m.id.length > 64 || !/^[a-zA-Z0-9_-]+$/.test(m.id)) {
            error('Invalid session id'); return;
        }
        if (m.cmd === 'session-key') {
            if (typeof m.create !== 'boolean') return error('Invalid session key request', m.id);
            const uid = this.owner;
            let key;
            try { key = this.options.sessionKey(uid, m.create); }
            catch (_) {
                if (!this.authorized()) this.disconnect(socket);
                else error('Session key unavailable', m.id);
                return;
            }
            if (this.owner !== uid || !this.authorized()) this.disconnect(socket);
            else this.send(socket, { ev: 'session-key', id: m.id, key });
            return;
        }
        const s = this.session;
        if (m.cmd === 'storage' || m.cmd === 'audio') {
            const store = this.options.downloads;
            if (this.pendingProfile || !store || client.pending || client.lease) return error('Download storage unavailable', m.id);
            if (m.cmd === 'audio') {
                if (typeof m.download !== 'string' || !ID.test(m.download)) return error('Invalid download ID', m.id);
                try {
                    client.lease = store.lease(m.download, this.owner);
                    this.send(socket, { ev: 'audio', id: m.id, file: client.lease.file });
                } catch (_) { error('Offline audio unavailable', m.id); }
                return;
            }
            client.pending = true;
            Promise.resolve().then(() => store.space()).then(space => {
                this.send(socket, Object.assign({ ev: 'storage', id: m.id }, space));
            }, () => error('Download storage unavailable', m.id)).then(() => { client.pending = false; });
        } else if (m.cmd === 'start') {
            if (s) return error('Decoder busy', m.id);
            if (![m.w, m.h, m.width, m.height].every(dimension) || m.w * m.h * 3 > 12 * 1024 * 1024 ||
                !inRange(m.fpsNum, 1, 0xffff) || !inRange(m.fpsDen, 1, 0xffff) ||
                m.fpsNum < m.fpsDen || m.fpsNum > 120 * m.fpsDen) {
                return error('Invalid video format', m.id);
            }
            if (m.download !== undefined && (this.pendingProfile || !this.options.downloads || typeof m.download !== 'string' ||
                !ID.test(m.download))) return error('Invalid download ID', m.id);
            if (m.mode !== undefined && m.mode !== 'fit' && m.mode !== 'fill') return error('Invalid video mode', m.id);
            this.start(socket, m);
        } else if (!s || s.socket !== socket || s.id !== m.id || s.stopping || !s.child) {
            error('No active session', m.id);
        } else if (m.cmd === 'stop') {
            this.stop(s);
        } else {
            const data = command(m);
            if (!data) return error('Invalid command', m.id);
            if (s.child.stdin.writableLength > 4096 ||
                s.child.stdin.bufferSize > 4096 || !s.child.stdin.write(data + '\n')) {
                this.fail(s, 'Decoder command pipe is full');
            }
        }
    }

    start(socket, format) {
        const o = this.options;
        const s = this.session = { id: format.id, socket, stopping: false, seq: 0 };
        try {
            s.input = fs.mkdtempSync(path.join(o.mediaDir, 'session-'));
            const name = path.basename(s.input);
            s.file = path.join(o.shmDir, OUTPUT + name);
            if (format.download) {
                this.decode(s, format);
                if (!s.stopping) this.emit(s, { ev: 'started' });
                return;
            }
            s.writer = new o.Writer(s.input, format);
            if (o.videoGroup) {
                const gid = o.videoGroup();
                for (const file of INPUT.slice(0, 2)) {
                    const input = path.join(s.input, file);
                    fs.chownSync(input, 0, gid);
                    fs.chmodSync(input, 0o640);
                }
                fs.chownSync(s.input, 0, gid);
                fs.chmodSync(s.input, 0o750);
            }

            const auDir = path.join(o.runDir, name);
            fs.mkdirSync(auDir, 0o700);
            s.auDir = auDir;
            s.auFile = path.join(s.auDir, 'au.sock');
            s.auServer = o.server(au => this.acceptAu(s, au));
            s.auServer.on('error', error => this.fail(s, error.message));
            bind(s.auServer, s.auFile, this.owner, o.socketGid, () => {
                if (s.stopping || !this.authorized()) return this.stop(s);
                this.emit(s, { ev: 'started', au: s.auFile });
                if (!s.stopping) this.decode(s, format);
            });
        } catch (error) { this.fail(s, error.message); }
    }

    acceptAu(s, socket) {
        socket.on('error', () => socket.destroy());
        if (s.au || s.stopping || !this.authorized()) return socket.destroy();
        s.au = socket;
        socket.on('close', () => this.stop(s));
        socket.on('end', () => this.stop(s));
        receiveAu(socket, s.writer, msg => this.fail(s, msg));
    }

    decode(s, { w, h, download, mode }) {
        try {
            const o = this.options;
            const args = (download ? ['--offline-fds'] : ['--dir', s.input]).concat('--rect', w + 'x' + h, '--output', s.file);
            if (mode === 'fill') args.push('--fill');
            if (o.videoGroup) args.push('--drop-to-nobody');
            const child = s.child = download
                ? o.downloads.video(download, this.owner, fds => o.decoder(args, fds))
                : o.decoder(args);
            child.on('error', error => this.fail(s, error.message));
            child.stdin.on('error', () => { if (!s.stopping) this.fail(s, 'Decoder stdin closed'); });
            child.on('close', (rc, signal) => {
                s.child = null;
                if (!s.stopping) this.fail(s, 'Decoder exited (' + (signal || rc) + ')');
                else this.cleanup(s);
            });
            lines(child.stdout, line => {
                if (s.stopping) return false;
                let event;
                try { event = JSON.parse(line); }
                catch (error) { this.fail(s, 'Invalid decoder event'); return false; }
                if (!event || !['ready', 'stats', 'eof', 'error'].includes(event.ev)) return;
                if (event.ev === 'error') { this.fail(s, event.msg || 'Decoder error'); return false; }
                this.emit(s, event);
                if (event.ev === 'ready' && !s.stopping && !s.frameTimer) {
                    s.header = Buffer.alloc(20);
                    s.frameTimer = setInterval(() => this.frame(s), 33);
                    this.frame(s);
                }
            }, msg => this.fail(s, msg));
        } catch (error) { this.fail(s, error.message); }
    }

    frame(s) {
        try {
            if (s.frameFd === undefined) {
                s.frameFd = fs.openSync(s.file, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW | fs.constants.O_NONBLOCK);
                if (!fs.fstatSync(s.frameFd).isFile()) throw new Error('Invalid MGVF file');
            }
            const b = s.header;
            if (fs.readSync(s.frameFd, b, 0, b.length, 0) !== b.length || b.toString('ascii', 0, 4) !== 'MGVF' ||
                b.readUInt32LE(4) !== 1) return;
            const w = b.readUInt32LE(8), h = b.readUInt32LE(12), seq = b.readUInt32LE(16);
            if (!seq || seq === s.seq || !dimension(w) || !dimension(h)) return;
            s.seq = seq;
            this.emit(s, { ev: 'frame', file: s.file, w, h, seq });
        } catch (error) { if (error.code !== 'ENOENT') this.fail(s, error.message); }
    }

    emit(s, value) { this.send(s.socket, Object.assign({}, value, { id: s.id })); }

    fail(s, msg) {
        if (s.stopping) return;
        this.emit(s, { ev: 'error', msg });
        this.stop(s);
    }

    stop(s) {
        if (s.stopping) return;
        s.stopping = true;
        clearInterval(s.frameTimer);
        if (s.au) s.au.destroy();
        if (s.auServer) s.auServer.close();
        if (!s.child) return this.cleanup(s);
        s.killTimer = setTimeout(() => { if (s.child) s.child.kill('SIGKILL'); }, 1000);
        s.child.stdin.end('quit\n');
    }

    cleanup(s) {
        clearTimeout(s.killTimer);
        let failure;
        const clean = action => {
            try { action(); }
            catch (error) { if (!failure) failure = error; }
        };
        if (s.frameFd !== undefined) clean(() => fs.closeSync(s.frameFd));
        if (s.writer) clean(() => s.writer.close());
        if (s.auDir) {
            clean(() => unlink(s.auFile));
            clean(() => fs.rmdirSync(s.auDir));
        }
        // Keep the session directory available to ExecStopPost until its output is gone.
        if (s.file) clean(() => unlink(s.file));
        if (s.input) {
            for (const name of INPUT) clean(() => unlink(path.join(s.input, name)));
            if (!failure) clean(() => fs.rmdirSync(s.input));
        }
        this.session = null;
        if (failure) return this.fatal(failure);
        this.emit(s, { ev: 'stopped' });
    }

    fatal(error) {
        this.log('rezka-video-d: ' + error.message);
        process.exitCode = 1;
        this.close();
    }

    close() {
        if (this.closed) return;
        this.closed = true;
        clearInterval(this.registryTimer);
        fs.chmodSync(this.options.runDir, 0o700);
        for (const client of this.clients.keys()) this.disconnect(client);
        if (this.server) this.server.close();
    }
}

if (require.main === module) {
    if (process.getuid() !== 0) throw new Error('rezka-video-d requires root');
    if (process.argv[2] === '--unmount-audio') unmountAudioExport();
    else if (process.argv[2] === '--clean-output') {
        try {
            if (reportAudioMount()) cleanAudioLinks(AUDIO);
        } finally {
            if (fs.existsSync(MEDIA)) {
                for (const name of fs.readdirSync(MEDIA)) {
                    if (/^session-[a-zA-Z0-9]{6}$/.test(name)) unlink(path.join(SHM, OUTPUT + name));
                }
            }
        }
    } else {
        const ytdec = path.join(__dirname, 'ytdec');
        const downloads = new DownloadStore({
            openAudioSource: mountAudioExport,
            checkMount() {
                if (!reportAudioMount()) throw new Error('Offline audio export is not mounted');
            },
            limitGiB: process.env.REZKA_DOWNLOAD_LIMIT_GIB === undefined ? undefined : Number(process.env.REZKA_DOWNLOAD_LIMIT_GIB),
            free: dir => new Promise((resolve, reject) => {
                execFile(ytdec, ['--storage-free', dir], { timeout: 2000 }, (error, stdout) => {
                    if (error) reject(error); else resolve(stdout.trim());
                });
            }),
        });
        const service = new Service({
            runDir: '/run/rezka-video-d', mediaDir: MEDIA, shmDir: SHM, downloads, sessionKey,
            Writer: require('./mgyi').MgyiWriter, server: listener => net.createServer(listener),
            recover: uid => require('./profile-recovery').recover('/var/opt', uid),
            readUid: () => appUid('/var/opt/public/oap', 12201), socketGid: 0,
            decoder: (args, fds) => spawn(ytdec, args, { stdio: ['pipe', 'pipe', 'inherit'].concat(fds || []) }),
            videoGroup: process.env.REZKA_VIDEO_ROOT === '1' ? null : () => fs.statSync('/dev/dri/renderD128').gid
        });
        process.on('SIGTERM', () => service.close());
        process.on('SIGINT', () => service.close());
    }
}

module.exports = { Service };
