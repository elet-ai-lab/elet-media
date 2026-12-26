'use strict';

const assert = require('assert');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const EventEmitter = require('events');
const { Duplex } = require('stream');
const { Service } = require('../tools/rezka-video-d/daemon');
const { appUid } = require('../tools/rezka-video-d/ipc');
const { DownloadStore, cleanAudioLinks } = require('../tools/rezka-video-d/download-store');
const { MgyiWriter } = require('../apps/rezka_touch/mgyi');

const uid = process.getuid(), gid = process.getgid(), app = uid || 12345;
const wrong = app + 1, unix = process.argv.includes('--unix');
const linux = process.platform === 'linux';
const tempDir = process.env.REZKA_TEST_TMPDIR || (unix ? '/tmp' : os.tmpdir());
const root = fs.mkdtempSync(path.join(tempDir, 'rezka-d-test-'));
const decoderLog = path.join(root, 'decoder');
const oap = path.join(root, 'oap');
const registry = path.join(oap, 'oap_12201', 'data', 'apps', 'rezka_touch.json');
const runDir = path.join(root, 'run'), mediaDir = path.join(root, 'media'), shmDir = path.join(root, 'shm');
const ctlFile = path.join(runDir, 'ctl.sock');
const downloadDir = path.join(root, 'downloads'), audioDir = path.join(root, 'audio');
const GIB = 1024 ** 3;
const listeners = new Map(), clients = new Set(), children = [];
let backpressure = 0;

class Wire extends Duplex {
    constructor(output) {
        super({ writableHighWaterMark: output ? 1 : 16384, emitClose: false });
        this.output = output;
    }
    _read() {}
    _write(chunk, encoding, done) {
        this.peer.push(chunk);
        setImmediate(done);
    }
    write(chunk) {
        const result = super.write(chunk);
        if (this.output && !result) backpressure++;
        return result;
    }
    _destroy(error, done) {
        if (this.peer && !this.peer.destroyed) this.peer.destroy();
        done(error);
        process.nextTick(() => this.emit('close'));
    }
}

class FakeServer extends EventEmitter {
    constructor(listener) {
        super();
        this.listener = listener;
    }
    listen(file, ready) {
        assert.strictEqual(fs.statSync(path.dirname(file)).mode & 0o777, 0o700, 'Socket publication must start private');
        fs.writeFileSync(file, '', { mode: 0o777, flag: 'wx' });
        this.file = file;
        listeners.set(file, this.listener);
        setImmediate(() => { if (listeners.has(file)) ready(); });
    }
    close(done) {
        if (listeners.delete(this.file)) fs.unlinkSync(this.file);
        if (done) setImmediate(done);
    }
}

function connect(file, peerUid) {
    const st = fs.statSync(file);
    assert.strictEqual(st.mode & 0o777, 0o600);
    assert.strictEqual(st.uid, app);
    assert.strictEqual(st.gid, gid);
    assert.strictEqual(fs.statSync(path.dirname(file)).mode & 0o777, 0o711);
    // Linux connects only with write permission on the socket inode. Emulate the
    // credentials on macOS and in the sandbox where binding AF_UNIX is denied.
    if (st.uid !== peerUid) throw Object.assign(new Error('Permission denied'), { code: 'EACCES' });
    let client;
    if (unix) {
        assert(st.isSocket());
        client = net.createConnection(file);
    } else {
        const listener = listeners.get(file);
        const server = new Wire(file.endsWith('au.sock')), local = new Wire(false);
        server.peer = local;
        local.peer = server;
        client = local;
        setImmediate(() => listener(server));
    }
    clients.add(client);
    client.on('close', () => clients.delete(client));
    return client;
}

function untilClosed(stream) {
    return new Promise(resolve => stream.once('close', resolve));
}

async function verifyAudio(client, download, dir) {
    const source = path.join(dir, 'audio.aac');
    fs.writeFileSync(source, '', { mode: 0o644 });
    if (!uid) fs.chownSync(source, app, gid);
    client.send('audio', 'empty-aac', { download });
    assert.strictEqual((await client.next(null, 'empty-aac')).msg, 'Offline audio unavailable');
    assert.deepStrictEqual(fs.readdirSync(audioDir), []);

    const bytes = Buffer.from([0xff, 0xf1, 0x50, 0x80, 0, 0x1f, 0xfc]);
    fs.writeFileSync(source, bytes);

    const unrelated = path.join(root, 'unrelated-audio-directory');
    const audioAlias = path.join(root, 'audio-directory-link');
    fs.mkdirSync(unrelated, 0o700);
    fs.writeFileSync(path.join(unrelated, 'keep'), 'unrelated file');
    fs.symlinkSync(unrelated, audioAlias, 'dir');
    const redirected = new DownloadStore({ root: downloadDir, audio: audioAlias });
    const refusesLink = error => ['ENOTDIR', 'ELOOP'].includes(error.code);
    assert.throws(() => redirected.prepare(app), refusesLink);
    assert.throws(() => redirected.lease(download, app), refusesLink);
    assert.throws(() => cleanAudioLinks(audioAlias), refusesLink);
    assert.strictEqual(fs.statSync(unrelated).mode & 0o777, 0o700);
    assert.deepStrictEqual(fs.readdirSync(unrelated), ['keep']);
    assert.strictEqual(fs.readFileSync(path.join(unrelated, 'keep'), 'utf8'), 'unrelated file');
    console.log('ok: storage preparation, audio publication and cleanup reject a linked directory without touching its contents');

    const failure = Object.assign(new Error('Fixture lease directory I/O failure'), { code: 'EIO' });
    const open = fs.openSync;
    const store = new DownloadStore({ root: downloadDir, audio: audioDir });
    fs.openSync = (file, ...args) => {
        if (/^audio-[a-zA-Z0-9]{6}$/.test(path.basename(file))) throw failure;
        return open(file, ...args);
    };
    try { assert.throws(() => store.lease(download, app), error => error === failure); }
    finally { fs.openSync = open; }
    assert.deepStrictEqual(fs.readdirSync(audioDir), [], 'Failed directory open must remove the empty lease');
    assert.deepStrictEqual(fs.readFileSync(source), bytes);
    console.log('ok: a lease directory open error leaves no empty lease behind');

    client.send('audio', 'aac', { download });
    const lease = await client.next(null, 'aac');
    assert.strictEqual(lease.ev, 'audio');
    assert.strictEqual(path.dirname(path.dirname(lease.file)), audioDir);
    assert(/^audio-[a-zA-Z0-9]{6}$/.test(path.basename(path.dirname(lease.file))));
    assert.strictEqual(path.basename(lease.file), 'audio.aac');
    assert.strictEqual(fs.statSync(lease.file).ino, fs.statSync(source).ino);
    assert.deepStrictEqual(fs.readFileSync(lease.file), bytes);

    const closed = untilClosed(client.ctl);
    if (unix) client.ctl.end();
    else client.ctl.destroy();
    await closed;
    assert.deepStrictEqual(fs.readdirSync(audioDir), []);
    assert.deepStrictEqual(fs.readFileSync(source), bytes);

    const stale = path.join(audioDir, 'audio-fixtur');
    fs.mkdirSync(stale, 0o711);
    fs.linkSync(source, path.join(stale, 'audio.aac'));
    cleanAudioLinks(audioDir);
    assert.deepStrictEqual(fs.readdirSync(audioDir), []);
    assert.deepStrictEqual(fs.readFileSync(source), bytes);

    const bad = path.join(audioDir, 'audio-badmod');
    fs.mkdirSync(bad, 0o700);
    fs.chmodSync(bad, 0o777);
    assert.throws(() => cleanAudioLinks(audioDir), /Invalid audio directory/);
    assert.strictEqual(fs.statSync(bad).mode & 0o777, 0o777);
    fs.rmdirSync(bad);
    console.log('ok: invalid audio descriptors are rejected; valid audio publishes and both cleanup paths remove only the alias');
}

function readMessages(stream, binary) {
    const updates = new EventEmitter();
    const queued = [];
    let tail = Buffer.alloc(0);
    stream.on('data', data => {
        tail = Buffer.concat([tail, data]);
        for (;;) {
            const end = binary ? 3 : tail.indexOf(10);
            if (end < 0 || tail.length <= end) break;
            queued.push(binary ? tail.readUInt32LE(0) : JSON.parse(tail.slice(0, end).toString()));
            tail = tail.slice(end + 1);
        }
        updates.emit('change');
    });
    return predicate => new Promise(resolve => {
        const match = () => {
            const i = queued.findIndex(predicate);
            if (i < 0) return;
            updates.removeListener('change', match);
            resolve(queued.splice(i, 1)[0]);
        };
        updates.on('change', match);
        match();
    });
}

function packet(size, pts, flags, payload) {
    const header = Buffer.alloc(9);
    header.writeUInt32LE(size, 0);
    header.writeUInt32LE(pts, 4);
    header[8] = flags;
    return payload ? Buffer.concat([header, payload]) : header;
}

async function openControl() {
    assert.throws(() => connect(ctlFile, wrong), error => error.code === 'EACCES');
    const ctl = connect(ctlFile, app);
    const read = readMessages(ctl, false);
    await read(m => m.ev === 'hello');
    return {
        ctl,
        next: (ev, id) => read(m => (!ev || m.ev === ev) && m.id === id),
        send: (cmd, id, fields) => ctl.write(JSON.stringify(Object.assign({ cmd, id }, fields)) + '\n')
    };
}

const liveFormat = { width: 1280, height: 720, w: 64, h: 36, fpsNum: 30, fpsDen: 1 };

async function start(client, id, fields) {
    client.send('start', id, Object.assign({}, liveFormat, fields));
    const started = await client.next('started', id);
    await client.next('ready', id);
    assert.throws(() => connect(started.au, wrong), error => error.code === 'EACCES');
    const au = connect(started.au, app);
    if (unix) {
        // A caller can stop or revoke the session as soon as start() returns.
        await new Promise((resolve, reject) => {
            au.once('error', reject);
            au.once('connect', () => {
                au.removeListener('error', reject);
                resolve();
            });
        });
    }
    return { au, next: readMessages(au, true), file: started.au, child: children[children.length - 1] };
}

function cleanSession() {
    assert.deepStrictEqual(fs.readdirSync(mediaDir), [], 'Input window survives decoder exit');
    assert.deepStrictEqual(fs.readdirSync(shmDir), [], 'Output survives decoder exit');
    assert(fs.readdirSync(runDir).every(name => name === 'ctl.sock'), 'AU socket survives decoder exit');
}

function argsLog() {
    return fs.readFileSync(decoderLog, 'utf8').trim().split('\n');
}

async function verifyVideoMode(client, check) {
    if (check !== 'invalid') {
        for (const mode of [undefined, 'fit', 'fill']) {
            const id = mode || 'legacy';
            const live = await start(client, id, mode === undefined ? undefined : { mode });
            assert.strictEqual(live.child.args.includes('--fill'), mode === 'fill', 'ytdec --fill for ' + id);
            client.send('stop', id);
            await client.next('stopped', id);
            await live.child.done;
            cleanSession();
        }
        console.log('ok: only fill adds --fill to the ytdec arguments');
    }
    if (check !== 'args') {
        const spawned = children.length;
        for (const mode of ['stretch', 'FILL', '', null, true, 1, {}, ['fill']]) {
            client.send('start', 'invalid-mode', Object.assign({}, liveFormat, { mode }));
            const reply = await client.next(null, 'invalid-mode');
            assert.deepStrictEqual([reply.ev, reply.msg], ['error', 'Invalid video mode']);
            assert.strictEqual(children.length, spawned, 'Invalid mode spawned ytdec');
            cleanSession();
        }
        console.log('ok: invalid modes are rejected before starting ytdec');
    }
}

async function run(service) {
    let client = await openControl();
    const check = process.argv.find(arg => arg.startsWith('--mode='));
    if (check) return verifyVideoMode(client, check.slice('--mode='.length));
    const live = await start(client, 'one');
    client.send('start', 'conflict');
    assert.strictEqual((await client.next('error', 'conflict')).msg, 'Decoder busy');
    client.send('seek', 'stale', { ms: 999 });
    assert.strictEqual((await client.next('error', 'stale')).msg, 'No active session');
    assert.strictEqual(children.length, 1);

    const key = Buffer.from([0, 0, 0, 1, 0x65, 0x80]);
    const next = Buffer.from([0, 0, 0, 1, 0x41, 0x80]);
    const first = packet(key.length, 0, 1, key);
    live.au.write(first.slice(0, 5));
    live.au.write(Buffer.concat([first.slice(5), packet(next.length, 450, 0, next), packet(0, 0, 2)]));
    for (const count of [1, 2, 2]) assert.strictEqual(await live.next(v => v === count), count);
    if (!unix) assert(backpressure >= 3, 'ACK writes must exercise backpressure');
    assert.strictEqual((await client.next('stats', 'one')).shown, 0);
    client.send('clock', 'one', { elapsedMs: 200, monoMs: 111 });
    client.send('pause', 'one');
    client.send('seek', 'one', { ms: 451 });
    client.send('video', 'one', { enabled: false });
    client.send('video', 'one', { enabled: true });
    client.send('resume', 'one');
    const stats = await client.next('stats', 'one');
    assert.deepStrictEqual([stats.pos_ms, stats.shown], [450, 1]);
    const frame = await client.next('frame', 'one');
    assert.deepStrictEqual([frame.w, frame.h, frame.seq], [64, 36, 1]);
    const bytes = fs.readFileSync(frame.file), slot = bytes.readUInt32LE(20);
    assert.strictEqual(bytes[64 + slot * 64 * 36 * 3 / 2], 0x41, 'Seek must publish the second AU pixel');
    client.send('stop', 'one');
    await client.next('stopped', 'one');
    await live.child.done;
    cleanSession();
    assert.deepStrictEqual(argsLog(), ['clock 200 111', 'pause', 'seek 451', 'video 0', 'video 1', 'resume', 'quit']);
    console.log('ok: app-only sockets, MGYI writes, backpressure, command forwarding and seek pixels');

    const lost = await start(client, 'lost');
    client.ctl.destroy();
    await lost.child.done;
    assert.strictEqual(argsLog().slice(-1)[0], 'quit');
    cleanSession();
    client = await openControl();
    const mediaLost = await start(client, 'media-lost');
    mediaLost.au.write(packet(key.length, 0, 1, key));
    await mediaLost.next(count => count === 1);
    mediaLost.au.destroy();
    await client.next('stopped', 'media-lost');
    await mediaLost.child.done;
    cleanSession();

    const large = await start(client, 'large');
    large.au.write(packet(2 * 1024 * 1024 + 1, 0, 1));
    assert.strictEqual((await client.next('error', 'large')).msg, 'AU limit exceeded');
    await client.next('stopped', 'large');
    await large.child.done;
    cleanSession();

    const crash = await start(client, 'crash');
    client.send('seek', 'crash', { ms: 999 });
    assert.strictEqual((await client.next('error', 'crash')).msg, 'Decoder exited (17)');
    await client.next('stopped', 'crash');
    await crash.child.done;
    cleanSession();

    assert.strictEqual(fs.statSync(downloadDir).mode & 0o777, 0o700);
    assert.strictEqual(fs.statSync(downloadDir).uid, app);
    const storage = await openControl();
    storage.send('storage', 'disk');
    const report = await storage.next('storage', 'disk');
    assert.deepStrictEqual([report.freeBytes, report.limitBytes, report.reserveBytes], [82 * GIB, 50 * GIB, 5 * GIB]);
    const download = 'f'.repeat(64), dir = path.join(downloadDir, download);
    fs.mkdirSync(dir, 0o700);
    const format = { width: 64, height: 36, w: 64, h: 36, fpsNum: 24, fpsDen: 1 };
    const writer = new MgyiWriter(dir, format);
    writer.appendAu({ pts: 0, key: true, data: Buffer.from([0, 0, 0, 1, 0x65, 0xff]) });
    writer.finish();
    if (!uid) {
        fs.chownSync(dir, app, gid);
        for (const file of ['index.bin', 'video.h264']) fs.chownSync(path.join(dir, file), app, gid);
    }
    client.send('start', 'hdd', Object.assign({ download }, format));
    assert.strictEqual((await client.next('started', 'hdd')).au, undefined, 'Offline decoding should skip the AU socket');
    await client.next('ready', 'hdd');
    storage.send('stop', 'hdd');
    await storage.next('error', 'hdd');
    client.send('seek', 'hdd', { ms: 0 });
    const savedFrame = await client.next('frame', 'hdd');
    const picture = fs.readFileSync(savedFrame.file), savedSlot = picture.readUInt32LE(20);
    assert.strictEqual(picture[64 + savedSlot * 64 * 36 * 3 / 2], 0x65, 'Offline decoder must read the stored AU via its descriptor');
    client.send('stop', 'hdd');
    await client.next('stopped', 'hdd');
    assert(fs.existsSync(path.join(dir, 'video.h264')));
    if (linux) await verifyAudio(storage, download, dir);
    else storage.ctl.destroy();
    cleanSession();
    console.log('ok: storage reports statvfs bytes and limits; direct decoder receives the stored files on read-only descriptors');
    await verifyVideoMode(client);

    const removed = await start(client, 'removed');
    fs.chmodSync(registry, 0o666);
    const closed = untilClosed(client.ctl);
    assert.strictEqual(appUid(oap, uid), null, 'Writable registry must be rejected');
    service.refresh();
    await closed;
    await removed.child.done;
    assert.strictEqual(fs.statSync(runDir).mode & 0o777, 0o700);
    cleanSession();
    console.log('ok: both disconnects, AU limit, child crash and registry revocation free the decoder');
}

async function main() {
    for (const dir of [runDir, mediaDir, shmDir, oap, path.join(oap, 'oap_12201'),
        path.join(oap, 'oap_12201/data'), path.dirname(registry)]) fs.mkdirSync(dir, 0o700);
    fs.writeFileSync(registry, JSON.stringify({ userId: String(app) }), { mode: 0o600 });
    // The test registry is owned by the host uid; use a different manager id
    // when emulating registry ownership as root or emulate only the trust check.
    const manager = uid || 12201;
    const readUid = () => appUid(oap, manager);
    assert.strictEqual(readUid(), uid ? null : app);
    // Non-root hosts cannot have a MainApp-owned registry entry assigning their
    // own UID. Keep the fixture's owner check and pass its validated UID mapping
    // through to the socket publisher.
    if (uid) fs.writeFileSync(registry, JSON.stringify({ userId: String(wrong) }));
    let listening, listenFailed;
    const published = new Promise((resolve, reject) => { listening = resolve; listenFailed = reject; });
    let mounted = false;
    const downloadErrors = [];
    const downloads = new DownloadStore({
        root: downloadDir, audio: audioDir, free: () => 82 * GIB,
        checkMount() { if (!mounted) throw new Error('Fixture storage unavailable'); }
    });
    if (!linux) {
        // The daemon pins the app directory via /proc on the HU. Exercise the
        // descriptor handoff on Darwin too, using the test-owned directory.
        downloads.video = (id, _uid, spawnDecoder) => {
            const dir = path.join(downloadDir, id);
            const index = fs.openSync(path.join(dir, 'index.bin'), 'r');
            try {
                const video = fs.openSync(path.join(dir, 'video.h264'), 'r');
                try { return spawnDecoder([index, video]); } finally { fs.closeSync(video); }
            } finally { fs.closeSync(index); }
        };
    }
    const service = new Service({
        runDir, mediaDir, shmDir, downloads, Writer: MgyiWriter, socketGid: gid,
        readUid: () => readUid() === (uid ? wrong : app) ? app : null,
        log: message => downloadErrors.push(message),
        server: listener => {
            const server = unix ? net.createServer(listener) : new FakeServer(listener);
            server.once('error', listenFailed);
            const listen = server.listen.bind(server);
            server.listen = (file, ready) => listen(file, () => {
                ready();
                if (file === ctlFile) listening();
            });
            return server;
        },
        decoder: (args, fds) => {
            const child = spawn(process.execPath, [path.join(__dirname, 'fixtures/fake-ytdec.js')].concat(args), {
                stdio: ['pipe', 'pipe', 'inherit'].concat(fds || []),
                env: Object.assign({}, process.env, { REZKA_TEST_DECODER_LOG: decoderLog })
            });
            children.push({ args: child.spawnargs.slice(), done: untilClosed(child) });
            return child;
        }
    });
    try {
        assert(!fs.existsSync(ctlFile), 'Startup without storage must keep the socket unpublished');
        assert.strictEqual(fs.statSync(runDir).mode & 0o777, 0o700);
        assert.deepStrictEqual(downloadErrors, ['rezka-video-d downloads: Fixture storage unavailable']);
        service.refresh();
        assert(!fs.existsSync(ctlFile), 'Failed refresh must keep the socket unpublished');
        assert.strictEqual(downloadErrors.length, 1, 'Repeated failure must not flood the service log');
        mounted = true;
        fs.mkdirSync(audioDir, 0o700);
        fs.chmodSync(audioDir, 0o777);
        service.refresh();
        assert(!fs.existsSync(ctlFile), 'An invalid audio directory must keep the socket unpublished');
        assert.strictEqual(fs.statSync(audioDir).mode & 0o777, 0o777);
        assert.strictEqual(downloadErrors[1], 'rezka-video-d downloads: Invalid audio directory');
        fs.chmodSync(audioDir, 0o711);
        service.refresh();
        await published;
        console.log('ok: control socket stays private until storage preparation succeeds');
        await run(service);
    }
    finally {
        for (const client of clients) client.destroy();
        service.close();
        await Promise.all(children.map(child => child.done));
    }
}

function removeTree(dir) {
    for (const name of fs.readdirSync(dir)) {
        const file = path.join(dir, name);
        if (fs.lstatSync(file).isDirectory()) removeTree(file);
        else fs.unlinkSync(file);
    }
    fs.rmdirSync(dir);
}

main().catch(error => {
    process.exitCode = 1;
    console.error(error.stack);
}).then(() => {
    removeTree(root);
});
