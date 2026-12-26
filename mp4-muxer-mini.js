/**
 * 极简纯 JS MP4 (ISO BMFF) 封装器
 * 用于将浏览器 WebCodecs VideoEncoder 输出的 H.264 (avc1) 帧无损封装为通用 MP4 文件。
 */
(function (global) {
  'use strict';

  function u32(v) {
    return new Uint8Array([(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]);
  }

  function u16(v) {
    return new Uint8Array([(v >>> 8) & 255, v & 255]);
  }

  function ascii(str) {
    const out = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) out[i] = str.charCodeAt(i) & 127;
    return out;
  }

  function concat(arrays) {
    let total = 0;
    for (const a of arrays) total += a.byteLength;
    const out = new Uint8Array(total);
    let offset = 0;
    for (const a of arrays) {
      out.set(a, offset);
      offset += a.byteLength;
    }
    return out;
  }

  function box(type, ...payloads) {
    const body = concat(payloads);
    return concat([u32(body.byteLength + 8), ascii(type), body]);
  }

  function fullBox(type, version, flags, ...payloads) {
    const vf = new Uint8Array([
      version & 255,
      (flags >>> 16) & 255,
      (flags >>> 8) & 255,
      flags & 255,
    ]);
    return box(type, vf, ...payloads);
  }

  /**
   * 检测是否为 Annex-B 格式并转换为 4 字节大端长度前缀的 AVCC 格式
   */
  function ensureAvccSample(data) {
    if (
      data.byteLength >= 4 &&
      data[0] === 0 &&
      data[1] === 0 &&
      ((data[2] === 0 && data[3] === 1) || data[2] === 1)
    ) {
      const nalus = [];
      let i = 0;
      const len = data.byteLength;
      const findStartCode = (pos) => {
        for (let p = pos; p < len - 3; p++) {
          if (data[p] === 0 && data[p + 1] === 0) {
            if (data[p + 2] === 1) return { index: p, size: 3 };
            if (p + 3 < len && data[p + 2] === 0 && data[p + 3] === 1) return { index: p, size: 4 };
          }
        }
        return null;
      };
      let start = findStartCode(i);
      while (start) {
        const nalStart = start.index + start.size;
        const next = findStartCode(nalStart);
        const nalEnd = next ? next.index : len;
        if (nalEnd > nalStart) {
          nalus.push(data.subarray(nalStart, nalEnd));
        }
        start = next;
      }
      const chunks = [];
      for (const nalu of nalus) {
        chunks.push(u32(nalu.byteLength));
        chunks.push(nalu);
      }
      return concat(chunks);
    }
    return data;
  }

  /**
   * 当 encoder metadata 未提供 avcC description 时，从关键帧 NALU 中构建一个
   */
  function buildAvcCFromAnnexB(data) {
    const nalus = [];
    const len = data.byteLength;
    const findStart = (pos) => {
      for (let p = pos; p < len - 3; p++) {
        if (data[p] === 0 && data[p + 1] === 0) {
          if (data[p + 2] === 1) return { index: p, size: 3 };
          if (p + 3 < len && data[p + 2] === 0 && data[p + 3] === 1) return { index: p, size: 4 };
        }
      }
      return null;
    };
    let s = findStart(0);
    while (s) {
      const start = s.index + s.size;
      const next = findStart(start);
      const end = next ? next.index : len;
      if (end > start) nalus.push(data.subarray(start, end));
      s = next;
    }
    const sps = nalus.find((n) => (n[0] & 0x1f) === 7);
    const pps = nalus.find((n) => (n[0] & 0x1f) === 8);
    if (!sps || !pps) return null;
    return concat([
      new Uint8Array([1, sps[1], sps[2], sps[3], 0xff, 0xe1]),
      u16(sps.byteLength),
      sps,
      new Uint8Array([1]),
      u16(pps.byteLength),
      pps,
    ]);
  }

  class MiniMp4Muxer {
    constructor({ width, height, fps }) {
      this.width = width;
      this.height = height;
      this.fps = fps;
      this.timescale = 90000;
      this.sampleDuration = Math.round(this.timescale / this.fps);
      this.samples = [];
      this.avcC = null;
    }

    addChunk(chunk, meta) {
      if (meta && meta.decoderConfig && meta.decoderConfig.description && !this.avcC) {
        const desc = meta.decoderConfig.description;
        if (desc instanceof Uint8Array) {
          this.avcC = new Uint8Array(desc);
        } else if (ArrayBuffer.isView(desc)) {
          this.avcC = new Uint8Array(desc.buffer.slice(desc.byteOffset, desc.byteOffset + desc.byteLength));
        } else {
          this.avcC = new Uint8Array(desc.slice(0));
        }
        this.hasAvccDescription = true;
      }

      const raw = new Uint8Array(chunk.byteLength);
      chunk.copyTo(raw);

      if (!this.avcC && chunk.type === 'key') {
        const built = buildAvcCFromAnnexB(raw);
        if (built) this.avcC = built;
      }

      const sampleData = this.hasAvccDescription ? raw : ensureAvccSample(raw);
      this.samples.push({
        data: sampleData,
        isKey: chunk.type === 'key',
      });
    }

    finalize() {
      if (!this.samples.length) {
        throw new Error('没有可封装的视频帧');
      }
      if (!this.avcC) {
        throw new Error('缺少 H.264 解码器配置信息 (avcC)');
      }

      const sampleCount = this.samples.length;
      const totalDuration = sampleCount * this.sampleDuration;

      // 1. ftyp
      const ftyp = box(
        'ftyp',
        ascii('isom'),
        u32(0x200),
        ascii('isom'),
        ascii('iso2'),
        ascii('avc1'),
        ascii('mp41')
      );

      // 2. mdat 大小与内容
      let mdatPayloadSize = 0;
      for (const s of this.samples) mdatPayloadSize += s.data.byteLength;
      const mdatOffset = ftyp.byteLength;
      const firstSampleOffset = mdatOffset + 8;

      const mdatHeader = concat([u32(mdatPayloadSize + 8), ascii('mdat')]);
      const sampleBuffers = this.samples.map((s) => s.data);

      // 3. stbl 子盒
      const avc1 = box(
        'avc1',
        new Uint8Array(6), // reserved
        u16(1),            // data_reference_index
        new Uint8Array(16),
        u16(this.width),
        u16(this.height),
        u32(0x00480000),   // horizresolution 72 dpi
        u32(0x00480000),   // vertresolution 72 dpi
        u32(0),
        u16(1),            // frame_count
        new Uint8Array(32),// compressorname
        u16(0x0018),       // depth
        new Uint8Array([0xff, 0xff]), // pre_defined = -1
        box('avcC', this.avcC)
      );

      const stsd = fullBox('stsd', 0, 0, u32(1), avc1);

      const stts = fullBox(
        'stts',
        0,
        0,
        u32(1),
        u32(sampleCount),
        u32(this.sampleDuration)
      );

      const keyIndices = [];
      for (let i = 0; i < sampleCount; i++) {
        if (this.samples[i].isKey) keyIndices.push(i + 1);
      }
      if (!keyIndices.length) keyIndices.push(1);

      const stssParts = [u32(keyIndices.length)];
      for (const idx of keyIndices) stssParts.push(u32(idx));
      const stss = fullBox('stss', 0, 0, ...stssParts);

      // 每帧独立一个 chunk，简化 stco/stsc
      const stsc = fullBox(
        'stsc',
        0,
        0,
        u32(1),
        u32(1), // first_chunk
        u32(1), // samples_per_chunk
        u32(1)  // sample_description_index
      );

      const stszParts = [u32(0), u32(sampleCount)];
      const stcoParts = [u32(sampleCount)];
      let curOffset = firstSampleOffset;
      for (const s of this.samples) {
        stszParts.push(u32(s.data.byteLength));
        stcoParts.push(u32(curOffset));
        curOffset += s.data.byteLength;
      }
      const stsz = fullBox('stsz', 0, 0, ...stszParts);
      const stco = fullBox('stco', 0, 0, ...stcoParts);

      const stbl = box('stbl', stsd, stts, stss, stsc, stsz, stco);

      const dref = fullBox('dref', 0, 0, u32(1), fullBox('url ', 0, 1));
      const dinf = box('dinf', dref);
      const vmhd = fullBox('vmhd', 0, 1, new Uint8Array(8));
      const minf = box('minf', vmhd, dinf, stbl);

      const mdhd = fullBox(
        'mdhd',
        0,
        0,
        u32(0),
        u32(0),
        u32(this.timescale),
        u32(totalDuration),
        u16(0x55c4), // und
        u16(0)
      );

      const hdlr = fullBox(
        'hdlr',
        0,
        0,
        u32(0),
        ascii('vide'),
        new Uint8Array(12),
        concat([ascii('VideoHandler'), new Uint8Array([0])])
      );

      const mdia = box('mdia', mdhd, hdlr, minf);

      const identityMatrix = concat([
        u32(0x00010000), u32(0), u32(0),
        u32(0), u32(0x00010000), u32(0),
        u32(0), u32(0), u32(0x40000000),
      ]);

      const tkhd = fullBox(
        'tkhd',
        0,
        3, // enabled + in movie
        u32(0),
        u32(0),
        u32(1), // track_id
        u32(0),
        u32(totalDuration),
        new Uint8Array(8),
        u16(0),
        u16(0),
        u16(0),
        u16(0),
        identityMatrix,
        u32(this.width << 16),
        u32(this.height << 16)
      );

      const trak = box('trak', tkhd, mdia);

      const mvhd = fullBox(
        'mvhd',
        0,
        0,
        u32(0),
        u32(0),
        u32(this.timescale),
        u32(totalDuration),
        u32(0x00010000), // rate 1.0
        u16(0x0100),     // volume 1.0
        new Uint8Array(10),
        identityMatrix,
        new Uint8Array(24),
        u32(2) // next_track_id
      );

      const moov = box('moov', mvhd, trak);

      return new Blob([ftyp, mdatHeader, ...sampleBuffers, moov], { type: 'video/mp4' });
    }
  }

  global.MiniMp4Muxer = MiniMp4Muxer;
})(window);
