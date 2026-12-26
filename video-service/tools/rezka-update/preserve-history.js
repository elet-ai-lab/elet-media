'use strict';
// Called only by the pilot updater's verified lost-app repair. No SQLite
// parser under root, automatic import, recursive chown or directory search.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ID = 'rezka_touch', DB = 'watch-history.sqlite3', limit = 32 * 1024 * 1024;
const hash = data => crypto.createHash('sha256').update(data).digest('hex');
const check = ok => { if (!ok) throw Error('profile recovery required'); };

function stat(file) {
    try { return fs.lstatSync(file); }
    catch (e) { if (e.code !== 'ENOENT') throw e; return null; }
}

function read(file, owners, size, privateFile) {
    const fd = fs.openSync(file, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW | fs.constants.O_NONBLOCK);
    try {
        const s = fs.fstatSync(fd);
        check(s.isFile() && s.nlink === 1 && owners.includes(s.uid) &&
            !(s.mode & (privateFile ? 0o077 : 0o022)) && s.size > 0 && s.size <= size);
        const data = Buffer.alloc(s.size);
        let at = 0;
        while (at < data.length) {
            const n = fs.readSync(fd, data, at, data.length - at, at);
            check(n > 0);
            at += n;
        }
        const end = fs.lstatSync(file);
        check(end.dev === s.dev && end.ino === s.ino && end.size === s.size &&
            end.ctime.getTime() === s.ctime.getTime());
        return data;
    } finally { fs.closeSync(fd); }
}

function binding(conf, version) {
    const state = path.join(conf.tool_root, 'mgu-deploy', 'state.json');
    check(fs.realpathSync(state) === state);
    const apps = JSON.parse(read(state, [0], 1024 * 1024)).apps;
    const record = apps[ID];
    check(record && record.version === version && Number.isSafeInteger(record.uid) &&
        record.uid >= 10000 && record.uid <= 99999999 && record.uid !== Number(conf.mainapp_uid));
    check(!Object.keys(apps).some(id => id !== ID && Number(apps[id].uid) === record.uid));
    return record.uid;
}

// A lost registry entry does not imply the old process has stopped.
function inactive(uid) {
    for (const pid of fs.readdirSync('/proc')) {
        if (!/^[0-9]+$/.test(pid)) continue;
        let status;
        try { status = fs.readFileSync('/proc/' + pid + '/status', 'utf8'); }
        catch (e) { if (e.code === 'ENOENT' || e.code === 'ESRCH') continue; throw e; }
        const ids = status.match(/^Uid:[ \t]+([0-9 \t]+)$/m);
        check(ids && !ids[1].trim().split(/\s+/).includes(String(uid)));
    }
}

// The old profile may contain malformed SQL. Never open it in a privileged
// SQLite process. ID7 requires the OAP traversal group in addition to the UID.
function inspectHistory(root, uid, file) {
    check(stat(root).gid === 903 && /^[a-zA-Z0-9_./-]+$/.test(file));
    const worker = `
        const uid = Number(process.argv[1]);
        process.setgroups([903]);
        process.setgid(uid);
        process.setuid(uid);
        if (process.getuid() !== uid || process.getgid() !== uid ||
            process.getgroups().some(g => g !== 903 && g !== uid)) process.exit(1);
        const result = require('child_process').spawnSync('/usr/bin/sqlite3',
            ['-batch','-bail','-init','/dev/null', 'file:' + process.argv[2] + '?mode=ro&immutable=1'],
            { input:require('fs').readFileSync(0), encoding:'utf8', maxBuffer:4096, timeout:5000 });
        if (result.status !== 0) process.exit(1);
        process.stdout.write(result.stdout);
    `;
    const sql = [
        'PRAGMA query_only=ON;',
        'PRAGMA integrity_check(1);',
        'PRAGMA user_version;',
        "SELECT count(*) FROM sqlite_master WHERE type='table' AND name='history';",
        "SELECT count(*) FROM sqlite_master WHERE type IN ('trigger','view');",
        "SELECT count(*) FROM history WHERE typeof(seq)!='integer' OR seq<=0 OR " +
            "typeof(k)!='text' OR length(k)=0 OR typeof(payload)!='text' OR length(payload)=0;",
        'SELECT count(*)-count(DISTINCT k) FROM history;'
    ];
    const result = require('child_process').spawnSync(process.execPath, ['-e', worker, String(uid), file],
        { input:sql.join('\n')+'\n', encoding:'utf8', cwd:'/', env:{PATH:'/usr/bin:/bin', HOME:'/'} });
    check(result.status === 0 && result.stdout.trim() === 'ok\n1\n1\n0\n0\n0');
}

function preserve(conf, item) {
    if (item.id !== ID) return;
    try {
        const uid = binding(conf, item.version);
        const home = path.join(conf.oap_root, 'oap_' + uid);
        const data = path.join(home, 'data'), file = path.join(data, DB);
        const registry = path.join(conf.oap_root, 'oap_' + conf.mainapp_uid, 'data/apps', ID + '.json');
        check(!stat(registry));
        if (!stat(home)) return; // nothing to copy after an actual wipe
        const manager = Number(conf.mainapp_uid);
        check(fs.realpathSync(home) === home && stat(home).gid === uid &&
            [0, manager].includes(stat(home).uid) && !(stat(home).mode & 0o022));
        if (!stat(data)) return;
        const d = stat(data);
        check(d.isDirectory() && fs.realpathSync(data) === data && d.gid === uid && [0, manager, uid].includes(d.uid) && !(d.mode & 2));
        if (!stat(file)) return;
        const original = stat(file);
        const pkg = path.join(home, 'source/package.json');
        check(fs.realpathSync(pkg) === pkg);
        const app = JSON.parse(read(pkg, [0, manager, uid], 256 * 1024));
        check(app.name === ID && app.version === item.version && app.mguLocalOnly === true);
        function stable() {
            inactive(uid);
            check(!stat(registry) && binding(conf, item.version) === uid);
            const current = stat(file), parent = stat(data);
            check(fs.realpathSync(file) === file && d.dev === parent.dev && d.ino === parent.ino &&
                original.dev === current.dev && original.ino === current.ino &&
                original.ctime.getTime() === current.ctime.getTime());
            for (const ext of ['-wal', '-shm', '-journal']) check(!stat(file + ext));
        }
        stable();
        const bytes = read(file, [uid], limit, true);
        check(bytes.slice(0, 16).toString('latin1') === 'SQLite format 3\0' && bytes.readUInt32BE(60) === 1);
        inspectHistory(conf.oap_root, uid, file);
        stable();
        const digest = hash(bytes);
        const root = conf.state_dir, dir = path.join(root, 'elet-recovery');
        check(fs.realpathSync(root) === root && stat(root).uid === 0 && !(stat(root).mode & 0o022));
        if (!stat(dir)) fs.mkdirSync(dir, 0o700);
        const ds = stat(dir);
        check(ds.isDirectory() && ds.uid === 0 && !(ds.mode & 0o077));
        // Never rotate an unresolved recovery into an empty or unrelated profile.
        const dest = path.join(dir, 'oap_' + uid + '-' + digest + '.sqlite3');
        const entries = fs.readdirSync(dir);
        if (!entries.length) {
            const tmp = path.join(dir, '.stage-' + crypto.randomBytes(12).toString('hex'));
            const fd = fs.openSync(tmp, 'wx', 0o600);
            try {
                try { fs.writeFileSync(fd, bytes); fs.fsyncSync(fd); }
                finally { fs.closeSync(fd); }
                fs.linkSync(tmp, dest);
            } finally { fs.unlinkSync(tmp); }
        }
        const fd = fs.openSync(dir, fs.constants.O_RDONLY | fs.constants.O_DIRECTORY);
        try { fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
        check(fs.readdirSync(dir).length === 1 && hash(read(dest, [0], limit, true)) === digest);
        check(hash(read(file, [uid], limit, true)) === digest);
        stable();
        console.log('Elet: history bytes preserved before registry repair; validate SQLite before import');
    } catch (_) {
        throw Error('Elet: profile recovery required before automatic reinstall');
    }
}
module.exports = preserve;
module.exports.inspectHistory = inspectHistory;
