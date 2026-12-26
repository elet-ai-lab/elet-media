'use strict';

const fs = require('fs');
const path = require('path');

const START = Buffer.from([0, 0, 0, 1]);
const HEADER = 32, RECORD = 17, COUNT = 16;
const TICKS = 90000, WRAP = 0x200000000, U32 = 0x100000000;
const type = nal => nal[0] & 31;

function unsupported(message) {
    const error = new Error(message);
    error.code = 'MGYI_UNSUPPORTED';
    return error;
}

// Read the first Exp-Golomb fields without copying the slice payload.
function prefix(nal, skip, count) {
    let pos = 1, bit = -1, byte = 0, zeros = 0;
    function readBit() {
        if (bit < 0) {
            if (zeros === 2 && nal[pos] === 3) { pos++; zeros = 0; }
            if (pos >= nal.length) throw unsupported('Truncated H.264 header');
            byte = nal[pos++];
            zeros = byte === 0 ? zeros + 1 : 0;
            bit = 7;
        }
        return (byte >> bit--) & 1;
    }
    while (skip-- > 0) readBit();
    const values = [];
    while (values.length < count) {
        let leading = 0, value = 1;
        while (!readBit()) {
            if (++leading > 31) throw unsupported('Invalid H.264 Exp-Golomb field');
        }
        while (leading-- > 0) value = value * 2 + readBit();
        values.push(value - 1);
    }
    return values;
}

function splitPictures(nals) {
    const units = [];
    let data = [], slice = null;
    function end() {
        if (data.length) units.push({ nals: data, slice });
        data = []; slice = null;
    }
    for (const nal of nals) {
        const kind = type(nal);
        if (kind === 1 || kind === 5) {
            const [first, sliceType, pps] = prefix(nal, 0, 3);
            if (slice && first === 0) end();
            if (!slice) {
                if (first !== 0) throw unsupported('PES starts with a continuation slice');
                if (sliceType > 9 || pps > 255) throw unsupported('Invalid H.264 slice header');
                slice = { key: kind === 5, b: sliceType % 5 === 1, pps };
            } else if (slice.pps !== pps || slice.key !== (kind === 5)) {
                throw unsupported('Ambiguous H.264 slice boundary');
            }
        } else if ((kind >= 2 && kind <= 4) || kind >= 13) {
            throw unsupported('Unsupported H.264 NAL type ' + kind);
        } else if (slice && kind >= 6 && kind <= 9) {
            end();
        }
        data.push(nal);
    }
    end();
    return units;
}

function rememberSets(nals, state) {
    for (const nal of nals) {
        if (type(nal) === 7) {
            const [id] = prefix(nal, 24, 1);
            if (id > 31) throw unsupported('Invalid H.264 SPS ID');
            state.sps.set(id, Buffer.from(nal));
        } else if (type(nal) === 8) {
            const [id, spsId] = prefix(nal, 0, 2);
            if (id > 255 || spsId > 31) throw unsupported('Invalid H.264 PPS ID');
            state.pps.set(id, { spsId, nal: Buffer.from(nal) });
        }
    }
}

function withParameterSets(nals, sps, pps, ppsId) {
    // ytdec inspects only the start of a seek AU. Put the active sets before any large SEI.
    const at = type(nals[0]) === 9 ? 1 : 0;
    if (nals.length > at + 1 && nals[at].equals(sps) && nals[at + 1].equals(pps.nal)) return nals;
    const rest = nals.filter(nal => {
        if (type(nal) === 7) return prefix(nal, 24, 1)[0] !== pps.spsId;
        if (type(nal) === 8) return prefix(nal, 0, 1)[0] !== ppsId;
        return true;
    });
    rest.splice(at, 0, sps, pps.nal);
    return rest;
}

function unwrap(ticks, near) {
    return ticks + WRAP * Math.round((near - ticks) / WRAP);
}

function pesTime(pes, state) {
    if (pes.hasPts === false || !Number.isFinite(pes.pts) || !Number.isFinite(pes.dts)) {
        throw unsupported('Missing H.264 PES timestamp');
    }
    const raw = Math.round(pes.dts * TICKS);
    const dts = state.dts === null ? raw : unwrap(raw, state.dts);
    const pts = unwrap(Math.round(pes.pts * TICKS), dts);
    if (state.pts === null) state.pts = pts;
    return { pts, dts };
}

const AU_HEADER = Buffer.alloc(9);
function accessUnits(video, state, frameTicks, forSocket = false) {
    const aus = [];
    for (const pes of video) {
        const units = splitPictures(pes.nals);
        const pictures = units.filter(unit => unit.slice);
        const time = pictures.length ? pesTime(pes, state) : null;
        // PES timestamps describe the first AU. Only infer the rest for unreordered CFR pictures.
        if (pictures.length > 1 && (time.pts !== time.dts || pictures.some(unit => unit.slice.b))) {
            throw unsupported('Packed H.264 PES has ambiguous reordered timestamps');
        }
        let i = 0;
        for (const unit of units) {
            let nals = unit.nals;
            rememberSets(nals, state);
            if (!unit.slice) continue;
            const offset = i++ * frameTicks;
            const { key, pps: id } = unit.slice;
            if (state.needIdr && !key) continue;
            if (key) {
                const pps = state.pps.get(id);
                const sps = pps && state.sps.get(pps.spsId);
                if (!sps) {
                    if (state.needIdr) continue;
                    throw unsupported('H.264 IDR is missing its SPS or PPS');
                }
                nals = withParameterSets(nals, sps, pps, id);
                state.needIdr = false;
            }
            const pts = Math.round(state.startMs + (time.pts + offset - state.pts) / 90);
            if (pts < 0 || pts >= U32) throw unsupported('H.264 PTS is outside the MGYI time range');
            const bytes = forSocket ? [AU_HEADER] : [];
            for (const nal of nals) bytes.push(START, nal);
            const packet = Buffer.concat(bytes);
            aus.push(forSocket ? { pts, key, packet, data: packet.slice(AU_HEADER.length) } : { pts, key, data: packet });
        }
        if (time) state.dts = time.dts + (pictures.length - 1) * frameTicks;
    }
    return aus;
}

function writeAll(fd, data, pos) {
    let off = 0;
    while (off < data.length) {
        const n = fs.writeSync(fd, data, off, data.length - off, pos + off);
        if (!n) throw new Error('Short write to MGYI input');
        off += n;
    }
}

function timeline(startMs) {
    if (!Number.isFinite(startMs) || startMs < 0 || startMs >= U32) throw new RangeError('Invalid MGYI start time');
    return { startMs, pts: null, dts: null, needIdr: true, sps: new Map(), pps: new Map() };
}

/**
 * One writer per input window in an existing directory. append() takes demuxTsAll().video
 * in segment/decode order. startMs maps the first input picture to the media clock,
 * including any pre-roll dropped before the first IDR. Supply it with discontinuity.
 * The supplied rate also sets the cadence of packed PES with no frame reordering.
 * close() leaves a stalled input; finish() publishes EOF by renaming the video.
 */
class MgyiWriter {
    constructor(dir, { width, height, fpsNum, fpsDen = 1, startMs = 0 }, checkpoint) {
        if (![width, height, fpsNum, fpsDen].every(n => Number.isInteger(n) && n > 0 && n <= 0xffff)) {
            throw new RangeError('Invalid MGYI size or frame rate');
        }
        this.state = timeline(startMs);
        this.frameTicks = TICKS * fpsDen / fpsNum;
        this.count = 0; this.pos = 0;
        this.part = path.join(dir, 'video.h264.part');
        this.final = path.join(dir, 'video.h264');
        const index = path.join(dir, 'index.bin');
        if (checkpoint) {
            if (fs.existsSync(this.final)) fs.renameSync(this.final, this.part);
            this.indexFd = fs.openSync(index, 'r+');
            this.videoFd = null;
            try {
                this.videoFd = fs.openSync(this.part, 'r+');
                this.count = checkpoint.count;
                this.pos = checkpoint.pos;
                const indexSize = HEADER + this.count * RECORD;
                if (fs.fstatSync(this.indexFd).size < indexSize || fs.fstatSync(this.videoFd).size < this.pos) {
                    throw new Error('Incomplete MGYI checkpoint');
                }
                fs.ftruncateSync(this.indexFd, indexSize);
                fs.ftruncateSync(this.videoFd, this.pos);
                const published = Buffer.alloc(4);
                published.writeUInt32LE(this.count, 0);
                writeAll(this.indexFd, published, COUNT);
                this.state.needIdr = !this.count;
            } catch (error) {
                this.close();
                throw error;
            }
            return;
        }
        if (fs.existsSync(this.final)) throw new Error('MGYI window already completed');
        const header = Buffer.alloc(HEADER);
        header.write('MGYI');
        [1, width, height, fpsNum, fpsDen].forEach((value, i) => header.writeUInt16LE(value, 4 + 2 * i));
        this.videoFd = null;
        this.indexFd = fs.openSync(index, 'wx', 0o600);
        try {
            this.videoFd = fs.openSync(this.part, 'wx', 0o600);
            writeAll(this.indexFd, header, 0);
        } catch (error) {
            const madePart = this.videoFd !== null;
            this.close();
            fs.unlinkSync(index);
            if (madePart) fs.unlinkSync(this.part);
            throw error;
        }
    }

    append(video, { discontinuity, startMs } = {}) {
        if (this.indexFd === null) throw new Error('MGYI writer is closed');
        const state = discontinuity ? timeline(startMs) : Object.assign({}, this.state,
            { sps: new Map(this.state.sps), pps: new Map(this.state.pps) });
        const aus = accessUnits(video, state, this.frameTicks);
        this._writeUnits(aus);
        this.state = state;
        return aus.length;
    }

    // The local daemon receives Annex-B AUs with the timestamps already mapped.
    appendAu(au) {
        if (this.indexFd === null) throw new Error('MGYI writer is closed');
        if (this.state.needIdr && !au.key) throw unsupported('MGYI window must start at an IDR');
        this._writeUnits([au]);
        this.state.needIdr = false;
    }

    // The HDD downloader commits a whole segment at a time.
    appendUnits(aus) {
        if (this.indexFd === null) throw new Error('MGYI writer is closed');
        if (!aus.length || (this.state.needIdr && !aus[0].key)) throw unsupported('MGYI input must start at an IDR');
        this._writeUnits(aus);
        this.state.needIdr = false;
    }

    sync() {
        fs.fsyncSync(this.videoFd);
        fs.fsyncSync(this.indexFd);
    }

    _writeUnits(aus) {
        if (!aus.length) return;
        const count = this.count + aus.length;
        if (count >= U32) throw new RangeError('Too many MGYI records');
        const records = Buffer.alloc(aus.length * RECORD);
        let pos = this.pos;
        for (let i = 0; i < aus.length; i++) {
            const { pts, key, data } = aus[i], offset = i * RECORD;
            records.writeUInt32LE(pts, offset);
            records.writeUInt32LE(pos % U32, offset + 4);
            records.writeUInt32LE(Math.floor(pos / U32), offset + 8);
            records.writeUInt32LE(data.length, offset + 12);
            records[offset + 16] = Number(key);
            pos += data.length;
        }
        if (!Number.isSafeInteger(pos)) throw new RangeError('MGYI video offset exceeds integer precision');
        try {
            let at = this.pos;
            for (const au of aus) {
                writeAll(this.videoFd, au.data, at);
                at += au.data.length;
            }
            // Readers use count as the publication boundary on the same inode.
            writeAll(this.indexFd, records, HEADER + this.count * RECORD);
            const published = Buffer.alloc(4);
            published.writeUInt32LE(count, 0);
            writeAll(this.indexFd, published, COUNT);
        } catch (error) {
            this.close();
            throw error;
        }
        this.pos = pos; this.count = count;
    }

    close() {
        const video = this.videoFd, index = this.indexFd;
        this.videoFd = this.indexFd = null;
        try { if (video !== null) fs.closeSync(video); }
        finally { if (index !== null) fs.closeSync(index); }
    }

    finish() {
        if (this.indexFd === null) throw new Error('MGYI writer is closed');
        if (!this.count || this.state.needIdr) throw unsupported('MGYI input has no decodable IDR');
        this.close();
        fs.renameSync(this.part, this.final);
    }
}

module.exports = { MgyiWriter, accessUnits, timeline, HEADER, RECORD };
