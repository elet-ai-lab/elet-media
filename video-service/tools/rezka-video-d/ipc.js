'use strict';

const fs = require('fs');
const path = require('path');

const MAX_LINE = 4096;
const MAX_AU = 2 * 1024 * 1024;
const MAX_WINDOW = 48 * 1024 * 1024;
const MAX_RECORDS = 65536;

function unlink(file) {
    try { fs.unlinkSync(file); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
}

function appUid(oap, managerUid) {
    try {
        let file = oap, stat;
        const parts = ['oap_12201', 'data', 'apps', 'rezka_touch.json'];
        for (const part of parts) {
            file = path.join(file, part);
            stat = fs.lstatSync(file);
            if (stat.uid !== 0 && stat.uid !== managerUid) return null;
            // On the HU MainApp keeps its registry group-writable for its own
            // group (12201). Group write is trusted only for root or that group.
            if ((stat.mode & 0o002) || ((stat.mode & 0o020) && stat.gid !== 0 && stat.gid !== managerUid)) return null;
            if (part === parts[3] ? !stat.isFile() : !stat.isDirectory()) return null;
        }
        const fd = fs.openSync(file, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW | fs.constants.O_NONBLOCK);
        try {
            const opened = fs.fstatSync(fd);
            if (opened.ino !== stat.ino || opened.dev !== stat.dev || opened.size > 256 * 1024) return null;
            const bytes = Buffer.alloc(opened.size);
            if (fs.readSync(fd, bytes, 0, bytes.length, 0) !== bytes.length) return null;
            const value = JSON.parse(bytes.toString()).userId;
            const uid = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;
            return Number.isInteger(uid) && uid > 0 && uid < 0xffffffff && uid !== managerUid ? uid : null;
        } finally { fs.closeSync(fd); }
    } catch (error) {
        return null;
    }
}

// Keep the socket unreachable until its final mode and owner have been set.
function bind(server, file, uid, gid, ready) {
    const dir = path.dirname(file);
    fs.chmodSync(dir, 0o700);
    unlink(file);
    server.listen(file, () => {
        try {
            fs.chmodSync(file, 0o600);
            fs.chownSync(file, uid, gid);
            fs.chmodSync(dir, 0o711);
        } catch (error) {
            server.emit('error', error);
            return;
        }
        ready();
    });
}

function lines(stream, line, invalid) {
    let tail = '';
    stream.setEncoding('utf8');
    stream.on('data', chunk => {
        let start = 0;
        for (;;) {
            const end = chunk.indexOf('\n', start);
            const next = end === -1 ? chunk.length : end;
            if (tail.length + next - start > MAX_LINE) return invalid('line too long');
            tail += chunk.slice(start, next);
            if (end === -1) return;
            if (line(tail) === false) return;
            tail = '';
            start = end + 1;
        }
    });
}

// Read one bounded AU at a time. Stop reading while acknowledgments are backed up.
function receiveAu(socket, writer, failed) {
    let header = null, blocked = false, finished = false;
    function pump() {
        try {
            while (!blocked && !socket.destroyed) {
                if (!header) {
                    header = socket.read(9);
                    if (!header) return;
                    if (header.length !== 9 || finished) throw new Error('Invalid AU header');
                }
                const size = header.readUInt32LE(0), pts = header.readUInt32LE(4), flags = header[8];
                if (size > MAX_AU || writer.pos + size > MAX_WINDOW || (size && writer.count >= MAX_RECORDS)) {
                    throw new Error('AU limit exceeded');
                }
                if (size === 0 && pts === 0 && flags === 2) {
                    writer.finish();
                    finished = true;
                } else {
                    if (size < 5 || flags > 1) throw new Error('Invalid AU header');
                    const data = socket.read(size);
                    if (!data) return;
                    if (data.length !== size || (data.readUInt32BE(0) !== 1 && data.readUIntBE(0, 3) !== 1)) {
                        throw new Error('Invalid Annex-B AU');
                    }
                    writer.appendAu({ pts, key: flags === 1, data });
                }
                header = null;
                const ack = Buffer.alloc(4);
                ack.writeUInt32LE(writer.count, 0);
                blocked = !socket.write(ack);
            }
        } catch (error) { failed(error.message); }
    }
    socket.on('readable', pump);
    socket.on('drain', () => { blocked = false; pump(); });
}

module.exports = { appUid, bind, lines, receiveAu, unlink };
