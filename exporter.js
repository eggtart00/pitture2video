/**
 * 瞬闪抽卡工坊 — 逐帧视频导出器
 * 优先使用 WebCodecs VideoEncoder + MiniMp4Muxer 精确输出 30fps H.264 MP4（零掉帧）。
 * 在不支持 WebCodecs H.264 的浏览器中自动回退到 MediaRecorder WebM。
 */
(function (global) {
  'use strict';

  async function findSupportedH264Config(width, height, fps) {
    if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
      return null;
    }
    const codecs = [
      'avc1.640033', // High Profile Level 5.1 (1080p 60fps)
      'avc1.4d0033', // Main Profile Level 5.1
      'avc1.4d002a', // Main Profile Level 4.2 (1080p 30fps)
      'avc1.640028', // High Profile Level 4.0
      'avc1.42002a', // Baseline Level 4.2
      'avc1.420028', // Baseline Level 4.0
      'avc1.42E01F', // Baseline Level 3.1 (720p)
      'avc1.42001f',
    ];
    const bitrate = width >= 1080 ? 8_000_000 : 5_000_000;
    const strategies = [
      { avc: { format: 'avc' }, latencyMode: 'quality' },
      { avc: { format: 'avc' }, hardwareAcceleration: 'prefer-software' },
      { avc: { format: 'annexb' }, hardwareAcceleration: 'prefer-software' },
      { avc: { format: 'avc' } },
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
          // 尝试下一个配置
        }
      }
    }
    return null;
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

  async function exportMp4({ width, height, fps, durationSec, state, images, bgImageEl, onProgress, isCancelled }) {
    const config = await findSupportedH264Config(width, height, fps);
    if (!config) {
      throw new Error('当前浏览器不支持 H.264 MP4 硬/软编码');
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
    // 每隔约 0.5 秒或至少 15 帧插一个关键帧，方便暂停拖动定位清晰不糊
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

      // 防止编码队列积压过多内存
      while (encoder.encodeQueueSize > 8) {
        await new Promise((r) => setTimeout(r, 4));
      }

      encoder.encode(videoFrame, { keyFrame: i % keyFrameInterval === 0 });
      videoFrame.close();

      if (onProgress) onProgress(i + 1, totalFrames);
      // 定期让出主线程保证进度条流畅刷新
      if (i % 3 === 0) {
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    await encoder.flush();
    encoder.close();

    if (encodeError) throw encodeError;
    const blob = muxer.finalize();
    return { blob, ext: 'mp4', mime: 'video/mp4' };
  }

  async function exportWebm({ width, height, fps, durationSec, state, images, bgImageEl, onProgress, isCancelled }) {
    const totalFrames = Math.max(1, Math.round(fps * durationSec));
    const frameSequence = buildFrameSequence(images, totalFrames, state.randomOrder);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { alpha: false });

    const candidates = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];
    let mimeType = '';
    for (const c of candidates) {
      if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c)) {
        mimeType = c;
        break;
      }
    }
    if (!mimeType) {
      throw new Error('当前浏览器不支持 MediaRecorder 视频录制');
    }

    const stream = canvas.captureStream(0);
    const videoTrack = stream.getVideoTracks()[0];
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: width >= 1080 ? 8_000_000 : 5_000_000,
    });

    const chunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const donePromise = new Promise((resolve, reject) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
      recorder.onerror = (e) => reject(e.error || new Error('录制失败'));
    });

    recorder.start();

    const intervalMs = 1000 / fps;
    const startTime = performance.now();

    for (let i = 0; i < totalFrames; i++) {
      if (isCancelled()) {
        recorder.stop();
        throw new Error('EXPORT_CANCELLED');
      }
      const imgObj = images[frameSequence[i]];
      global.CardRenderer.renderFrame(ctx, width, height, state, imgObj ? imgObj.img : null, bgImageEl);
      if (videoTrack && typeof videoTrack.requestFrame === 'function') {
        videoTrack.requestFrame();
      }
      if (onProgress) onProgress(i + 1, totalFrames);

      const targetTime = startTime + (i + 1) * intervalMs;
      const wait = targetTime - performance.now();
      if (wait > 0) {
        await new Promise((r) => setTimeout(r, wait));
      }
    }

    recorder.stop();
    const blob = await donePromise;
    return { blob, ext: 'webm', mime: mimeType };
  }

  async function exportVideo(options) {
    const mode = options.format || 'auto';
    if (mode === 'webm') {
      return exportWebm(options);
    }
    if (mode === 'mp4') {
      return exportMp4(options);
    }
    // auto: 优先 MP4，失败则自动回退到 WebM
    try {
      return await exportMp4(options);
    } catch (err) {
      if (err && err.message === 'EXPORT_CANCELLED') throw err;
      return await exportWebm(options);
    }
  }

  global.VideoExporter = {
    exportVideo,
    findSupportedH264Config,
  };
})(window);
