/**
 * 瞬闪抽卡工坊 — 主应用交互控制器
 */
(function () {
  'use strict';

  const SOLID_PRESETS = [
    '#1a1826', '#0f172a', '#2d1b36', '#ffffff', '#fff8f0', '#ffe4e9',
    '#e0f2fe', '#dcfce7', '#fef3c7', '#ff4d79', '#6c5ce7', '#00b894',
  ];

  const GRADIENT_PRESETS = [
    { name: '樱花暮色', start: '#ff9a9e', end: '#845ec2', angle: 135 },
    { name: '霓虹糖果', start: '#ff6b8b', end: '#ffb86c', angle: 145 },
    { name: '极光蓝紫', start: '#4facfe', end: '#8e2de2', angle: 135 },
    { name: '薄荷青空', start: '#43e97b', end: '#38f9d7', angle: 120 },
    { name: '日落橘粉', start: '#fa709a', end: '#fee140', angle: 150 },
    { name: '星河暗夜', start: '#2b1055', end: '#7597de', angle: 160 },
    { name: '奶油桃子', start: '#ffecd2', end: '#fcb69f', angle: 135 },
    { name: '复古墨绿', start: '#134e5e', end: '#71b280', angle: 140 },
  ];

  const FRAME_PRESETS = {
    white:   { frameBorderWidth: 14, frameBorderColor: '#ffffff', frameBgColor: '#1f1f2b', frameRadius: 28, frameShadow: true },
    minimal: { frameBorderWidth: 0,  frameBorderColor: '#ffffff', frameBgColor: '#1f1f2b', frameRadius: 24, frameShadow: true },
    dark:    { frameBorderWidth: 14, frameBorderColor: '#171721', frameBgColor: '#0e0e14', frameRadius: 24, frameShadow: true },
    gold:    { frameBorderWidth: 12, frameBorderColor: '#f3c969', frameBgColor: '#1d1624', frameRadius: 26, frameShadow: true },
    neon:    { frameBorderWidth: 10, frameBorderColor: '#ff4d94', frameBgColor: '#14111f', frameRadius: 28, frameShadow: true },
  };

  const RATIO_LAYOUT = {
    '1:1':  { frameWidthPct: 66, frameHeightPct: 58, frameY: 51, titleY: 12, footerY: 90 },
    '3:4':  { frameWidthPct: 76, frameHeightPct: 56, frameY: 51, titleY: 13, footerY: 89 },
    '9:16': { frameWidthPct: 82, frameHeightPct: 52, frameY: 50, titleY: 14, footerY: 87 },
  };

  const THEME_SKINS = [
    {
      id: 'peach',
      name: '奶油蜜桃',
      swatches: ['#fcf2ee', '#f6d5d0', '#eb6e82', '#fff8f5'],
      apply: {
        bgMode: 'pattern',
        bgPatternType: 'dots',
        bgPatternBase: '#fcf2ee',
        bgPatternFg: '#f2bcc3',
        bgPatternOpacity: 40,
        titleColor: '#ffffff',
        titleBox: true,
        titleBoxColor: '#eb6e82',
        titleBoxOpacity: 95,
        titleBoxRadius: 28,
        titleShadow: false,
        footerColor: '#6e4b52',
        footerBox: true,
        footerBoxColor: '#f5dfe0',
        footerBoxOpacity: 85,
        frameBorderWidth: 14,
        frameBorderColor: '#ffffff',
        frameBgColor: '#ffffff',
        framePreset: 'white',
        frameShadow: true,
      },
    },
    {
      id: 'mint',
      name: '薄荷汽水',
      swatches: ['#edf9f5', '#bcead5', '#3aa892', '#ffffff'],
      apply: {
        bgMode: 'pattern',
        bgPatternType: 'grid',
        bgPatternBase: '#edf9f5',
        bgPatternFg: '#9edac7',
        bgPatternOpacity: 42,
        titleColor: '#ffffff',
        titleBox: true,
        titleBoxColor: '#3aa892',
        titleBoxOpacity: 95,
        titleBoxRadius: 28,
        titleShadow: false,
        footerColor: '#2c6158',
        footerBox: true,
        footerBoxColor: '#d3f2e8',
        footerBoxOpacity: 88,
        frameBorderWidth: 14,
        frameBorderColor: '#ffffff',
        frameBgColor: '#e9f7f2',
        framePreset: 'white',
        frameShadow: true,
      },
    },
    {
      id: 'vintage',
      name: '复古备忘录',
      swatches: ['#f6f2e4', '#e4dec6', '#8d7b60', '#fefcf5'],
      apply: {
        bgMode: 'pattern',
        bgPatternType: 'checker',
        bgPatternBase: '#f6f2e4',
        bgPatternFg: '#e6dfd0',
        bgPatternOpacity: 45,
        titleColor: '#4e4231',
        titleBox: true,
        titleBoxColor: '#efe7d2',
        titleBoxOpacity: 95,
        titleBoxRadius: 12,
        titleShadow: false,
        footerColor: '#6d5e48',
        footerBox: false,
        footerBoxColor: '#efe7d2',
        footerBoxOpacity: 75,
        frameBorderWidth: 12,
        frameBorderColor: '#fefcf5',
        frameBgColor: '#f1ead8',
        framePreset: 'white',
        frameShadow: true,
      },
    },
    {
      id: 'dopamine',
      name: '多巴胺糖果',
      swatches: ['#ff8fb1', '#ffd66b', '#67c6ff', '#a78bfa'],
      apply: {
        bgMode: 'gradient',
        bgGradStart: '#ff96b6',
        bgGradEnd: '#8b7dff',
        bgGradAngle: 145,
        titleColor: '#ffffff',
        titleBox: true,
        titleBoxColor: '#2b2042',
        titleBoxOpacity: 88,
        titleBoxRadius: 32,
        titleShadow: false,
        footerColor: '#ffffff',
        footerBox: true,
        footerBoxColor: '#2b2042',
        footerBoxOpacity: 50,
        frameBorderWidth: 14,
        frameBorderColor: '#fff7fa',
        frameBgColor: '#2b2042',
        framePreset: 'white',
        frameShadow: true,
      },
    },
    {
      id: 'neon',
      name: '暗夜霓虹',
      swatches: ['#1d1832', '#332559', '#ff5296', '#72e3ff'],
      apply: {
        bgMode: 'gradient',
        bgGradStart: '#1f1938',
        bgGradEnd: '#3b2460',
        bgGradAngle: 155,
        titleColor: '#ffffff',
        titleBox: true,
        titleBoxColor: '#ff4d94',
        titleBoxOpacity: 90,
        titleBoxRadius: 24,
        titleShadow: true,
        footerColor: '#e9defc',
        footerBox: true,
        footerBoxColor: '#141024',
        footerBoxOpacity: 60,
        frameBorderWidth: 10,
        frameBorderColor: '#ff5296',
        frameBgColor: '#141024',
        framePreset: 'neon',
        frameShadow: true,
      },
    },
    {
      id: 'minimal',
      name: '极简白卡',
      swatches: ['#f8f8f9', '#e8e8ec', '#32323a', '#ffffff'],
      apply: {
        bgMode: 'solid',
        bgSolidColor: '#f7f7f9',
        titleColor: '#26262c',
        titleBox: false,
        titleBoxColor: '#26262c',
        titleBoxOpacity: 90,
        titleBoxRadius: 16,
        titleShadow: false,
        footerColor: '#6f6f7a',
        footerBox: true,
        footerBoxColor: '#ebebf0',
        footerBoxOpacity: 90,
        frameBorderWidth: 10,
        frameBorderColor: '#ffffff',
        frameBgColor: '#ededf2',
        framePreset: 'white',
        frameShadow: true,
      },
    },
  ];

  const state = {
    // 比例与输出
    aspectRatio: '3:4',
    resolution: 1080,
    fps: 30,
    durationSec: 5,
    format: 'mp4',

    // 播放与图片
    imageFit: 'cover',
    randomOrder: false,
    imageInnerPadding: false,
    innerPaddingSize: 12,

    // 标题
    showTitle: true,
    titleText: '测测你今天的幸运签',
    titleFont: 'boldSans',
    titleColor: '#ffffff',
    titleSize: 66,
    titleLetterSpacing: 2,
    titleLineHeight: 1.25,
    titleWeight: '800',
    titleAlign: 'center',
    titleY: 13,
    titleStroke: false,
    titleStrokeColor: '#3d2430',
    titleStrokeWidth: 6,
    titleShadow: false,

    // 标题方框背景
    titleBox: true,
    titleBoxColor: '#eb6e82',
    titleBoxOpacity: 95,
    titleBoxPadX: 44,
    titleBoxPadY: 20,
    titleBoxRadius: 28,
    titleBoxBorderWidth: 0,
    titleBoxBorderColor: '#ffffff',

    // 底部语
    showFooter: true,
    footerText: '暂停或截图，看看你抽中了什么~',
    footerFont: 'sans',
    footerColor: '#6e4b52',
    footerSize: 34,
    footerY: 89,
    footerBox: true,
    footerBoxColor: '#f5dfe0',
    footerBoxOpacity: 85,

    // 背景
    bgMode: 'pattern',
    bgSolidColor: '#fff1ed',
    bgGradStart: '#ffecd2',
    bgGradEnd: '#fcb69f',
    bgGradAngle: 135,
    bgPatternType: 'dots',
    bgPatternBase: '#fcf2ee',
    bgPatternFg: '#f2bcc3',
    bgPatternScale: 1.0,
    bgPatternOpacity: 40,
    bgImageBlur: 0,
    bgImageOverlay: 18,
    bgVignette: false,
    bgDecorFrame: false,

    // 框框
    framePreset: 'white',
    frameRatio: 'free',
    frameWidthPct: 76,
    frameHeightPct: 56,
    frameY: 51,
    frameRadius: 28,
    frameBorderWidth: 14,
    frameBorderColor: '#ffffff',
    frameBgColor: '#ffffff',
    frameShadow: true,
  };

  const MAX_IMAGES = 100;
  let images = []; // { id, name, src, img }
  let bgImageEl = null;
  let currentIndex = 0;
  let isPlaying = true;
  let rafId = null;
  let lastSwitchTime = 0;
  let exportCancelled = false;
  let toastTimer = null;
  let lastExportUrl = null;
  let lastExportFile = null;

  const $ = (id) => document.getElementById(id);
  const canvas = $('previewCanvas');
  const ctx = canvas.getContext('2d');

  // === 工具函数 ===
  function showToast(msg, duration = 2200) {
    const el = $('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, duration);
  }

  function updateCanvasDimensions() {
    const { width, height } = window.CardRenderer.getDimensions(state.aspectRatio, state.resolution);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    $('dimCounter').textContent = `${width} × ${height}`;
    updateStatusText();
    renderCurrent();
  }

  function updateStatusText() {
    const count = images.length;
    $('statusPill').textContent = `${count} 张图片 · ${state.fps} 张/秒`;
    $('imageCountLabel').textContent = `已选 ${count} / ${MAX_IMAGES} 张`;
    const displayIdx = count > 0 ? (currentIndex % count) + 1 : 0;
    $('frameCounter').textContent = `第 ${displayIdx} / ${count} 张 · ${state.fps} fps`;
    const totalFrames = Math.round(state.fps * state.durationSec);
    $('valDuration').textContent = `${state.durationSec} 秒（共 ${totalFrames} 帧）`;
  }

  function renderCurrent() {
    const imgObj = images.length > 0 ? images[currentIndex % images.length] : null;
    window.CardRenderer.renderFrame(
      ctx,
      canvas.width,
      canvas.height,
      state,
      imgObj ? imgObj.img : null,
      bgImageEl
    );
  }

  function highlightActiveThumb() {
    const list = $('imageList');
    const items = list.querySelectorAll('.thumb-item');
    items.forEach((el, idx) => {
      el.classList.toggle('active', idx === currentIndex);
    });
  }

  function stepNext() {
    if (!images.length) return;
    if (state.randomOrder && images.length > 1) {
      let next = Math.floor(Math.random() * images.length);
      if (next === currentIndex) next = (next + 1) % images.length;
      currentIndex = next;
    } else {
      currentIndex = (currentIndex + 1) % images.length;
    }
    renderCurrent();
    updateStatusText();
    if (!isPlaying) highlightActiveThumb();
  }

  function stepPrev() {
    if (!images.length) return;
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    renderCurrent();
    updateStatusText();
    highlightActiveThumb();
  }

  function tick(now) {
    if (!isPlaying) return;
    const interval = 1000 / Math.max(1, state.fps);
    if (now - lastSwitchTime >= interval) {
      lastSwitchTime = now - ((now - lastSwitchTime) % interval);
      stepNext();
    }
    rafId = requestAnimationFrame(tick);
  }

  function setPlaying(nextPlaying) {
    isPlaying = nextPlaying;
    $('playPauseIcon').textContent = isPlaying ? '⏸' : '▶';
    $('playPauseText').textContent = isPlaying ? '暂停抽卡' : '继续轮播';
    $('pauseBadge').hidden = isPlaying || images.length === 0;
    if (isPlaying) {
      lastSwitchTime = performance.now();
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(rafId);
      highlightActiveThumb();
    }
  }

  function randomPick() {
    if (!images.length) {
      showToast('请先上传图片或加载示例卡');
      return;
    }
    setPlaying(false);
    currentIndex = Math.floor(Math.random() * images.length);
    renderCurrent();
    updateStatusText();
    highlightActiveThumb();
    showToast(`抽中第 ${currentIndex + 1} 张！点击「保存当前截图」即可保存`);
  }

  function saveScreenshot(format = 'png') {
    renderCurrent();
    const isJpg = format === 'jpg';
    const link = document.createElement('a');
    link.download = `蛋挞抽卡截图_${Date.now()}.${isJpg ? 'jpg' : 'png'}`;
    link.href = isJpg ? canvas.toDataURL('image/jpeg', 0.94) : canvas.toDataURL('image/png');
    link.click();
    showToast(`当前画面已保存为 ${isJpg ? 'JPG' : 'PNG'} 截图`);
  }

  // === 图片管理 ===
  function renderImageList() {
    const list = $('imageList');
    if (!images.length) {
      list.innerHTML = '<div class="empty-list">还没有上传图片，先点击上方上传或加载示例卡吧～</div>';
      updateStatusText();
      return;
    }
    list.innerHTML = '';
    images.forEach((item, idx) => {
      const card = document.createElement('div');
      card.className = 'thumb-item' + (idx === currentIndex ? ' active' : '');
      card.innerHTML = `
        <div class="thumb-preview">
          <img src="${item.src}" alt="${item.name}" loading="lazy" />
          <span class="thumb-index">${idx + 1}</span>
        </div>
        <div class="thumb-actions">
          <button type="button" class="thumb-btn move-left" title="前移">‹</button>
          <button type="button" class="thumb-btn btn-crop" title="裁剪图片">裁剪</button>
          <button type="button" class="thumb-btn move-right" title="后移">›</button>
          <button type="button" class="thumb-btn btn-del" title="删除">×</button>
        </div>
      `;
      const openThisCrop = () => {
        setPlaying(false);
        currentIndex = idx;
        renderCurrent();
        updateStatusText();
        highlightActiveThumb();
        openCropModal(idx);
      };
      card.querySelector('.thumb-preview').addEventListener('click', openThisCrop);
      card.querySelector('.btn-crop').addEventListener('click', (e) => {
        e.stopPropagation();
        openThisCrop();
      });
      card.querySelector('.btn-del').addEventListener('click', (e) => {
        e.stopPropagation();
        images.splice(idx, 1);
        if (currentIndex >= images.length) currentIndex = 0;
        renderImageList();
        renderCurrent();
      });
      card.querySelector('.move-left').addEventListener('click', (e) => {
        e.stopPropagation();
        if (idx === 0) return;
        [images[idx - 1], images[idx]] = [images[idx], images[idx - 1]];
        currentIndex = idx - 1;
        renderImageList();
        renderCurrent();
      });
      card.querySelector('.move-right').addEventListener('click', (e) => {
        e.stopPropagation();
        if (idx === images.length - 1) return;
        [images[idx + 1], images[idx]] = [images[idx], images[idx + 1]];
        currentIndex = idx + 1;
        renderImageList();
        renderCurrent();
      });
      list.appendChild(card);
    });
    updateStatusText();
  }

  async function handleFiles(fileList) {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (!files.length) {
      showToast('请选择有效的图片文件（JPG / PNG / WebP / GIF）');
      return;
    }

    // 添加自定义图片时，自动去掉默认示例占位图
    const hadSampleOnly = images.length > 0 && images.every((img) => img.isSample);
    const hasAnySample = images.some((img) => img.isSample);
    if (hasAnySample) {
      images = images.filter((img) => !img.isSample);
      if (hadSampleOnly) currentIndex = 0;
    }

    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) {
      showToast(`最多只能上传 ${MAX_IMAGES} 张图片，请先删除部分图片后再添加`, 3000);
      return;
    }
    const toProcess = files.slice(0, remaining);
    const truncated = files.length > remaining;
    let added = 0;
    for (const file of toProcess) {
      try {
        const src = await readFileAsDataURL(file);
        const img = await window.CardRenderer.loadImage(src);
        images.push({
          id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          src,
          originalSrc: src,
          isSample: false,
          img,
        });
        added++;
      } catch (_) {
        // 忽略损坏文件
      }
    }
    if (added > 0) {
      if (currentIndex >= images.length) currentIndex = 0;
      renderImageList();
      renderCurrent();
      showToast(
        truncated
          ? `已自动移除示例图，成功添加 ${added} 张（已达上限 ${MAX_IMAGES} 张）`
          : (hasAnySample ? `已移除默认占位图，成功添加 ${added} 张图片` : `成功添加 ${added} 张图片`),
        truncated ? 3200 : 2400
      );
      if (!isPlaying && images.length > 1) setPlaying(true);
    }
  }

  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function loadSamples(replace = false) {
    const samples = await window.CardRenderer.generateSampleImages();
    if (replace) {
      images = samples.slice(0, MAX_IMAGES);
    } else {
      const remaining = MAX_IMAGES - images.length;
      if (remaining <= 0) {
        showToast(`最多只能上传 ${MAX_IMAGES} 张图片`, 2600);
        return;
      }
      images = images.concat(samples.slice(0, remaining));
    }
    currentIndex = 0;
    renderImageList();
    renderCurrent();
    setPlaying(true);
    showToast(`已加载示例抽卡图（当前共 ${images.length} / ${MAX_IMAGES} 张）`);
  }

  // === 绑定比例切换 ===
  function applyAspectRatio(ratio, adjustLayout = true) {
    state.aspectRatio = ratio;
    document.querySelectorAll('.ratio-chip').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.ratio === ratio);
    });
    document.querySelectorAll('.ratio-card').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.value === ratio);
    });
    if (adjustLayout && RATIO_LAYOUT[ratio]) {
      const l = RATIO_LAYOUT[ratio];
      Object.assign(state, l);
      $('frameWidthPct').value = l.frameWidthPct;
      $('valFrameWidth').textContent = `${l.frameWidthPct}%`;
      $('frameHeightPct').value = l.frameHeightPct;
      $('valFrameHeight').textContent = `${l.frameHeightPct}%`;
      $('frameY').value = l.frameY;
      $('valFrameY').textContent = `${l.frameY}%`;
      $('titleY').value = l.titleY;
      $('valTitleY').textContent = `${l.titleY}%`;
      $('footerY').value = l.footerY;
      $('valFooterY').textContent = `${l.footerY}%`;
    }
    updateCanvasDimensions();
  }

  // === 绑定控件 ===
  function bindRange(inputId, stateKey, labelId, suffix = '', parser = Number) {
    const input = $(inputId);
    const label = labelId ? $(labelId) : null;
    if (!input) return;
    const sync = () => {
      state[stateKey] = parser(input.value);
      if (label) label.textContent = `${input.value}${suffix}`;
      updateStatusText();
      renderCurrent();
    };
    input.addEventListener('input', sync);
  }

  function bindColor(inputId, hexId, stateKey) {
    const input = $(inputId);
    const hexEl = $(hexId);
    if (!input) return;
    input.addEventListener('input', () => {
      state[stateKey] = input.value;
      if (hexEl) hexEl.textContent = input.value.toLowerCase();
      renderCurrent();
    });
  }

  function bindCheckbox(inputId, stateKey, toggleTargetId = null) {
    const input = $(inputId);
    if (!input) return;
    const updateVis = () => {
      if (toggleTargetId) {
        $(toggleTargetId).style.display = input.checked ? '' : 'none';
      }
    };
    input.addEventListener('change', () => {
      state[stateKey] = input.checked;
      updateVis();
      renderCurrent();
    });
    updateVis();
  }

  function bindSegmented(groupName, onSelect) {
    const container = document.querySelector(`[data-group="${groupName}"]`);
    if (!container) return;
    container.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        onSelect(btn.dataset.value);
      });
    });
  }

  function syncInputsFromState() {
    // 同步背景模式 tab 与显示区域
    const bgModeGroup = document.querySelector('[data-group="bgMode"]');
    if (bgModeGroup) {
      bgModeGroup.querySelectorAll('button').forEach((b) => {
        b.classList.toggle('active', b.dataset.value === state.bgMode);
      });
    }
    document.querySelectorAll('.bg-section').forEach((sec) => {
      sec.style.display = sec.id === `bg-${state.bgMode}` ? '' : 'none';
    });

    const patGroup = document.querySelector('[data-group="bgPatternType"]');
    if (patGroup) {
      patGroup.querySelectorAll('button').forEach((b) => {
        b.classList.toggle('active', b.dataset.value === state.bgPatternType);
      });
    }

    const setColor = (id, hexId, val) => {
      if (!val) return;
      $(id).value = val;
      if (hexId) $(hexId).textContent = val.toLowerCase();
    };
    setColor('bgSolidColor', 'bgSolidColorHex', state.bgSolidColor);
    setColor('bgGradStart', 'bgGradStartHex', state.bgGradStart);
    setColor('bgGradEnd', 'bgGradEndHex', state.bgGradEnd);
    setColor('bgPatternBase', 'bgPatternBaseHex', state.bgPatternBase);
    setColor('bgPatternFg', 'bgPatternFgHex', state.bgPatternFg);
    setColor('titleColor', 'titleColorHex', state.titleColor);
    setColor('titleBoxColor', 'titleBoxColorHex', state.titleBoxColor);
    setColor('footerColor', 'footerColorHex', state.footerColor);
    setColor('footerBoxColor', 'footerBoxColorHex', state.footerBoxColor);
    setColor('frameBorderColor', 'frameBorderColorHex', state.frameBorderColor);
    setColor('frameBgColor', 'frameBgColorHex', state.frameBgColor);

    $('bgGradAngle').value = state.bgGradAngle;
    $('valGradAngle').textContent = `${state.bgGradAngle}°`;
    $('bgPatternOpacity').value = state.bgPatternOpacity;
    $('valPatternOpacity').textContent = `${state.bgPatternOpacity}%`;
    $('chkTitleBox').checked = state.titleBox;
    $('titleBoxOptions').style.display = state.titleBox ? '' : 'none';
    $('titleBoxOpacity').value = state.titleBoxOpacity;
    $('valTitleBoxOpacity').textContent = `${state.titleBoxOpacity}%`;
    $('titleBoxRadius').value = state.titleBoxRadius;
    $('valTitleBoxRadius').textContent = `${state.titleBoxRadius}px`;
    $('chkTitleShadow').checked = state.titleShadow;
    $('chkFooterBox').checked = state.footerBox;
    $('footerBoxOptions').style.display = state.footerBox ? '' : 'none';
    $('footerBoxOpacity').value = state.footerBoxOpacity;
    $('valFooterBoxOpacity').textContent = `${state.footerBoxOpacity}%`;
    $('frameBorderWidth').value = state.frameBorderWidth;
    $('valFrameBorderWidth').textContent = `${state.frameBorderWidth}px`;
    $('chkFrameShadow').checked = state.frameShadow;

    $('framePresets').querySelectorAll('button').forEach((b) => {
      b.classList.toggle('active', b.dataset.frame === state.framePreset);
    });
  }

  function initSwatches() {
    const skinWrap = $('skinGrid');
    if (skinWrap) {
      THEME_SKINS.forEach((skin, idx) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'skin-card' + (idx === 0 ? ' active' : '');
        card.innerHTML = `
          <div class="skin-swatches">
            ${skin.swatches.map((c) => `<span style="background:${c}"></span>`).join('')}
          </div>
          <strong>${skin.name}</strong>
        `;
        card.addEventListener('click', () => {
          skinWrap.querySelectorAll('.skin-card').forEach((x) => x.classList.remove('active'));
          card.classList.add('active');
          Object.assign(state, skin.apply);
          syncInputsFromState();
          renderCurrent();
          showToast(`已应用「${skin.name}」主题皮肤`);
        });
        skinWrap.appendChild(card);
      });
    }

    const solidWrap = $('solidSwatches');
    SOLID_PRESETS.forEach((hex) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch';
      b.style.background = hex;
      b.title = hex;
      b.addEventListener('click', () => {
        state.bgSolidColor = hex;
        $('bgSolidColor').value = hex;
        $('bgSolidColorHex').textContent = hex;
        renderCurrent();
      });
      solidWrap.appendChild(b);
    });

    const gradWrap = $('gradientSwatches');
    GRADIENT_PRESETS.forEach((g, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'grad-swatch' + (idx === 0 ? ' active' : '');
      b.style.background = `linear-gradient(${g.angle}deg, ${g.start}, ${g.end})`;
      b.title = g.name;
      b.addEventListener('click', () => {
        gradWrap.querySelectorAll('.grad-swatch').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        state.bgGradStart = g.start;
        state.bgGradEnd = g.end;
        state.bgGradAngle = g.angle;
        $('bgGradStart').value = g.start;
        $('bgGradStartHex').textContent = g.start;
        $('bgGradEnd').value = g.end;
        $('bgGradEndHex').textContent = g.end;
        $('bgGradAngle').value = g.angle;
        $('valGradAngle').textContent = `${g.angle}°`;
        renderCurrent();
      });
      gradWrap.appendChild(b);
    });
  }

  // === 图片裁剪弹窗（支持鼠标与手机触控拖拽） ===
  let cropTargetIndex = -1;
  let cropOriginalImg = null;
  let cropRatio = 'free';
  // cropRect 保存相对原始图片像素的矩形：{ x, y, w, h }
  let cropRect = { x: 0, y: 0, w: 100, h: 100 };
  let cropDrag = null; // { mode: 'move'|'nw'|'ne'|'sw'|'se', startX, startY, startRect }
  let cropDisplay = { ox: 0, oy: 0, scale: 1 };

  function clampCropRect(rect, imgW, imgH) {
    const minSize = 40;
    let { x, y, w, h } = rect;
    w = Math.max(minSize, Math.min(w, imgW));
    h = Math.max(minSize, Math.min(h, imgH));
    x = Math.max(0, Math.min(x, imgW - w));
    y = Math.max(0, Math.min(y, imgH - h));
    return { x, y, w, h };
  }

  function applyCropAspect(ratio) {
    cropRatio = ratio;
    document.querySelectorAll('#cropRatioPills button').forEach((b) => {
      b.classList.toggle('active', b.dataset.cropRatio === ratio);
    });
    if (!cropOriginalImg) return;
    const iw = cropOriginalImg.naturalWidth || cropOriginalImg.width;
    const ih = cropOriginalImg.naturalHeight || cropOriginalImg.height;
    if (ratio === 'free') {
      drawCropCanvas();
      return;
    }
    const [rw, rh] = ratio.split(':').map(Number);
    const target = rw / rh;
    let w = iw;
    let h = w / target;
    if (h > ih) {
      h = ih;
      w = h * target;
    }
    cropRect = { x: (iw - w) / 2, y: (ih - h) / 2, w, h };
    drawCropCanvas();
  }

  function drawCropCanvas() {
    if (!cropOriginalImg) return;
    const c = $('cropCanvas');
    const stage = $('cropStage');
    const iw = cropOriginalImg.naturalWidth || cropOriginalImg.width;
    const ih = cropOriginalImg.naturalHeight || cropOriginalImg.height;
    const maxW = Math.max(200, stage.clientWidth - 16);
    const maxH = Math.max(200, stage.clientHeight - 16);
    const scale = Math.min(maxW / iw, maxH / ih);
    const dw = Math.round(iw * scale);
    const dh = Math.round(ih * scale);

    c.width = dw;
    c.height = dh;
    cropDisplay = { ox: 0, oy: 0, scale };

    const cctx = c.getContext('2d');
    cctx.clearRect(0, 0, dw, dh);
    cctx.drawImage(cropOriginalImg, 0, 0, dw, dh);

    // 暗色遮罩
    cctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    cctx.fillRect(0, 0, dw, dh);

    const rx = cropRect.x * scale;
    const ry = cropRect.y * scale;
    const rw = cropRect.w * scale;
    const rh = cropRect.h * scale;

    // 裁剪框内明亮显示原图
    cctx.save();
    cctx.beginPath();
    cctx.rect(rx, ry, rw, rh);
    cctx.clip();
    cctx.drawImage(cropOriginalImg, 0, 0, dw, dh);
    cctx.restore();

    // 边框与九宫格参考线
    cctx.strokeStyle = '#ffffff';
    cctx.lineWidth = 2;
    cctx.strokeRect(rx, ry, rw, rh);

    cctx.strokeStyle = 'rgba(255,255,255,0.45)';
    cctx.lineWidth = 1;
    for (let i = 1; i <= 2; i++) {
      cctx.beginPath();
      cctx.moveTo(rx + (rw * i) / 3, ry);
      cctx.lineTo(rx + (rw * i) / 3, ry + rh);
      cctx.stroke();
      cctx.beginPath();
      cctx.moveTo(rx, ry + (rh * i) / 3);
      cctx.lineTo(rx + rw, ry + (rh * i) / 3);
      cctx.stroke();
    }

    // 四角手柄（加大移动端可辨识度与拖拽体验）
    const hs = 11;
    const corners = [
      [rx, ry],
      [rx + rw, ry],
      [rx, ry + rh],
      [rx + rw, ry + rh],
    ];
    cctx.fillStyle = '#ff5a82';
    cctx.strokeStyle = '#ffffff';
    cctx.lineWidth = 2.5;
    corners.forEach(([cx, cy]) => {
      cctx.beginPath();
      cctx.arc(cx, cy, hs, 0, Math.PI * 2);
      cctx.fill();
      cctx.stroke();
    });
  }

  async function openCropModal(idx) {
    const item = images[idx];
    if (!item) return;
    cropTargetIndex = idx;
    $('cropImageName').textContent = item.name || `图片 ${idx + 1}`;
    const srcToLoad = item.originalSrc || item.src;
    try {
      cropOriginalImg = await window.CardRenderer.loadImage(srcToLoad);
    } catch (_) {
      showToast('图片读取失败，无法裁剪');
      return;
    }
    const iw = cropOriginalImg.naturalWidth || cropOriginalImg.width;
    const ih = cropOriginalImg.naturalHeight || cropOriginalImg.height;
    cropRect = { x: 0, y: 0, w: iw, h: ih };
    cropRatio = 'free';
    document.querySelectorAll('#cropRatioPills button').forEach((b) => {
      b.classList.toggle('active', b.dataset.cropRatio === 'free');
    });
    $('cropModal').hidden = false;
    // 确保移动端弹窗完成布局后再计算 stage 尺寸
    requestAnimationFrame(() => {
      drawCropCanvas();
      setTimeout(drawCropCanvas, 60);
    });
  }

  function closeCropModal() {
    $('cropModal').hidden = true;
    cropTargetIndex = -1;
    cropDrag = null;
  }

  function initCropEvents() {
    const c = $('cropCanvas');
    const getPosFromClient = (clientX, clientY) => {
      const rect = c.getBoundingClientRect();
      return {
        x: (clientX - rect.left) * (c.width / (rect.width || 1)),
        y: (clientY - rect.top) * (c.height / (rect.height || 1)),
      };
    };

    const startDragAt = (clientX, clientY) => {
      if (!cropOriginalImg) return false;
      const p = getPosFromClient(clientX, clientY);
      const s = cropDisplay.scale;
      const rx = cropRect.x * s;
      const ry = cropRect.y * s;
      const rw = cropRect.w * s;
      const rh = cropRect.h * s;
      const hit = 38; // 放大移动端触控热区

      const dist = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);
      let mode = null;
      if (dist(p.x, p.y, rx, ry) < hit) mode = 'nw';
      else if (dist(p.x, p.y, rx + rw, ry) < hit) mode = 'ne';
      else if (dist(p.x, p.y, rx, ry + rh) < hit) mode = 'sw';
      else if (dist(p.x, p.y, rx + rw, ry + rh) < hit) mode = 'se';
      else if (p.x >= rx && p.x <= rx + rw && p.y >= ry && p.y <= ry + rh) mode = 'move';

      if (!mode) return false;
      cropDrag = { mode, startX: p.x, startY: p.y, startRect: { ...cropRect } };
      return true;
    };

    const moveDragAt = (clientX, clientY) => {
      if (!cropDrag || !cropOriginalImg) return;
      const p = getPosFromClient(clientX, clientY);
      const s = cropDisplay.scale;
      const dx = (p.x - cropDrag.startX) / s;
      const dy = (p.y - cropDrag.startY) / s;
      const iw = cropOriginalImg.naturalWidth || cropOriginalImg.width;
      const ih = cropOriginalImg.naturalHeight || cropOriginalImg.height;
      const sr = cropDrag.startRect;

      if (cropDrag.mode === 'move') {
        cropRect = clampCropRect({ x: sr.x + dx, y: sr.y + dy, w: sr.w, h: sr.h }, iw, ih);
      } else {
        let nx = sr.x, ny = sr.y, nw = sr.w, nh = sr.h;
        if (cropDrag.mode.includes('w')) { nx = sr.x + dx; nw = sr.w - dx; }
        if (cropDrag.mode.includes('e')) { nw = sr.w + dx; }
        if (cropDrag.mode.includes('n')) { ny = sr.y + dy; nh = sr.h - dy; }
        if (cropDrag.mode.includes('s')) { nh = sr.h + dy; }

        if (nw < 40) { if (cropDrag.mode.includes('w')) nx = sr.x + sr.w - 40; nw = 40; }
        if (nh < 40) { if (cropDrag.mode.includes('n')) ny = sr.y + sr.h - 40; nh = 40; }

        if (cropRatio !== 'free' && cropRatio.includes(':')) {
          const [rw, rh] = cropRatio.split(':').map(Number);
          const target = rw / rh;
          nh = nw / target;
          if (ny + nh > ih) { nh = ih - ny; nw = nh * target; }
          if (nx + nw > iw) { nw = iw - nx; nh = nw / target; }
          if (cropDrag.mode.includes('n')) ny = sr.y + sr.h - nh;
          if (cropDrag.mode.includes('w')) nx = sr.x + sr.w - nw;
        }
        cropRect = clampCropRect({ x: nx, y: ny, w: nw, h: nh }, iw, ih);
      }
      drawCropCanvas();
    };

    const endDrag = () => { cropDrag = null; };

    // 鼠标拖拽
    c.addEventListener('mousedown', (e) => {
      if (startDragAt(e.clientX, e.clientY)) e.preventDefault();
    });
    window.addEventListener('mousemove', (e) => {
      if (!cropDrag) return;
      e.preventDefault();
      moveDragAt(e.clientX, e.clientY);
    });
    window.addEventListener('mouseup', endDrag);

    // 手机触控拖拽（显式 passive: false 防止页面滚动抢占手势）
    c.addEventListener('touchstart', (e) => {
      if (!e.touches.length) return;
      const t = e.touches[0];
      if (startDragAt(t.clientX, t.clientY)) e.preventDefault();
    }, { passive: false });
    c.addEventListener('touchmove', (e) => {
      if (!cropDrag || !e.touches.length) return;
      e.preventDefault();
      const t = e.touches[0];
      moveDragAt(t.clientX, t.clientY);
    }, { passive: false });
    c.addEventListener('touchend', endDrag);
    c.addEventListener('touchcancel', endDrag);

    document.querySelectorAll('#cropRatioPills button').forEach((btn) => {
      btn.addEventListener('click', () => applyCropAspect(btn.dataset.cropRatio));
    });

    $('btnCropCancel').addEventListener('click', closeCropModal);
    $('btnCropReset').addEventListener('click', async () => {
      const item = images[cropTargetIndex];
      if (!item || !item.originalSrc) return;
      const img = await window.CardRenderer.loadImage(item.originalSrc);
      item.src = item.originalSrc;
      item.img = img;
      renderImageList();
      renderCurrent();
      closeCropModal();
      showToast('已还原为原图');
    });

    $('btnCropApply').addEventListener('click', async () => {
      const item = images[cropTargetIndex];
      if (!item || !cropOriginalImg) return;
      const out = document.createElement('canvas');
      out.width = Math.max(1, Math.round(cropRect.w));
      out.height = Math.max(1, Math.round(cropRect.h));
      const octx = out.getContext('2d');
      octx.drawImage(
        cropOriginalImg,
        Math.round(cropRect.x),
        Math.round(cropRect.y),
        Math.round(cropRect.w),
        Math.round(cropRect.h),
        0,
        0,
        out.width,
        out.height
      );
      const dataUrl = out.toDataURL('image/png');
      const newImg = await window.CardRenderer.loadImage(dataUrl);
      item.src = dataUrl;
      item.img = newImg;
      // 裁剪后默认用「完整留白」并把框内底色设为纯白色，多余比例以白色填充
      state.imageFit = 'contain';
      state.frameBgColor = '#ffffff';
      const fitGroup = document.querySelector('[data-group="imageFit"]');
      if (fitGroup) {
        fitGroup.querySelectorAll('button').forEach((b) => {
          b.classList.toggle('active', b.dataset.value === 'contain');
        });
      }
      if ($('frameBgColor')) {
        $('frameBgColor').value = '#ffffff';
        $('frameBgColorHex').textContent = '#ffffff';
      }
      renderImageList();
      renderCurrent();
      closeCropModal();
      showToast('裁剪已应用（多余比例已用白色填充）');
    });

    window.addEventListener('resize', () => {
      if (!$('cropModal').hidden && cropOriginalImg) drawCropCanvas();
    });
  }

  // === 视频导出流程 ===
  function closeExportModal() {
    $('exportModal').hidden = true;
    const vid = $('exportPreviewVideo');
    if (vid) {
      vid.pause();
      vid.removeAttribute('src');
      vid.load();
    }
    if (lastExportUrl) {
      setTimeout(() => { URL.revokeObjectURL(lastExportUrl); lastExportUrl = null; }, 5000);
    }
    lastExportFile = null;
  }

  async function startExport() {
    if (!images.length) {
      showToast('请先上传图片或加载示例卡后再导出视频');
      return;
    }
    const wasPlaying = isPlaying;
    setPlaying(false);
    exportCancelled = false;

    const modal = $('exportModal');
    const progView = $('exportProgressView');
    const resView = $('exportResultView');
    const bar = $('exportProgressBar');
    const txt = $('exportProgressText');
    const pct = $('exportProgressPct');
    const title = $('exportModalTitle');
    const desc = $('exportModalDesc');

    const { width, height } = window.CardRenderer.getDimensions(state.aspectRatio, state.resolution);
    const totalFrames = Math.round(state.fps * state.durationSec);
    title.textContent = '正在逐帧渲染视频...';
    desc.textContent = `${width}×${height} · ${state.fps} 张/秒 · 共 ${totalFrames} 帧，请勿关闭页面。`;
    bar.style.width = '0%';
    txt.textContent = `0 / ${totalFrames} 帧`;
    pct.textContent = '0%';
    progView.hidden = false;
    resView.hidden = true;
    modal.hidden = false;

    try {
      const result = await window.VideoExporter.exportVideo({
        width,
        height,
        fps: state.fps,
        durationSec: state.durationSec,
        format: state.format,
        state: { ...state },
        images,
        bgImageEl,
        isCancelled: () => exportCancelled,
        onProgress: (done, total) => {
          const p = Math.round((done / total) * 100);
          bar.style.width = `${p}%`;
          txt.textContent = `${done} / ${total} 帧`;
          pct.textContent = `${p}%`;
        },
      });

      if (lastExportUrl) URL.revokeObjectURL(lastExportUrl);
      const url = URL.createObjectURL(result.blob);
      lastExportUrl = url;
      const ratioSlug = state.aspectRatio.replace(':', 'x');
      const fileName = `蛋挞抽卡_${ratioSlug}_${state.fps}fps_${state.durationSec}s.${result.ext}`;
      lastExportFile = new File([result.blob], fileName, { type: result.mime });

      // 展示预览播放器 + 下载/分享到相册按钮（解决移动端无法直接自动触发下载的问题）
      const previewVideo = $('exportPreviewVideo');
      previewVideo.src = url;
      const dlBtn = $('btnDownloadVideo');
      dlBtn.href = url;
      dlBtn.download = fileName;

      const sizeMb = (result.blob.size / (1024 * 1024)).toFixed(2);
      $('exportResultMeta').textContent = `${result.ext.toUpperCase()} · ${sizeMb} MB · ${result.engine || '逐帧导出'}（手机端可直接长按视频或点分享保存）`;

      const shareBtn = $('btnShareVideo');
      const canShare = typeof navigator.canShare === 'function' && navigator.canShare({ files: [lastExportFile] });
      shareBtn.hidden = !canShare;

      progView.hidden = true;
      resView.hidden = false;

      // PC 端同时自动触发一次下载
      if (!window.VideoExporter.isMobileDevice()) {
        dlBtn.click();
      }
      showToast(`导出成功！(${result.ext.toUpperCase()})`, 2800);
    } catch (err) {
      modal.hidden = true;
      if (err && err.message === 'EXPORT_CANCELLED') {
        showToast('已取消视频导出');
      } else {
        console.error(err);
        showToast(`导出失败：${err.message || '请尝试使用 Safari / Chrome 打开'}`, 4000);
      }
    } finally {
      if (wasPlaying && modal.hidden) setPlaying(true);
    }
  }

  async function detectExportSupport() {
    const { width, height } = window.CardRenderer.getDimensions(state.aspectRatio, state.resolution);
    const h264 = await window.VideoExporter.findSupportedH264Config(width, height, 30);
    if (h264) {
      $('exportSupportNote').textContent = '已检测到硬件/浏览器 H.264 MP4 逐帧编码支持，可精确导出 1 秒 30 张高清视频。';
    } else {
      $('exportSupportNote').textContent = '当前浏览器不支持 H.264 MP4 WebCodecs，将自动使用 WebM 方式导出视频。';
    }
  }

  function bindEvents() {
    // Tab 切换
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        $(`panel-${btn.dataset.tab}`).classList.add('active');
      });
    });

    // 纯享预览模式切换
    $('btnPureMode').addEventListener('click', () => {
      const ws = $('workspace');
      const isPure = ws.classList.toggle('pure-mode');
      $('btnPureMode').textContent = isPure ? '返回编辑模式' : '纯享预览模式';
    });

    // 比例卡片
    bindSegmented('aspectRatio', (v) => applyAspectRatio(v));

    // 上传图片
    $('imageInput').addEventListener('change', (e) => {
      handleFiles(e.target.files);
      e.target.value = '';
    });

    const dz = $('imageDropzone');
    ['dragenter', 'dragover'].forEach((evt) => {
      dz.addEventListener(evt, (e) => { e.preventDefault(); dz.classList.add('dragover'); });
    });
    ['dragleave', 'drop'].forEach((evt) => {
      dz.addEventListener(evt, (e) => { e.preventDefault(); dz.classList.remove('dragover'); });
    });
    dz.addEventListener('drop', (e) => handleFiles(e.dataTransfer.files));

    $('btnAddSamplesInline').addEventListener('click', () => loadSamples(false));
    $('btnShuffleOnce').addEventListener('click', () => {
      if (images.length < 2) return;
      for (let i = images.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [images[i], images[j]] = [images[j], images[i]];
      }
      currentIndex = 0;
      renderImageList();
      renderCurrent();
      showToast('已打乱图片顺序');
    });
    $('btnClearImages').addEventListener('click', () => {
      images = [];
      currentIndex = 0;
      renderImageList();
      renderCurrent();
    });

    // 播放选项
    bindSegmented('imageFit', (v) => { state.imageFit = v; renderCurrent(); });
    bindCheckbox('chkRandomOrder', 'randomOrder');
    bindCheckbox('chkImageInnerPadding', 'imageInnerPadding', 'rowInnerPaddingColor');
    bindRange('rangeInnerPadding', 'innerPaddingSize', 'valInnerPadding', 'px');

    // 标题
    bindCheckbox('chkShowTitle', 'showTitle');
    $('titleText').addEventListener('input', (e) => { state.titleText = e.target.value; renderCurrent(); });
    $('titleFont').addEventListener('change', (e) => { state.titleFont = e.target.value; renderCurrent(); });
    bindColor('titleColor', 'titleColorHex', 'titleColor');
    bindRange('titleSize', 'titleSize', 'valTitleSize', 'px');
    bindRange('titleLetterSpacing', 'titleLetterSpacing', 'valTitleLetterSpacing', 'px');
    bindRange('titleLineHeight', 'titleLineHeight', 'valTitleLineHeight', '');
    bindSegmented('titleWeight', (v) => { state.titleWeight = v; renderCurrent(); });
    bindSegmented('titleAlign', (v) => { state.titleAlign = v; renderCurrent(); });
    bindRange('titleY', 'titleY', 'valTitleY', '%');
    bindCheckbox('chkTitleStroke', 'titleStroke', 'titleStrokeOptions');
    bindColor('titleStrokeColor', 'titleStrokeColorHex', 'titleStrokeColor');
    bindRange('titleStrokeWidth', 'titleStrokeWidth', 'valTitleStrokeWidth', 'px');
    bindCheckbox('chkTitleShadow', 'titleShadow');

    // 标题方框背景
    bindCheckbox('chkTitleBox', 'titleBox', 'titleBoxOptions');
    bindColor('titleBoxColor', 'titleBoxColorHex', 'titleBoxColor');
    bindRange('titleBoxOpacity', 'titleBoxOpacity', 'valTitleBoxOpacity', '%');
    bindRange('titleBoxPadX', 'titleBoxPadX', 'valTitleBoxPadX', 'px');
    bindRange('titleBoxPadY', 'titleBoxPadY', 'valTitleBoxPadY', 'px');
    bindRange('titleBoxRadius', 'titleBoxRadius', 'valTitleBoxRadius', 'px');
    bindRange('titleBoxBorderWidth', 'titleBoxBorderWidth', 'valTitleBoxBorderWidth', 'px');
    bindColor('titleBoxBorderColor', 'titleBoxBorderColorHex', 'titleBoxBorderColor');

    // 底部语
    bindCheckbox('chkShowFooter', 'showFooter');
    $('footerText').addEventListener('input', (e) => { state.footerText = e.target.value; renderCurrent(); });
    $('footerFont').addEventListener('change', (e) => { state.footerFont = e.target.value; renderCurrent(); });
    bindColor('footerColor', 'footerColorHex', 'footerColor');
    bindRange('footerSize', 'footerSize', 'valFooterSize', 'px');
    bindRange('footerY', 'footerY', 'valFooterY', '%');
    bindCheckbox('chkFooterBox', 'footerBox', 'footerBoxOptions');
    bindColor('footerBoxColor', 'footerBoxColorHex', 'footerBoxColor');
    bindRange('footerBoxOpacity', 'footerBoxOpacity', 'valFooterBoxOpacity', '%');

    // 背景
    bindSegmented('bgMode', (v) => {
      state.bgMode = v;
      document.querySelectorAll('.bg-section').forEach((sec) => {
        sec.style.display = sec.id === `bg-${v}` ? '' : 'none';
      });
      renderCurrent();
    });
    bindColor('bgSolidColor', 'bgSolidColorHex', 'bgSolidColor');
    bindColor('bgGradStart', 'bgGradStartHex', 'bgGradStart');
    bindColor('bgGradEnd', 'bgGradEndHex', 'bgGradEnd');
    bindRange('bgGradAngle', 'bgGradAngle', 'valGradAngle', '°');

    bindSegmented('bgPatternType', (v) => { state.bgPatternType = v; renderCurrent(); });
    bindColor('bgPatternBase', 'bgPatternBaseHex', 'bgPatternBase');
    bindColor('bgPatternFg', 'bgPatternFgHex', 'bgPatternFg');
    bindRange('bgPatternScale', 'bgPatternScale', 'valPatternScale', '');
    bindRange('bgPatternOpacity', 'bgPatternOpacity', 'valPatternOpacity', '%');

    $('bgImageInput').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const src = await readFileAsDataURL(file);
        bgImageEl = await window.CardRenderer.loadImage(src);
        $('bgImageLabel').textContent = `已加载：${file.name}`;
        $('bgImageUrl').value = '';
        $('btnClearBgImage').style.display = '';
        // 自动切换到图片背景模式
        state.bgMode = 'image';
        syncInputsFromState();
        renderCurrent();
      } catch (_) {
        showToast('背景图加载失败');
      }
      e.target.value = '';
    });

    const loadBgFromUrl = () => {
      const url = $('bgImageUrl').value.trim();
      if (!url) {
        showToast('请先粘贴有效的图片链接');
        return;
      }
      if (!/^https?:\/\//i.test(url) && !url.startsWith('data:image/')) {
        showToast('请输入以 http:// 或 https:// 开头的图片链接');
        return;
      }

      const tryLoad = (useCors) => new Promise((resolve, reject) => {
        const img = new Image();
        if (useCors) img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('加载失败'));
        img.src = url;
      });

      tryLoad(true)
        .then((img) => {
          bgImageEl = img;
          state.bgMode = 'image';
          $('bgImageLabel').textContent = '已加载网络背景图';
          $('btnClearBgImage').style.display = '';
          syncInputsFromState();
          renderCurrent();
          showToast('背景图片链接已应用');
        })
        .catch(() => {
          tryLoad(false)
            .then((img) => {
              bgImageEl = img;
              state.bgMode = 'image';
              $('bgImageLabel').textContent = '已加载网络背景图（仅预览）';
              $('btnClearBgImage').style.display = '';
              syncInputsFromState();
              renderCurrent();
              showToast('背景图已加载！如该网站限制跨域导致无法导出视频，请下载后本地上传', 4000);
            })
            .catch(() => {
              showToast('背景图片链接加载失败，请检查地址是否正确');
            });
        });
    };

    $('btnApplyBgUrl').addEventListener('click', loadBgFromUrl);
    $('bgImageUrl').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        loadBgFromUrl();
      }
    });

    $('btnClearBgImage').addEventListener('click', () => {
      bgImageEl = null;
      $('bgImageUrl').value = '';
      $('bgImageLabel').textContent = '📁 上传本地背景图片';
      $('btnClearBgImage').style.display = 'none';
      renderCurrent();
    });
    bindRange('bgImageBlur', 'bgImageBlur', 'valBgBlur', 'px');
    bindRange('bgImageOverlay', 'bgImageOverlay', 'valBgOverlay', '%');
    bindCheckbox('chkBgVignette', 'bgVignette');
    bindCheckbox('chkBgDecorFrame', 'bgDecorFrame');

    // 图片框比例（自由 / 1:1 / 3:4 / 4:3 / 2:3 / 9:16 / 16:9），两处快捷按钮联动
    const frameHeightRow = $('frameHeightPct').closest('.field-row');
    const syncFrameRatioUI = (ratio) => {
      state.frameRatio = ratio;
      document.querySelectorAll('.frame-ratio-pills button').forEach((b) => {
        b.classList.toggle('active', b.dataset.frameRatio === ratio);
      });
      if (frameHeightRow) {
        frameHeightRow.style.opacity = ratio === 'free' ? '1' : '0.45';
        frameHeightRow.style.pointerEvents = ratio === 'free' ? '' : 'none';
      }
      renderCurrent();
    };
    document.querySelectorAll('.frame-ratio-pills button').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncFrameRatioUI(btn.dataset.frameRatio);
        showToast(btn.dataset.frameRatio === 'free' ? '图片框已切换为自由比例' : `图片框已锁定为 ${btn.dataset.frameRatio} 比例`);
      });
    });

    // 框框预设
    $('framePresets').querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        $('framePresets').querySelectorAll('button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const key = btn.dataset.frame;
        const p = FRAME_PRESETS[key];
        if (!p) return;
        state.framePreset = key;
        Object.assign(state, p);
        $('frameBorderWidth').value = p.frameBorderWidth;
        $('valFrameBorderWidth').textContent = `${p.frameBorderWidth}px`;
        $('frameBorderColor').value = p.frameBorderColor;
        $('frameBorderColorHex').textContent = p.frameBorderColor;
        $('frameBgColor').value = p.frameBgColor;
        $('frameBgColorHex').textContent = p.frameBgColor;
        $('frameRadius').value = p.frameRadius;
        $('valFrameRadius').textContent = `${p.frameRadius}px`;
        $('chkFrameShadow').checked = p.frameShadow;
        renderCurrent();
      });
    });
    bindRange('frameWidthPct', 'frameWidthPct', 'valFrameWidth', '%');
    bindRange('frameHeightPct', 'frameHeightPct', 'valFrameHeight', '%');
    bindRange('frameY', 'frameY', 'valFrameY', '%');
    bindRange('frameRadius', 'frameRadius', 'valFrameRadius', 'px');
    bindRange('frameBorderWidth', 'frameBorderWidth', 'valFrameBorderWidth', 'px');
    bindColor('frameBorderColor', 'frameBorderColorHex', 'frameBorderColor');
    bindColor('frameBgColor', 'frameBgColorHex', 'frameBgColor');
    bindCheckbox('chkFrameShadow', 'frameShadow');

    // 导出参数
    const fpsRange = $('fpsRange');
    const syncFps = (val) => {
      state.fps = Number(val);
      fpsRange.value = val;
      $('valFps').textContent = `${val} 张/秒`;
      document.querySelectorAll('.fps-quick').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.fps) === Number(val));
      });
      updateStatusText();
    };
    fpsRange.addEventListener('input', () => syncFps(fpsRange.value));
    document.querySelectorAll('.fps-quick').forEach((b) => {
      b.addEventListener('click', () => syncFps(b.dataset.fps));
    });

    const durationRange = $('durationRange');
    const transportDuration = $('transportDuration');
    const syncDuration = (val) => {
      state.durationSec = Number(val);
      durationRange.value = val;
      if (transportDuration && ['5', '10', '15'].includes(String(val))) {
        transportDuration.value = String(val);
      }
      document.querySelectorAll('.duration-quick').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.duration) === Number(val));
      });
      updateStatusText();
    };
    durationRange.addEventListener('input', () => syncDuration(durationRange.value));
    if (transportDuration) {
      transportDuration.addEventListener('change', () => syncDuration(transportDuration.value));
    }
    document.querySelectorAll('.duration-quick').forEach((b) => {
      b.addEventListener('click', () => syncDuration(b.dataset.duration));
    });
    bindSegmented('resolution', (v) => { state.resolution = Number(v); updateCanvasDimensions(); });
    $('exportFormat').addEventListener('change', (e) => { state.format = e.target.value; });

    // 导出按钮与弹窗
    $('btnExportTop').addEventListener('click', startExport);
    $('btnExportPanel').addEventListener('click', startExport);
    $('btnExportTransport').addEventListener('click', startExport);
    $('btnCancelExport').addEventListener('click', () => { exportCancelled = true; });
    $('btnCloseExportModal').addEventListener('click', closeExportModal);
    $('btnShareVideo').addEventListener('click', async () => {
      if (!lastExportFile || !navigator.share) return;
      try {
        await navigator.share({ files: [lastExportFile], title: '蛋挞抽卡工坊' });
      } catch (_) {}
    });

    // 播放控制
    $('canvasWrapper').addEventListener('click', () => setPlaying(!isPlaying));
    $('btnPlayPause').addEventListener('click', () => setPlaying(!isPlaying));
    $('btnPrevFrame').addEventListener('click', () => { setPlaying(false); stepPrev(); });
    $('btnNextFrame').addEventListener('click', () => { setPlaying(false); stepNext(); });
    $('btnRandomPick').addEventListener('click', randomPick);
    $('btnScreenshot').addEventListener('click', () => saveScreenshot('png'));
    $('btnScreenshotJpg').addEventListener('click', () => saveScreenshot('jpg'));

    // 键盘快捷键（输入框内不触发）
    window.addEventListener('keydown', (e) => {
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'textarea' || tag === 'input' || tag === 'select') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setPlaying(!isPlaying);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setPlaying(false);
        stepPrev();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        setPlaying(false);
        stepNext();
      }
    });
  }

  // === 初始化 ===
  async function init() {
    initSwatches();
    initCropEvents();
    bindEvents();
    $('titleFont').value = state.titleFont;
    updateCanvasDimensions();
    detectExportSupport();
    // 首次打开自动加载示例卡，立刻体验 1 秒 30 张瞬闪抽卡效果
    await loadSamples(true);
  }

  init();
})();
