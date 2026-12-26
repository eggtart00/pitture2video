/**
 * 蛋挞抽卡工坊 — 逐帧视频导出器（PC + 移动端全兼容）
 * 策略顺序：
 * 1. WebCodecs VideoEncoder + MiniMp4Muxer（精确逐帧 H.264 MP4，PC Chrome/Edge 首选）
 * 2. MediaRecorder 原生 MP4（iOS Safari / 新版移动端浏览器支持直接录制 MP4）
 * 3. MediaRecorder WebM（自动回退兼容）
 */
(function (global) {
  'use strict';

  function isMobileDevice() {
    return /Android|iPhone|iPad|iPod|Mobile|MicroMessenger/i.test(navigator.userAgent || '');
  }

  async function findSupportedH264Config(width, height, fps) {
    if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
      return null;
    }
    const codecs = [
      'avc1.42E01F', // Baseline Level 3.1（移动端兼容性最好）
      'avc1.42001f',
      'avc1.420028', // Baseline Level 4.0
      'avc1.4d002a', // Main Level 4.2
      'avc1.640028', // High Level 4.0
      'avc1.42002a',
      'avc1.4d0033', // Main Level 5.1
      'avc1.640033', // High Level 5.1
    ];
    const bitrate = width >= 1080 ? 7_000_000 : 4_000_000;
    const strategies = [
      { avc: { format: 'avc' }, latencyMode: 'quality' },
      { avc: { format: 'avc' }, hardwareAcceleration: 'prefer-software' },
      { avc: { format: 'avc' } },
      { avc: { format: 'annexb' } },
    ];

    for (const extra of strategies) {
      for (const codec of codecs) {
        const config = {
          codec,
          width,
          height,
          bitrate,
          framerate: fps,
          ...extra,
        };
        try {
          const res = await VideoEncoder.isConfigSupported(config);
          if (res && res.supported) {
            return res.config || config;
          }
        } catch (_) {
          // 尝试下一组参数
        }
      }
    }
    return null;
  }

  function findMediaRecorderMime(preferMp4) {
    if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
      return '';
    }
    const mp4Candidates = [
      'video/mp4;codecs=avc1.42E01E',
      'video/mp4;codecs=avc1.42E01F',
      'video/mp4;codecs=avc1',
      'video/mp4;codecs=h264',
      'video/mp4',
    ];
    const webmCandidates = [
      'video/webm;codecs=vp8',
      'video/webm;codecs=vp9',
      'video/webm',
    ];
    const list = preferMp4 ? mp4Candidates : [...mp4Candidates, ...webmCandidates];
    for (const c of list) {
      try {
        if (MediaRecorder.isTypeSupported(c)) return c;
      } catch (_) {}
    }
    return '';
  }

  function buildFrameSequence(images, totalFrames, randomOrder) {
    if (!images.length) return [];
    const sequence = [];
    let pool = images.map((_, i) => i);

    const shuffle = (arr) => {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    if (randomOrder) pool = shuffle(pool);
    let cursor = 0;

    for (let f = 0; f < totalFrames; f++) {
      sequence.push(pool[cursor]);
      cursor++;
      if (cursor >= pool.length) {
        cursor = 0;
        if (randomOrder) {
          const prevLast = pool[pool.length - 1];
          pool = shuffle(pool);
          if (pool.length > 1 && pool[0] === prevLast) {
            [pool[0], pool[1]] = [pool[1], pool[0]];
          }
        }
      }
    }
    return sequence;
  }

  async function exportWebCodecsMp4({ width, height, fps, durationSec, state, images, bgImageEl, onProgress, isCancelled }) {
    const config = await findSupportedH264Config(width, height, fps);
    if (!config) {
      throw new Error('NO_WEBCODECS_H264');
    }

    const totalFrames = Math.max(1, Math.round(fps * durationSec));
    const frameSequence = buildFrameSequence(images, totalFrames, state.randomOrder);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { alpha: false });

    const muxer = new global.MiniMp4Muxer({ width, height, fps });
    let encodeError = null;

    const encoder = new VideoEncoder({
      output: (chunk, meta) => {
        try {
          muxer.addChunk(chunk, meta);
        } catch (err) {
          encodeError = err;
        }
      },
      error: (err) => {
        encodeError = err;
      },
    });

    encoder.configure(config);

    const frameDurationUs = Math.round(1_000_000 / fps);
    const keyFrameInterval = Math.max(1, Math.min(30, Math.round(fps / 2)));

    for (let i = 0; i < totalFrames; i++) {
      if (isCancelled()) {
        encoder.close();
        throw new Error('EXPORT_CANCELLED');
      }
      if (encodeError) {
        encoder.close();
        throw encodeError;
      }

      const imgObj = images[frameSequence[i]];
      global.CardRenderer.renderFrame(ctx, width, height, state, imgObj ? imgObj.img : null, bgImageEl);

      const videoFrame = new VideoFrame(canvas, {
        timestamp: i * frameDurationUs,
        duration: frameDurationUs,
      });

      while (encoder.encodeQueueSize > 6) {
        await new Promise((r) => setTimeout(r, 4));
      }

      encoder.encode(videoFrame, { keyFrame: i % keyFrameInterval === 0 });
      videoFrame.close();

      if (onProgress) onProgress(i + 1, totalFrames);
      if (i % 3 === 0) {
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    await encoder.flush();
    encoder.close();

    if (encodeError) throw encodeError;
    const blob = muxer.finalize();
    if (!blob || blob.size < 1024) {
      throw new Error('MP4_EMPTY');
    }
    return { blob, ext: 'mp4', mime: 'video/mp4', engine: 'WebCodecs MP4' };
  }

  async function exportMediaRecorder({ width, height, fps, durationSec, state, images, bgImageEl, preferMp4, onProgress, isCancelled }) {
    if (typeof HTMLCanvasElement === 'undefined' || typeof HTMLCanvasElement.prototype.captureStream !== 'function') {
      throw new Error('当前浏览器不支持视频录制，请使用 Safari 或 Chrome 浏览器打开');
    }

    const totalFrames = Math.max(1, Math.round(fps * durationSec));
    const frameSequence = buildFrameSequence(images, totalFrames, state.randomOrder);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { alpha: false });

    // 先画一帧，确保流有首帧内容（移动端 Safari 关键）
    const firstImg = images[frameSequence[0]];
    global.CardRenderer.renderFrame(ctx, width, height, state, firstImg ? firstImg.img : null, bgImageEl);

    const mimeType = findMediaRecorderMime(preferMp4);
    if (!mimeType) {
      throw new Error('当前浏览器不支持录制该视频格式，请尝试切换输出格式为「自动」');
    }

    const stream = canvas.captureStream(fps);
    const videoTrack = stream.getVideoTracks ? stream.getVideoTracks()[0] : null;
    const useManualFrame = videoTrack && typeof videoTrack.requestFrame === 'function';

    let recorder;
    try {
      recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: width >= 1080 ? 6_000_000 : 3_500_000,
      });
    } catch (_) {
      recorder = new MediaRecorder(stream, { mimeType });
    }

    const chunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const donePromise = new Promise((resolve, reject) => {
      recorder.onstop = () => {
        const finalType = mimeType.includes('mp4') ? 'video/mp4' : (mimeType.split(';')[0] || 'video/webm');
        resolve(new Blob(chunks, { type: finalType }));
      };
      recorder.onerror = (e) => reject(e.error || new Error('录制失败'));
    });

    recorder.start(250);

    const intervalMs = 1000 / fps;
    const startTime = performance.now();

    for (let i = 0; i < totalFrames; i++) {
      if (isCancelled()) {
        try { recorder.stop(); } catch (_) {}
        throw new Error('EXPORT_CANCELLED');
      }
      const imgObj = images[frameSequence[i]];
      global.CardRenderer.renderFrame(ctx, width, height, state, imgObj ? imgObj.img : null, bgImageEl);
      if (useManualFrame) {
        try { videoTrack.requestFrame(); } catch (_) {}
      }
      if (onProgress) onProgress(i + 1, totalFrames);

      const targetTime = startTime + (i + 1) * intervalMs;
      const wait = targetTime - performance.now();
      if (wait > 0) {
        await new Promise((r) => setTimeout(r, wait));
      } else if (i % 4 === 0) {
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    await new Promise((r) => setTimeout(r, 120));
    try { recorder.stop(); } catch (_) {}
    const blob = await donePromise;
    if (!blob || blob.size < 512) {
      throw new Error('导出的视频为空，请尝试使用系统自带 Safari 或 Chrome 浏览器重试');
    }
    const isMp4 = mimeType.includes('mp4');
    return {
      blob,
      ext: isMp4 ? 'mp4' : 'webm',
      mime: isMp4 ? 'video/mp4' : 'video/webm',
      engine: isMp4 ? 'MediaRecorder MP4' : 'MediaRecorder WebM',
    };
  }

  async function exportVideo(options) {
    const mode = options.format || 'mp4';

    if (mode === 'webm') {
      return exportMediaRecorder({ ...options, preferMp4: false });
    }

    // 手机端如果 1080P 失败，自动降级到 720P 提高兼容性
    const attempts = isMobileDevice() && options.width > 720
      ? [
          { w: options.width, h: options.height },
          { w: 720, h: Math.round((720 * options.height) / options.width / 2) * 2 },
        ]
      : [{ w: options.width, h: options.height }];

    let lastErr = null;

    // 1. 先尝试 WebCodecs MP4
    for (const dim of attempts) {
      try {
        return await exportWebCodecsMp4({ ...options, width: dim.w, height: dim.h });
      } catch (err) {
        if (err && err.message === 'EXPORT_CANCELLED') throw err;
        lastErr = err;
      }
    }

    // 2. 回退到 MediaRecorder 原生 MP4（iOS Safari 等）
    for (const dim of attempts) {
      try {
        return await exportMediaRecorder({ ...options, width: dim.w, height: dim.h, preferMp4: true });
      } catch (err) {
        if (err && err.message === 'EXPORT_CANCELLED') throw err;
        lastErr = err;
      }
    }

    // 3. 若允许自动回退，再尝试 WebM
    if (mode === 'auto') {
      return exportMediaRecorder({ ...options, preferMp4: false });
    }

    // mp4 模式下最后也尝试一下 WebM 兜底并告知用户
    try {
      const res = await exportMediaRecorder({ ...options, preferMp4: false });
      return res;
    } catch (err) {
      if (err && err.message === 'EXPORT_CANCELLED') throw err;
      throw lastErr || err;
    }
  }

  global.VideoExporter = {
    exportVideo,
    findSupportedH264Config,
    findMediaRecorderMime,
    isMobileDevice,
  };
})(window);
