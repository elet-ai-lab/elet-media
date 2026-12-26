'use strict';

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const args = process.argv.slice(2);
const offline = args.includes('--offline-fds');
const dir = args[args.indexOf('--dir') + 1], file = args[args.indexOf('--output') + 1];
const [w, h] = args[args.indexOf('--rect') + 1].split('x').map(Number);
const log = line => fs.appendFileSync(process.env.REZKA_TEST_DECODER_LOG, line + '\n');
const emit = value => process.stdout.write(JSON.stringify(value) + '\n');
const head = Buffer.alloc(64);
const frameSize = w * h * 3 / 2;
head.write('MGVF');
[1, w, h, 0, 0, 3].forEach((value, i) => head.writeUInt32LE(value, 4 + 4 * i));
const out = fs.openSync(file, 'wx', 0o600);
fs.ftruncateSync(out, head.length + 3 * frameSize);
fs.writeSync(out, head, 0, head.length, 0);
emit({ ev: 'ready', w, h });
emit({ ev: 'stats', shown: 0 });

readline.createInterface({ input: process.stdin }).on('line', line => {
    log(line);
    if (line === 'quit') process.exit(0);
    if (line === 'seek 999') process.exit(17);
    if (!line.startsWith('seek ')) return;
    const index = fs.readFileSync(offline ? 3 : path.join(dir, 'index.bin'));
    const data = fs.readFileSync(offline ? 4 : path.join(dir, 'video.h264'));
    const count = index.readUInt32LE(16);
    let record = 32;
    for (let i = 1; i < count; i++) {
        const next = 32 + 17 * i;
        if (index.readUInt32LE(next) <= Number(line.slice(5))) record = next;
    }
    const offset = index.readUInt32LE(record + 4);
    const seq = head.readUInt32LE(16) + 1;
    const slot = seq % 3;
    const frame = Buffer.alloc(frameSize, data[offset + 4]);
    fs.writeSync(out, frame, 0, frame.length, head.length + slot * frameSize);
    head.writeUInt32LE(slot, 20);
    head.writeUInt32LE(seq, 16);
    fs.writeSync(out, head, 0, head.length, 0);
    emit({ ev: 'stats', shown: seq, pos_ms: index.readUInt32LE(record) });
});
