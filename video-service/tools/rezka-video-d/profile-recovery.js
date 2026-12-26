'use strict';

// ID7: only the local deployer's root-owned journal can link two OAP
// identities. Never discover an old profile by scanning users or media.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { inspectHistory } = require('./preserve-history');
const { appUid } = require('./ipc');
const APP = 'rezka_touch', MANAGER = 12201;
const DB = 'watch-history.sqlite3', INBOX = 'watch-history.restore.sqlite3';
const FILE = fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW | fs.constants.O_NONBLOCK;
const DIR = FILE | fs.constants.O_DIRECTORY;
const fdPath = fd => '/proc/self/fd/' + fd;
const digest = data => crypto.createHash('sha256').update(data).digest('hex');
const validUid = u => Number.isSafeInteger(u) && u >= 10000 && u < 100000000 && u !== MANAGER;
function check(value) { if (!value) throw Error('Elet profile recovery refused'); }
function stat(file) {
    try { return fs.lstatSync(file); }
    catch (e) { if (e.code !== 'ENOENT') throw e; return null; }
}
function opened(p, flags, fn) {
    const fd = fs.openSync(p, flags);
    try { return fn(fd, fs.fstatSync(fd)); } finally { fs.closeSync(fd); }
}
function bytes(fd, st, max) {
    check(st.isFile() && st.size > 0 && st.size <= max);
    const buf = Buffer.alloc(st.size);
    for (let at=0; at<buf.length;) {
        const n = fs.readSync(fd,buf,at,buf.length-at,at);
        check(n > 0);
        at += n;
    }
    const now = fs.fstatSync(fd);
    check(st.size === now.size && st.ctime.getTime() === now.ctime.getTime());
    return buf;
}
function trusted(file, owners, expected) {
    check(fs.realpathSync(file) === file);
    return opened(file,FILE,(fd,s)=>{
        check(owners.includes(s.uid) && !(s.mode & 0o002) && (!(s.mode & 0o020) || s.gid === 0 || s.gid === MANAGER));
        const buf = bytes(fd,s,4*1024*1024);
        if (expected) check(digest(buf) === expected);
        return JSON.parse(buf.toString());
    });
}
function previous(base, uid, registry) {
    const deploy = base+'/mgu-deploy', backups=deploy+'/backups';
    if (!stat(backups)) return null;
    const bs=stat(backups);
    check(bs.isDirectory() && bs.uid===0 && !(bs.mode&0o077) && fs.realpathSync(backups)===backups);
    const names=fs.readdirSync(backups).filter(n=>/^\d{8}T\d{9}Z-[a-z][a-z0-9-]*$/.test(n)).sort().reverse();
    for (const name of names) {
        const dir=backups+'/'+name;
        const man=trusted(dir+'/manifest.json',[0]);
        const entry=man.entries.find(e=>e.path===registry);
        if (!entry) continue;
        // Never step over removal, a new installation or a second registration.
        if (man.command!=='install') return null;
        function stored(e) {
            check(e && e.kind==='file' && /^files\/\d+$/.test(e.stored) && /^[a-f0-9]{64}$/.test(e.sha256));
            return trusted(dir+'/'+e.stored,[0],e.sha256);
        }
        const state=stored(man.entries.find(e=>e.path===deploy+'/state.json'));
        const old=state.apps && state.apps[APP];
        if (!old || !validUid(old.uid) || old.uid===uid) return null;
        if (entry.kind==='absent') {
            const h=state.held && state.held[APP];
            if (!h || h.version!==old.version || !/^installed again automatically once /.test(h.why)) return null;
        } else check(Number(stored(entry).userId)===old.uid);
        return {uid:old.uid,version:old.version,stamp:name};
    }
    return null;
}

function identity(base, uid, old) {
    const oap=base+'/public/oap', apps=oap+'/oap_12201/data/apps';
    const current=trusted(base+'/mgu-deploy/state.json',[0]).apps;
    check(current[APP] && current[APP].uid===uid && appUid(oap,MANAGER)===uid);
    check(!Object.keys(current).some(id=>id!==APP && [uid,old.uid].includes(Number(current[id].uid))));
    for (const name of fs.readdirSync(apps)) {
        if (name===APP+'.json' || !name.endsWith('.json')) continue;
        const row=trusted(apps+'/'+name,[0,MANAGER]);
        check(![uid,old.uid].includes(Number(row.userId)));
    }
    for (const u of [old.uid,uid]) {
        const dir=oap+'/oap_'+u, home=stat(dir), data=stat(dir+'/data');
        check(home && home.isDirectory() && [0,MANAGER].includes(home.uid) && home.gid===u && !(home.mode&0o022));
        check(data && data.isDirectory() && data.gid===u && [0,MANAGER,u].includes(data.uid) && !(data.mode&2));
        const pkg=trusted(dir+'/source/package.json',[0,MANAGER,u]);
        check(pkg.name===APP && pkg.mguLocalOnly===true && pkg.version===(u===uid?current[APP].version:old.version));
    }
    for (const pid of fs.readdirSync('/proc').filter(s=>/^\d+$/.test(s))) {
        try {
            const ids=fs.readFileSync('/proc/'+pid+'/status','utf8').match(/^Uid:[ \t]+([0-9 \t]+)$/m);
            check(ids && !ids[1].trim().split(/\s+/).includes(String(old.uid)));
        } catch(e) { if(e.code!=='ENOENT' && e.code!=='ESRCH') throw e; }
    }
}

function history(dir, uid) {
    const file=dir+'/'+DB;
    for (const suffix of ['-shm','-wal','-journal']) check(!stat(file+suffix));
    if (!stat(file)) return null;
    return opened(file,FILE,(fd,s)=>{
        check(s.uid===uid && s.nlink===1 && !(s.mode&0o077));
        const buf=bytes(fd,s,32*1024*1024);
        check(buf.slice(0,16).toString('latin1')==='SQLite format 3\0' && buf.readUInt32BE(60)===1);
        return buf;
    });
}

// Pin every inode. Only finished, private Elet downloads may change owner.
// A partially completed transfer can finish after a service restart.
function transfer(folder, old, uid, apply) {
    if (!stat(folder)) return 0;
    check(fs.realpathSync(folder)===folder);
    return opened(folder,DIR,(base,s)=>{
        check([old,uid].includes(s.uid) && (s.mode&0o7777)===0o700);
        let count=0;
        for (const id of fs.readdirSync(fdPath(base))) {
            if (!/^[a-f0-9]{64}$/.test(id)) continue;
            const p=fdPath(base)+'/'+id;
            // A foreign record must not cause a partial handover.
            opened(p,DIR,(dir,d)=>{
                if (d.uid===uid) return;
                check(d.uid===old && d.dev===s.dev && (d.mode&0o7777)===0o700);
                const names=['audio.aac','index.bin','meta.json','video.h264'];
                if (fs.readdirSync(fdPath(dir)).sort().join('|')!==names.join('|')) return;
                const fds=[];
                try {
                    const stats=names.map(name=>{
                        const fd=fs.openSync(fdPath(dir)+'/'+name,FILE);
                        fds.push(fd);
                        const st=fs.fstatSync(fd);
                        check(st.dev===d.dev && st.isFile() && st.nlink===1 && st.size>0 &&
                            [uid,old].includes(st.uid) && st.uid===st.gid && !(st.mode&0o7022));
                        return st;
                    });
                    const m=JSON.parse(bytes(fds[2],stats[2],1024*1024).toString());
                    if (m.status!=='ready') return;
                    const w=m.watched;
                    const key=w.linkId || [w.id,w.translatorId,w.seasonId,w.episodeId].join(':');
                    check(m.version===1 && m.id===id && digest(JSON.stringify([key,m.quality]))===id &&
                        m.audioBytes===stats[0].size && m.videoBytes===stats[3].size &&
                        m.count>0 && 32+17*m.count===stats[1].size &&
                        m.bytes===stats[0].size+stats[1].size+stats[3].size);
                    check(stat(p).ino===d.ino);
                    if (!apply) return;
                    fds.forEach((f,i)=>{
                        if (stats[i].uid!==uid) { fs.fchownSync(f,uid,uid); fs.fsyncSync(f); }
                    });
                    fs.fchownSync(dir,uid,uid);
                    fs.fsyncSync(dir);
                    count++;
                } finally { fds.forEach(fd=>fs.closeSync(fd)); }
            });
        }
        return count;
    });
}

function recover(base, uid) {
    check(validUid(uid));
    const oap=base+'/public/oap', registry=oap+'/oap_12201/data/apps/'+APP+'.json';
    // Never use a registry transition for another app, or cross an
    // uninstall/clean installation even if an old home survived it.
    const old=previous(base,uid,registry);
    if (!old) {
        // A fresh install is not consent to claim another profile's library.
        const folder=base+'/hdshare/oap/'+APP, entry=stat(folder);
        if (entry && entry.uid!==uid) {
            check(entry.isDirectory() && fs.realpathSync(folder)===folder && !fs.readdirSync(folder).length);
        }
        return;
    }
    const dir=base+'/rezka-video-d/profile-recovery';
    if (!stat(dir)) fs.mkdirSync(dir,0o700);
    const ds=stat(dir);
    check(ds.isDirectory() && ds.uid===0 && !(ds.mode&0o077) && fs.realpathSync(dir)===dir);
    const key=digest(JSON.stringify([old,uid])), done=dir+'/'+key+'.done';
    if (stat(done) && stat(done).isFile() && stat(done).uid===0) return;
    identity(base,uid,old);
    const origin=oap+'/oap_'+old.uid+'/data', dest=oap+'/oap_'+uid+'/data';
    const data=history(origin,old.uid);
    if (data) inspectHistory(oap,old.uid,origin+'/'+DB);
    const folder=base+'/hdshare/oap/'+APP;
    // No writes until every candidate has passed structural validation.
    transfer(folder,old.uid,uid,false);
    const pending=dest+'/'+INBOX;
    if (stat(pending)) {
        check(data);
        opened(pending,FILE,(f,s)=>check(s.uid===uid && s.nlink===1 && bytes(f,s,data.length).equals(data)));
    }
    identity(base,uid,old);
    const count=transfer(folder,old.uid,uid,true);
    identity(base,uid,old);
    if (data) {
        check(data.equals(history(origin,old.uid)));
        // Publish a private, non-overwriting inbox. SQLite runs only inside
        // Elet under its own account. Login files never enter this path.
        opened(dest,DIR,(to,d)=>{
            check(d.gid===uid && [0,MANAGER,uid].includes(d.uid));
            // Stage on the destination filesystem, including separate OAP mounts.
            const temp=fdPath(to)+'/.elet-'+crypto.randomBytes(16).toString('hex');
            const inbox=fdPath(to)+'/'+INBOX;
            const fd=fs.openSync(temp,'wx',0o600);
            try {
                fs.writeFileSync(fd,data);
                fs.fchownSync(fd,uid,uid);
                fs.fsyncSync(fd);
                const staged=fs.fstatSync(fd);
                check(staged.nlink===1 && stat(temp).ino===staged.ino && appUid(oap,MANAGER)===uid);
                if (stat(inbox)) opened(inbox,FILE,(f,s)=>check(s.uid===uid && bytes(f,s,data.length).equals(data)));
                else fs.linkSync(temp,inbox);
            } finally {
                const remaining=stat(temp);
                try { if (remaining && remaining.ino===fs.fstatSync(fd).ino) fs.unlinkSync(temp); }
                finally { fs.closeSync(fd); }
            }
            fs.fsyncSync(to);
        });
    }
    fs.closeSync(fs.openSync(done,'wx',0o600));
    opened(dir,DIR,fd=>fs.fsyncSync(fd));
    console.log('Elet profile recovery: history='+!!data+' downloads='+count);
}
module.exports={recover};
