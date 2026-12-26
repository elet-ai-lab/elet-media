'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const GIB = 1024 * 1024 * 1024;
const DOWNLOADS = '/var/opt/hdshare/oap/rezka_touch';
const AUDIO = '/var/opt/rezka-video-d/offline-audio';
const AUDIO_STATE = AUDIO + '.json';
const SHARE = '/var/opt/hdshare';
const ID = /^[a-f0-9]{64}$/;
const LEASE = /^audio-[a-zA-Z0-9]{6}$/;
const SAFE_READ = fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW | fs.constants.O_NONBLOCK;
const SAFE_DIR = SAFE_READ | fs.constants.O_DIRECTORY;
const fdPath = fd => '/proc/self/fd/' + fd;

function directory(dir, uid, mode) {
    try { fs.mkdirSync(dir, mode); }
    catch (error) { if (error.code !== 'EEXIST') throw error; }
    const fd = fs.openSync(dir, SAFE_DIR);
    try {
        fs.fchmodSync(fd, mode);
        if (fs.fstatSync(fd).uid !== uid) fs.fchownSync(fd, uid, 0);
    } finally { fs.closeSync(fd); }
}

function openDownload(root, id, uid, action) {
    if (!ID.test(id)) throw new Error('Invalid download ID');
    // Pin both app-writable directories before resolving files.
    const base = fs.openSync(root, SAFE_DIR);
    try {
        const dir = fs.openSync(fdPath(base) + '/' + id, SAFE_DIR);
        try {
            if (fs.fstatSync(base).uid !== uid || fs.fstatSync(dir).uid !== uid) throw new Error('Invalid download owner');
            return action(name => fdPath(dir) + '/' + name);
        } finally { fs.closeSync(dir); }
    } finally { fs.closeSync(base); }
}

function regular(file, uid, action) {
    const fd = fs.openSync(file, SAFE_READ);
    try {
        const st = fs.fstatSync(fd);
        if (!st.isFile() || st.uid !== uid || !st.size) throw new Error('Invalid download file');
        return action(fd, st);
    } finally { fs.closeSync(fd); }
}

function audioDirectory(dir) {
    const fd = fs.openSync(dir, SAFE_DIR);
    try {
        const stat = fs.fstatSync(fd);
        if (!stat.isDirectory() || stat.uid !== process.getuid() || (stat.mode & 0o022)) {
            throw new Error('Invalid audio directory');
        }
        return fd;
    } catch (error) {
        fs.closeSync(fd);
        throw error;
    }
}

function audioExportParent() {
    for (let dir = path.dirname(AUDIO);; dir = path.dirname(dir)) {
        const stat = fs.lstatSync(dir);
        if (!stat.isDirectory() || stat.uid !== 0 || (stat.mode & 0o022)) {
            throw new Error('Offline audio export has an unprotected parent');
        }
        if (dir === '/') return;
    }
}

function audioMount() {
    const target = fs.readFileSync('/proc/self/mountinfo', 'utf8').split('\n')
        .filter(line => line.split(' ')[4] === AUDIO);
    if (!target.length) return null;
    if (target.length !== 1) throw new Error('Offline audio export has stacked mounts');
    const fd = audioDirectory(AUDIO);
    try {
        const stat = fs.fstatSync(fd);
        if (stat.dev !== fs.statSync(SHARE).dev || stat.dev === fs.statSync(path.dirname(SHARE)).dev) {
            throw new Error('Offline audio export is not on the download mount');
        }
        return { dev: stat.dev, ino: stat.ino, id: target[0].split(' ')[0],
            boot: fs.readFileSync('/proc/sys/kernel/random/boot_id', 'ascii').trim() };
    } finally { fs.closeSync(fd); }
}

function readAudioState() {
    let fd;
    try { fd = fs.openSync(AUDIO_STATE, SAFE_READ); }
    catch (error) { if (error.code === 'ENOENT') return null; throw error; }
    try {
        const stat = fs.fstatSync(fd);
        if (!stat.isFile() || stat.uid !== 0 || (stat.mode & 0o077) || stat.nlink !== 1 || stat.size > 1024) {
            throw new Error('Invalid offline audio export record');
        }
        return JSON.parse(fs.readFileSync(fd, 'utf8'));
    } finally { fs.closeSync(fd); }
}

function saveAudioState(state) {
    const temporary = AUDIO_STATE + '.' + process.pid;
    fs.writeFileSync(temporary, JSON.stringify(state), { flag: 'wx', mode: 0o600 });
    try { fs.renameSync(temporary, AUDIO_STATE); }
    catch (error) { fs.unlinkSync(temporary); throw error; }
}

function sameDirectory(left, right) {
    return !!left && !!right && left.dev === right.dev && left.ino === right.ino;
}

function reportAudioMount() {
    const current = audioMount();
    if (!current) return false;
    const state = readAudioState();
    if (!sameDirectory(state, current) || state.id !== current.id || state.boot !== current.boot) {
        throw new Error('Offline audio export belongs to another mount');
    }
    return true;
}

function mountId(fd) {
    const info = fs.readFileSync('/proc/self/fdinfo/' + fd, 'utf8');
    const match = /^mnt_id:\s+(\d+)$/m.exec(info);
    if (!match) throw new Error('Offline audio mount identity unavailable');
    return match[1];
}

function mountAudioExport() {
    audioExportParent();
    const share = fs.openSync(SHARE, SAFE_DIR);
    try {
        const disk = fs.fstatSync(share).dev;
        if (disk === fs.statSync(path.dirname(SHARE)).dev) throw new Error('HDD is not mounted');
        const oap = fs.openSync(fdPath(share) + '/oap', SAFE_DIR);
        try {
            const storage = fdPath(oap) + '/rezka_touch_audio';
            try { fs.mkdirSync(storage, 0o711); }
            catch (error) { if (error.code !== 'EEXIST') throw error; }
            const source = audioDirectory(storage);
            let keepSource = false;
            try {
                const origin = fs.fstatSync(source);
                if (origin.dev !== disk || mountId(source) !== mountId(share)) {
                    throw new Error('Offline audio storage is not on the download mount');
                }
                const state = readAudioState();
                if (state ? !sameDirectory(state, origin) : fs.readdirSync(fdPath(source)).length !== 0) {
                    throw new Error('Offline audio directory does not match the provisioned storage');
                }
                try { fs.mkdirSync(AUDIO, 0o711); }
                catch (error) { if (error.code !== 'EEXIST') throw error; }
                const target = audioDirectory(AUDIO);
                let mounted;
                try {
                    mounted = reportAudioMount();
                    if (mounted && fs.fstatSync(target).ino !== origin.ino) throw new Error('Unexpected offline audio mount');
                    if (!mounted && fs.readdirSync(fdPath(target)).length) throw new Error('Offline audio export is not empty');
                } finally { fs.closeSync(target); }
                if (!mounted) {
                    // Inherit fd 3. Do not have mount resolve it back to a shared pathname.
                    execFileSync('/bin/mount', ['-c', '-i', '-n', '--bind', fdPath(3), AUDIO],
                        { stdio: ['ignore', 'inherit', 'inherit', source] });
                    try {
                        const exported = audioMount();
                        if (!sameDirectory(exported, origin)) {
                            throw new Error('Offline audio export did not pin the expected directory');
                        }
                        saveAudioState(exported);
                    } catch (error) {
                        execFileSync('/bin/umount', [AUDIO], { stdio: 'inherit' });
                        throw error;
                    }
                }
                // Hardlinks must be made on the original HDD mount, even though
                // BMW opens the same inode through the protected bind mount.
                keepSource = true;
                return source;
            } finally { if (!keepSource) fs.closeSync(source); }
        } finally { fs.closeSync(oap); }
    } finally { fs.closeSync(share); }
}

function unmountAudioExport() {
    audioExportParent();
    if (!reportAudioMount()) return;
    const { dev, ino } = readAudioState();
    execFileSync('/bin/umount', [AUDIO], { stdio: 'inherit' });
    saveAudioState({ dev, ino });
}

function clearLease(base, dir, name) {
    if (dir !== undefined) {
        try { fs.unlinkSync(fdPath(dir) + '/audio.aac'); }
        catch (error) { if (error.code !== 'ENOENT') throw error; }
    }
    try { fs.rmdirSync(fdPath(base) + '/' + name); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
}

function cleanAudioLinks(root) {
    let base;
    try { base = audioDirectory(root); }
    catch (error) { if (error.code === 'ENOENT') return; throw error; }
    try {
        for (const name of fs.readdirSync(fdPath(base))) {
            if (!LEASE.test(name)) continue;
            const dir = audioDirectory(fdPath(base) + '/' + name);
            try { clearLease(base, dir, name); }
            finally { fs.closeSync(dir); }
        }
    } finally { fs.closeSync(base); }
}

class DownloadStore {
    constructor({ root = DOWNLOADS, audio = AUDIO, openAudioSource, free, checkMount, limitGiB }) {
        this.root = root;
        this.audio = audio;
        this.openAudioSource = openAudioSource;
        this.free = free;
        this.checkMount = checkMount;
        this.limitBytes = (limitGiB === undefined ? 50 : limitGiB) * GIB;
        if (!Number.isSafeInteger(this.limitBytes) || this.limitBytes <= 0) throw new Error('Invalid download limit');
    }

    prepare(uid) {
        if (this.openAudioSource && this.audioSource === undefined) this.audioSource = this.openAudioSource();
        if (this.checkMount) this.checkMount();
        try { fs.mkdirSync(this.audio, 0o711); }
        catch (error) { if (error.code !== 'EEXIST') throw error; }
        const audio = audioDirectory(this.audio);
        try { fs.fchmodSync(audio, 0o711); }
        finally { fs.closeSync(audio); }
        directory(this.root, uid, 0o700);
    }

    async space() {
        if (this.checkMount) this.checkMount();
        const freeBytes = Number(await this.free(this.root));
        if (!Number.isSafeInteger(freeBytes) || freeBytes < 0) throw new Error('Invalid statvfs result');
        return { freeBytes, limitBytes: this.limitBytes, reserveBytes: 5 * GIB };
    }

    video(id, uid, decoder) {
        if (this.checkMount) this.checkMount();
        return openDownload(this.root, id, uid, file =>
            regular(file('index.bin'), uid, (index, st) => {
                if (st.size > 32 * 1024 * 1024) throw new Error('Offline index too large');
                return regular(file('video.h264'), uid, video => decoder([index, video]));
            }));
    }

    lease(id, uid) {
        if (this.checkMount) this.checkMount();
        return openDownload(this.root, id, uid, file => regular(file('audio.aac'), uid, (_fd, st) => {
            if (!(st.mode & 0o004)) throw new Error('BMW audio file is not readable');
            // The HDD's oap directory is shared. Keep the service-owned audio
            // directories pinned through publication and disconnect cleanup.
            const base = audioDirectory(this.audioSource === undefined ? this.audio : fdPath(this.audioSource) + '/.');
            let dir, name, closed = false;
            const close = () => {
                if (closed) return;
                closed = true;
                try {
                    if (name !== undefined) {
                        try { clearLease(base, dir, name); }
                        finally { if (dir !== undefined) fs.closeSync(dir); }
                    }
                } finally { fs.closeSync(base); }
            };
            try {
                if (!sameDirectory(fs.fstatSync(base), fs.statSync(this.audio))) {
                    throw new Error('Offline audio export changed');
                }
                const entry = fs.mkdtempSync(fdPath(base) + '/audio-');
                name = path.basename(entry);
                dir = audioDirectory(entry);
                const alias = fdPath(dir) + '/audio.aac';
                fs.linkSync(file('audio.aac'), alias);
                const link = fs.lstatSync(alias);
                if (!link.isFile() || link.dev !== st.dev || link.ino !== st.ino) throw new Error('Offline audio changed');
                fs.fchmodSync(dir, 0o711);
                return { file: path.join(this.audio, name, 'audio.aac'), close };
            } catch (error) {
                close();
                throw error;
            }
        }));
    }
}

module.exports = { DownloadStore, cleanAudioLinks, mountAudioExport, unmountAudioExport, reportAudioMount, AUDIO, ID };
