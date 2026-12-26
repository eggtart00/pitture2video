/**
 * 瞬闪抽卡工坊 — 共享 Canvas 渲染引擎
 * 实时预览、PNG 截图、视频逐帧导出全部复用同一套渲染函数，确保所见即所得。
 */
(function (global) {
  'use strict';

  const FONT_FAMILIES = {
    sans: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif',
    boldSans: '"Source Han Sans CN", "Microsoft YaHei UI", "Microsoft YaHei", "Arial Black", "PingFang SC", sans-serif',
    serif: '"Songti SC", "STSong", "SimSun", "Noto Serif SC", Georgia, serif',
    kai: '"Kaiti SC", "STKaiti", "KaiTi", "FangSong", cursive, serif',
    fangsong: '"FangSong", "STFangsong", "Songti SC", serif',
    round: '"YouYuan", "幼圆", "Hiragino Maru Gothic ProN", "Rounded Mplus 1c", "Comic Sans MS", "PingFang SC", sans-serif',
    mono: '"Cascadia Mono", "Consolas", "SFMono-Regular", "Courier New", "Microsoft YaHei", monospace',
    display: 'Impact, "Arial Black", "Microsoft YaHei", "PingFang SC", sans-serif',
  };

  function getDimensions(aspectRatio, resolution) {
    const base = Number(resolution) === 720 ? 720 : 1080;
    let width = base;
    let height = base;
    if (aspectRatio === '3:4') {
      width = base;
      height = Math.round((base * 4) / 3);
    } else if (aspectRatio === '9:16') {
      width = base;
      height = Math.round((base * 16) / 9);
    } else {
      width = base;
      height = base;
    }
    // H.264 编码要求宽高均为偶数
    width = width % 2 === 0 ? width : width + 1;
    height = height % 2 === 0 ? height : height + 1;
    return { width, height };
  }

  function hexToRgba(hex, alpha) {
    const clean = (hex || '#000000').replace('#', '').trim();
    let r = 0, g = 0, b = 0;
    if (clean.length === 3) {
      r = parseInt(clean[0] + clean[0], 16);
      g = parseInt(clean[1] + clean[1], 16);
      b = parseInt(clean[2] + clean[2], 16);
    } else if (clean.length >= 6) {
      r = parseInt(clean.slice(0, 2), 16);
      g = parseInt(clean.slice(2, 4), 16);
      b = parseInt(clean.slice(4, 6), 16);
    }
    return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawImageFit(ctx, img, dx, dy, dw, dh, mode) {
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const srcRatio = iw / ih;
    const dstRatio = dw / dh;

    if (mode === 'contain') {
      let rw = dw, rh = dh;
      if (srcRatio > dstRatio) {
        rh = dw / srcRatio;
      } else {
        rw = dh * srcRatio;
      }
      ctx.drawImage(img, dx + (dw - rw) / 2, dy + (dh - rh) / 2, rw, rh);
    } else {
      // cover
      let sx = 0, sy = 0, sw = iw, sh = ih;
      if (srcRatio > dstRatio) {
        sw = ih * dstRatio;
        sx = (iw - sw) / 2;
      } else {
        sh = iw / dstRatio;
        sy = (ih - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    }
  }

  function drawBackground(ctx, width, height, state, bgImageEl) {
    ctx.save();
    const mode = state.bgMode;

    if (mode === 'solid') {
      ctx.fillStyle = state.bgSolidColor;
      ctx.fillRect(0, 0, width, height);
    } else if (mode === 'gradient') {
      const angleRad = ((Number(state.bgGradAngle) || 135) - 90) * (Math.PI / 180);
      const cx = width / 2;
      const cy = height / 2;
      const halfDiag = Math.sqrt(width * width + height * height) / 2;
      const x1 = cx - Math.cos(angleRad) * halfDiag;
      const y1 = cy - Math.sin(angleRad) * halfDiag;
      const x2 = cx + Math.cos(angleRad) * halfDiag;
      const y2 = cy + Math.sin(angleRad) * halfDiag;
      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      grad.addColorStop(0, state.bgGradStart);
      grad.addColorStop(1, state.bgGradEnd);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    } else if (mode === 'pattern') {
      ctx.fillStyle = state.bgPatternBase;
      ctx.fillRect(0, 0, width, height);
      drawPattern(ctx, width, height, state);
    } else if (mode === 'image') {
      ctx.fillStyle = '#1b1d29';
      ctx.fillRect(0, 0, width, height);
      if (bgImageEl) {
        const blurPx = (Number(state.bgImageBlur) || 0) * (width / 1080);
        if (blurPx > 0) {
          ctx.save();
          ctx.filter = `blur(${blurPx}px)`;
          // 轻微放大避免模糊边缘露黑
          const pad = blurPx * 2;
          drawImageFit(ctx, bgImageEl, -pad, -pad, width + pad * 2, height + pad * 2, 'cover');
          ctx.restore();
        } else {
          drawImageFit(ctx, bgImageEl, 0, 0, width, height, 'cover');
        }
        const overlay = Number(state.bgImageOverlay) / 100;
        if (overlay > 0) {
          ctx.fillStyle = `rgba(0, 0, 0, ${overlay})`;
          ctx.fillRect(0, 0, width, height);
        }
      } else {
        const grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, '#2e2b42');
        grad.addColorStop(1, '#1a1a28');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }
    }

    if (state.bgVignette) {
      const r = Math.max(width, height) * 0.72;
      const vGrad = ctx.createRadialGradient(width / 2, height / 2, r * 0.35, width / 2, height / 2, r);
      vGrad.addColorStop(0, 'rgba(0,0,0,0)');
      vGrad.addColorStop(1, 'rgba(0,0,0,0.42)');
      ctx.fillStyle = vGrad;
      ctx.fillRect(0, 0, width, height);
    }

    if (state.bgDecorFrame) {
      const inset = width * 0.042;
      const lineLen = width * 0.065;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.lineWidth = Math.max(2, width * 0.004);
      ctx.lineCap = 'round';
      // 四个角
      const corners = [
        [inset, inset + lineLen, inset, inset, inset + lineLen, inset],
        [width - inset - lineLen, inset, width - inset, inset, width - inset, inset + lineLen],
        [inset, height - inset - lineLen, inset, height - inset, inset + lineLen, height - inset],
        [width - inset - lineLen, height - inset, width - inset, height - inset, width - inset, height - inset - lineLen],
      ];
      corners.forEach(([x1, y1, x2, y2, x3, y3]) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.stroke();
      });
    }

    ctx.restore();
  }

  function drawPattern(ctx, width, height, state) {
    const type = state.bgPatternType || 'dots';
    const scale = Math.max(0.5, Number(state.bgPatternScale) || 1);
    const opacity = (Number(state.bgPatternOpacity) || 35) / 100;
    const fg = hexToRgba(state.bgPatternFg, opacity);
    const unit = (width / 1080) * 64 / scale;

    ctx.save();
    if (type === 'dots') {
      ctx.fillStyle = fg;
      const r = unit * 0.16;
      for (let y = 0; y < height + unit; y += unit) {
        const offset = Math.round(y / unit) % 2 === 0 ? 0 : unit / 2;
        for (let x = -unit; x < width + unit; x += unit) {
          ctx.beginPath();
          ctx.arc(x + offset, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (type === 'grid') {
      ctx.strokeStyle = fg;
      ctx.lineWidth = Math.max(1.5, unit * 0.045);
      for (let x = 0; x <= width; x += unit) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y <= height; y += unit) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    } else if (type === 'stripes') {
      ctx.strokeStyle = fg;
      ctx.lineWidth = unit * 0.28;
      for (let x = -height; x < width + height; x += unit * 0.9) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + height, height);
        ctx.stroke();
      }
    } else if (type === 'checker') {
      ctx.fillStyle = fg;
      for (let y = 0; y < height; y += unit) {
        for (let x = 0; x < width; x += unit) {
          if ((Math.floor(x / unit) + Math.floor(y / unit)) % 2 === 0) {
            ctx.fillRect(x, y, unit, unit);
          }
        }
      }
    } else if (type === 'stars') {
      ctx.fillStyle = fg;
      const step = unit * 1.4;
      for (let y = step * 0.5; y < height + step; y += step) {
        const shift = (Math.floor(y / step) % 2) * (step / 2);
        for (let x = shift; x < width + step; x += step) {
          drawSparkle(ctx, x, y, unit * 0.26);
        }
      }
    } else if (type === 'glow') {
      const g1 = ctx.createRadialGradient(width * 0.2, height * 0.18, 0, width * 0.2, height * 0.18, width * 0.65);
      g1.addColorStop(0, hexToRgba(state.bgPatternFg, Math.min(1, opacity * 1.4)));
      g1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const g2 = ctx.createRadialGradient(width * 0.85, height * 0.82, 0, width * 0.85, height * 0.82, width * 0.7);
      g2.addColorStop(0, hexToRgba(state.bgPatternFg, Math.min(1, opacity * 1.2)));
      g2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
  }

  function drawSparkle(ctx, cx, cy, size) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - size);
    ctx.quadraticCurveTo(cx + size * 0.18, cy - size * 0.18, cx + size, cy);
    ctx.quadraticCurveTo(cx + size * 0.18, cy + size * 0.18, cx, cy + size);
    ctx.quadraticCurveTo(cx - size * 0.18, cy + size * 0.18, cx - size, cy);
    ctx.quadraticCurveTo(cx - size * 0.18, cy - size * 0.18, cx, cy - size);
    ctx.closePath();
    ctx.fill();
  }

  function drawImageFrame(ctx, width, height, state, imgEl) {
    const scale = width / 1080;
    let fw = width * (Number(state.frameWidthPct) / 100);
    let fh = height * (Number(state.frameHeightPct) / 100);

    // 如果指定了固定图片框比例（如 1:1 / 3:4 / 4:3 / 9:16 / 16:9 / 2:3），按比例精确计算框尺寸
    const ratioStr = state.frameRatio || 'free';
    if (ratioStr !== 'free' && ratioStr.includes(':')) {
      const [rw, rh] = ratioStr.split(':').map(Number);
      if (rw > 0 && rh > 0) {
        const targetAspect = rw / rh;
        fh = fw / targetAspect;
        const maxH = height * 0.72;
        if (fh > maxH) {
          fh = maxH;
          fw = fh * targetAspect;
        }
        const maxW = width * 0.92;
        if (fw > maxW) {
          fw = maxW;
          fh = fw / targetAspect;
        }
      }
    }

    const fx = (width - fw) / 2;
    const fy = height * (Number(state.frameY) / 100) - fh / 2;
    const radius = Number(state.frameRadius) * scale;
    const borderW = Number(state.frameBorderWidth) * scale;
    const innerPad = state.imageInnerPadding ? Number(state.innerPaddingSize) * scale : 0;

    ctx.save();

    // 框框外阴影 / 霓虹发光
    if (state.frameShadow) {
      ctx.save();
      if (state.framePreset === 'neon') {
        ctx.shadowColor = state.frameBorderColor || '#ff4d79';
        ctx.shadowBlur = 42 * scale;
        ctx.shadowOffsetY = 0;
      } else {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
        ctx.shadowBlur = 38 * scale;
        ctx.shadowOffsetY = 14 * scale;
      }
      roundRectPath(ctx, fx, fy, fw, fh, radius);
      ctx.fillStyle = borderW > 0 ? state.frameBorderColor : state.frameBgColor;
      ctx.fill();
      ctx.restore();
    }

    // 外框填充
    if (borderW > 0) {
      roundRectPath(ctx, fx, fy, fw, fh, radius);
      ctx.fillStyle = state.frameBorderColor;
      ctx.fill();
    }

    // 框内图片区域
    const ix = fx + borderW;
    const iy = fy + borderW;
    const iw = Math.max(10, fw - borderW * 2);
    const ih = Math.max(10, fh - borderW * 2);
    const innerR = Math.max(0, radius - borderW * 0.7);

    ctx.save();
    roundRectPath(ctx, ix, iy, iw, ih, innerR);
    ctx.clip();

    // 框内底色
    ctx.fillStyle = state.frameBgColor;
    ctx.fillRect(ix, iy, iw, ih);

    const contentX = ix + innerPad;
    const contentY = iy + innerPad;
    const contentW = Math.max(10, iw - innerPad * 2);
    const contentH = Math.max(10, ih - innerPad * 2);

    if (imgEl) {
      if (innerPad > 0) {
        ctx.save();
        roundRectPath(ctx, contentX, contentY, contentW, contentH, Math.max(0, innerR - innerPad * 0.5));
        ctx.clip();
        drawImageFit(ctx, imgEl, contentX, contentY, contentW, contentH, state.imageFit);
        ctx.restore();
      } else {
        drawImageFit(ctx, imgEl, contentX, contentY, contentW, contentH, state.imageFit);
      }
    } else {
      // 占位提示
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(ix, iy, iw, ih);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.font = `600 ${Math.round(32 * scale)}px ${FONT_FAMILIES.sans}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('请上传图片或点击「加载示例卡」', ix + iw / 2, iy + ih / 2);
    }

    ctx.restore();
    ctx.restore();
  }

  function measureTextWithSpacing(ctx, text, spacing) {
    if (!text) return 0;
    if (!spacing) return ctx.measureText(text).width;
    const chars = Array.from(text);
    let total = 0;
    for (let i = 0; i < chars.length; i++) {
      total += ctx.measureText(chars[i]).width;
      if (i < chars.length - 1) total += spacing;
    }
    return total;
  }

  function drawTextLineWithSpacing(ctx, text, x, y, spacing, align, mode) {
    const chars = Array.from(text);
    const totalW = measureTextWithSpacing(ctx, text, spacing);
    let curX = x;
    if (align === 'center') curX = x - totalW / 2;
    else if (align === 'right') curX = x - totalW;

    const prevAlign = ctx.textAlign;
    ctx.textAlign = 'left';
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (mode === 'stroke') {
        ctx.strokeText(ch, curX, y);
      } else {
        ctx.fillText(ch, curX, y);
      }
      curX += ctx.measureText(ch).width + spacing;
    }
    ctx.textAlign = prevAlign;
  }

  function drawStyledTextBlock(ctx, width, height, opts) {
    const rawText = (opts.text || '').trim();
    if (!opts.show || !rawText) return;

    const scale = width / 1080;
    const fontSize = Math.round(Number(opts.fontSize) * scale);
    const fontFamily = FONT_FAMILIES[opts.fontKey] || FONT_FAMILIES.sans;
    const fontWeight = opts.fontWeight || '700';
    const letterSpacing = (Number(opts.letterSpacing) || 0) * scale;
    const lineHeight = fontSize * (Number(opts.lineHeight) || 1.25);
    const align = opts.align || 'center';
    const centerY = height * (Number(opts.yPct) / 100);
    const lines = rawText.split(/\r?\n/);

    ctx.save();
    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    let maxLineWidth = 0;
    for (const line of lines) {
      const w = measureTextWithSpacing(ctx, line, letterSpacing);
      if (w > maxLineWidth) maxLineWidth = w;
    }

    const totalTextHeight = lines.length * lineHeight;
    const blockTop = centerY - totalTextHeight / 2;

    const marginX = width * 0.08;
    let anchorX = width / 2;
    if (align === 'left') anchorX = marginX + (opts.boxEnabled ? Number(opts.boxPadX) * scale : 0);
    if (align === 'right') anchorX = width - marginX - (opts.boxEnabled ? Number(opts.boxPadX) * scale : 0);

    // 方框背景
    if (opts.boxEnabled) {
      const padX = Number(opts.boxPadX) * scale;
      const padY = Number(opts.boxPadY) * scale;
      const boxRadius = Number(opts.boxRadius) * scale;
      const boxW = Math.min(width - width * 0.08, maxLineWidth + padX * 2);
      const boxH = totalTextHeight + padY * 2 - (lineHeight - fontSize) * 0.35;
      let boxX = (width - boxW) / 2;
      if (align === 'left') boxX = marginX;
      else if (align === 'right') boxX = width - marginX - boxW;
      const boxY = centerY - boxH / 2;

      ctx.save();
      roundRectPath(ctx, boxX, boxY, boxW, boxH, boxRadius);
      ctx.fillStyle = hexToRgba(opts.boxColor, Number(opts.boxOpacity) / 100);
      ctx.fill();

      const bw = Number(opts.boxBorderWidth || 0) * scale;
      if (bw > 0) {
        ctx.lineWidth = bw;
        ctx.strokeStyle = opts.boxBorderColor || '#ffffff';
        ctx.stroke();
      }
      ctx.restore();
    }

    // 文字阴影
    if (opts.shadow) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
      ctx.shadowBlur = 12 * scale;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 4 * scale;
    }

    // 描边
    if (opts.stroke && Number(opts.strokeWidth) > 0) {
      ctx.strokeStyle = opts.strokeColor || '#000000';
      ctx.lineWidth = Number(opts.strokeWidth) * scale;
      lines.forEach((line, i) => {
        const y = blockTop + lineHeight * (i + 0.5);
        if (letterSpacing !== 0) {
          drawTextLineWithSpacing(ctx, line, anchorX, y, letterSpacing, align, 'stroke');
        } else {
          ctx.textAlign = align;
          ctx.strokeText(line, anchorX, y);
        }
      });
    }

    // 填充文字
    ctx.fillStyle = opts.color || '#ffffff';
    lines.forEach((line, i) => {
      const y = blockTop + lineHeight * (i + 0.5);
      if (letterSpacing !== 0) {
        drawTextLineWithSpacing(ctx, line, anchorX, y, letterSpacing, align, 'fill');
      } else {
        ctx.textAlign = align;
        ctx.fillText(line, anchorX, y);
      }
    });

    ctx.restore();
  }

  function renderFrame(ctx, width, height, state, currentImageEl, bgImageEl) {
    ctx.clearRect(0, 0, width, height);
    drawBackground(ctx, width, height, state, bgImageEl);
    drawImageFrame(ctx, width, height, state, currentImageEl);

    // 顶部标题
    drawStyledTextBlock(ctx, width, height, {
      show: state.showTitle,
      text: state.titleText,
      fontKey: state.titleFont,
      fontSize: state.titleSize,
      fontWeight: state.titleWeight,
      color: state.titleColor,
      letterSpacing: state.titleLetterSpacing,
      lineHeight: state.titleLineHeight,
      align: state.titleAlign,
      yPct: state.titleY,
      stroke: state.titleStroke,
      strokeColor: state.titleStrokeColor,
      strokeWidth: state.titleStrokeWidth,
      shadow: state.titleShadow,
      boxEnabled: state.titleBox,
      boxColor: state.titleBoxColor,
      boxOpacity: state.titleBoxOpacity,
      boxPadX: state.titleBoxPadX,
      boxPadY: state.titleBoxPadY,
      boxRadius: state.titleBoxRadius,
      boxBorderWidth: state.titleBoxBorderWidth,
      boxBorderColor: state.titleBoxBorderColor,
    });

    // 底部语
    drawStyledTextBlock(ctx, width, height, {
      show: state.showFooter,
      text: state.footerText,
      fontKey: state.footerFont,
      fontSize: state.footerSize,
      fontWeight: '600',
      color: state.footerColor,
      letterSpacing: 1,
      lineHeight: 1.3,
      align: 'center',
      yPct: state.footerY,
      stroke: false,
      shadow: !state.footerBox,
      boxEnabled: state.footerBox,
      boxColor: state.footerBoxColor,
      boxOpacity: state.footerBoxOpacity,
      boxPadX: 30,
      boxPadY: 14,
      boxRadius: 99,
      boxBorderWidth: 0,
    });
  }

  /**
   * 内置生成一组精美的抽卡示例图，无需网络即可预览 1 秒 30 张效果
   */
  const SAMPLE_CARDS = [
    { badge: 'SSR', title: '大吉', sub: '今天做什么都会顺顺利利', c1: '#ff6b8b', c2: '#ffb86c', icon: '★' },
    { badge: 'UR', title: '欧气爆棚', sub: '抽卡必出金 · 好运挡不住', c1: '#7c5cff', c2: '#ff6ec7', icon: '✦' },
    { badge: 'SSR', title: '暴富签', sub: '偏财正财一起朝你跑来', c1: '#f59e0b', c2: '#ef4444', icon: '¥' },
    { badge: 'SR', title: '心想事成', sub: '期待已久的好消息正在路上', c1: '#06b6d4', c2: '#3b82f6', icon: '♡' },
    { badge: 'SSR', title: '快乐加倍', sub: '烦恼清零 · 今天只管开心', c1: '#10b981', c2: '#34d399', icon: '☺' },
    { badge: 'UR', title: '灵感涌现', sub: '好点子一个接一个冒出来', c1: '#8b5cf6', c2: '#06b6d4', icon: '⚡' },
    { badge: 'SR', title: '摸鱼自由', sub: '效率拉满 · 准点下班享受', c1: '#ec4899', c2: '#f43f5e', icon: '♪' },
    { badge: 'SSR', title: '桃花盛开', sub: '会遇到让你开心微笑的人', c1: '#fb7185', c2: '#c084fc', icon: '❀' },
  ];

  async function generateSampleImages() {
    const results = [];
    for (let i = 0; i < SAMPLE_CARDS.length; i++) {
      const card = SAMPLE_CARDS[i];
      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 960;
      const ctx = canvas.getContext('2d');

      const grad = ctx.createLinearGradient(0, 0, 720, 960);
      grad.addColorStop(0, card.c1);
      grad.addColorStop(1, card.c2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 720, 960);

      // 装饰圆环
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.arc(360, 400, 260, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(360, 400, 190, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 4;
      ctx.stroke();

      // 内框
      roundRectPath(ctx, 42, 42, 636, 876, 36);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 4;
      ctx.stroke();

      // 稀有度角标
      roundRectPath(ctx, 290, 86, 140, 52, 26);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 28px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(card.badge, 360, 113);

      // 主符号
      ctx.font = '700 180px system-ui, "Microsoft YaHei", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0,0,0,0.18)';
      ctx.shadowBlur = 20;
      ctx.fillText(card.icon, 360, 405);

      // 标题
      ctx.font = '800 92px "Microsoft YaHei", "PingFang SC", sans-serif';
      ctx.fillText(card.title, 360, 670);

      // 副标题
      ctx.shadowBlur = 0;
      ctx.font = '600 34px "Microsoft YaHei", "PingFang SC", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fillText(card.sub, 360, 775);

      // 编号
      ctx.font = '600 24px ui-monospace, monospace';
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.fillText(`NO.0${i + 1}`, 360, 862);

      const dataUrl = canvas.toDataURL('image/png');
      const img = await loadImage(dataUrl);
      results.push({
        id: `sample-${Date.now()}-${i}`,
        name: `${card.badge}_${card.title}.png`,
        src: dataUrl,
        originalSrc: dataUrl,
        isSample: true,
        img,
      });
    }
    return results;
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('图片加载失败'));
      img.src = src;
    });
  }

  global.CardRenderer = {
    getDimensions,
    renderFrame,
    generateSampleImages,
    loadImage,
  };
})(window);
