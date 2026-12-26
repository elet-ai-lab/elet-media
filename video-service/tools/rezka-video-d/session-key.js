'use strict';

const crypto = require('crypto');
const fs = require('fs');
const { O_RDONLY, O_WRONLY, O_DIRECTORY, O_NOFOLLOW, O_NONBLOCK, O_CREAT, O_EXCL } = fs.constants;

const KEY_BYTES = 32;
const STORE = '/var/opt/rezka-video-d-session-keys';
const SAFE_READ = O_RDONLY | O_NOFOLLOW | O_NONBLOCK;
const fdPath = fd => '/proc/self/fd/' + fd;

function directory(file, isPrivate, use) {
    const fd = fs.openSync(file, SAFE_READ | O_DIRECTORY);
    try {
        const stat = fs.fstatSync(fd);
        if (!stat.isDirectory() || stat.uid !== 0 || (isPrivate ? (stat.mode & 0o7777) !== 0o700 : (stat.mode & 0o022))) {
            throw new Error('Unprotected session key directory');
        }
        return use(fd);
    } finally { fs.closeSync(fd); }
}

function privateDirectory(parent, name, create, use) {
    const file = fdPath(parent) + '/' + name;
    let created = false;
    if (create) {
        try { fs.mkdirSync(file, 0o700); created = true; }
        catch (error) { if (error.code !== 'EEXIST') throw error; }
    }
    return directory(file, true, fd => {
        if (created) fs.fsyncSync(parent);
        return use(fd, created);
    });
}

function writeKey(dir, file) {
    const key = crypto.randomBytes(KEY_BYTES);
    try {
        const fd = fs.openSync(file, O_WRONLY | O_NOFOLLOW | O_CREAT | O_EXCL, 0o600);
        try {
            if (fs.writeSync(fd, key, 0, key.length, 0) !== key.length) throw new Error('Incomplete session key write');
            fs.fsyncSync(fd);
        } finally { fs.closeSync(fd); }
        fs.fsyncSync(dir);
    } finally { key.fill(0); }
}

function readKey(file) {
    const fd = fs.openSync(file, SAFE_READ);
    const key = Buffer.alloc(KEY_BYTES);
    try {
        const stat = fs.fstatSync(fd);
        if (!stat.isFile() || stat.uid !== 0 || (stat.mode & 0o7777) !== 0o600 || stat.nlink !== 1 ||
            stat.size !== key.length || fs.readSync(fd, key, 0, key.length, 0) !== key.length) {
            throw new Error('Invalid session key file');
        }
        return key.toString('base64');
    } finally {
        key.fill(0);
        fs.closeSync(fd);
    }
}

function sessionKey(uid, create, store = STORE) {
    if (!Number.isInteger(uid) || uid < 1 || uid >= 0xffffffff || typeof create !== 'boolean' || !store.startsWith('/')) {
        throw new Error('Invalid session key request');
    }
    const parts = store.slice(1).split('/');
    const name = parts.pop();
    if ([name].concat(parts).some(part => !part || part === '.' || part === '..')) throw new Error('Invalid session key path');
    function walk(parent, index) {
        if (index < parts.length) return directory(fdPath(parent) + '/' + parts[index], false, fd => walk(fd, index + 1));
        return privateDirectory(parent, name, create, base => privateDirectory(base, String(uid), create, (dir, created) => {
            const file = fdPath(dir) + '/key';
            // An existing UID directory records that provisioning has already begun.
            if (created) writeKey(dir, file);
            return readKey(file);
        }));
    }
    return directory('/', false, fd => walk(fd, 0));
}

module.exports = { sessionKey };
