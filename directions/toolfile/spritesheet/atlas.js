// All dimensions in the layout are pixels in the exported PNG.
const SheetAtlas = (() => {
  const maxSide = 16384;
  const maxArea = 8192 * 8192;

  function arrange(frames, { columns, cellWidth, cellHeight, gap, margin, background }) {
    const rows = Math.ceil(frames.length / columns);
    const width = columns * cellWidth + (columns - 1) * gap + 2 * margin;
    const height = rows * cellHeight + (rows - 1) * gap + 2 * margin;
    if (width > maxSide || height > maxSide || width * height > maxArea) {
      throw new Error(`图集过大（${width} × ${height} px）。请减小单帧尺寸、调整列数或分批合成。`);
    }
    const cells = frames.map(({ name, width, height }, index) => {
      const x = margin + index % columns * (cellWidth + gap);
      const y = margin + Math.floor(index / columns) * (cellHeight + gap);
      const scale = Math.min(cellWidth / width, cellHeight / height, 1);
      const w = Math.max(1, Math.round(width * scale));
      const h = Math.max(1, Math.round(height * scale));
      return {
        name, index,
        frame: { x, y, w: cellWidth, h: cellHeight },
        sourceSize: { w: width, h: height },
        content: { x: x + Math.floor((cellWidth - w) / 2), y: y + Math.floor((cellHeight - h) / 2), w, h }
      };
    });
    return { width, height, columns, rows, cellWidth, cellHeight, gap, margin, background, frames: cells };
  }

  async function decode(file) {
    if (window.createImageBitmap) return createImageBitmap(file);
    const image = new Image();
    image.src = URL.createObjectURL(file);
    try {
      await image.decode();
      return image;
    } finally {
      URL.revokeObjectURL(image.src);
    }
  }

  function makeCanvas(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  async function read(file, maxPreviewSide) {
    const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const matches = (text, offset = 0) => String.fromCharCode(...head.slice(offset, offset + text.length)) === text;
    if (!matches("\x89PNG\r\n\x1a\n") && !matches("\xff\xd8\xff") && !(matches("RIFF") && matches("WEBP", 8))) {
      throw new Error("仅支持 PNG、JPG 和 WebP 图片。");
    }
    const source = await decode(file);
    try {
      const { width, height } = source;
      if (!width || !height) throw new Error("图片没有有效尺寸。");
      const scale = Math.min(1, maxPreviewSide / Math.max(width, height));
      const thumb = makeCanvas(Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)));
      const ctx = thumb.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(source, 0, 0, thumb.width, thumb.height);
      return { name: file.name, file, width, height, thumb };
    } finally {
      source.close?.();
    }
  }

  function clear(ctx, color) {
    const { width, height } = ctx.canvas;
    if (color) {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, width, height);
    } else {
      ctx.clearRect(0, 0, width, height);
    }
  }

  // Scale only the preview. Derive guides and drawing positions from
  // the same rectangles used for the JSON and the full-resolution PNG.
  function preview(canvas, layout, frames, index, single, guides) {
    const width = single ? layout.cellWidth : layout.width;
    const height = single ? layout.cellHeight : layout.height;
    const ratio = Math.min(1500 / width, 1000 / height);
    const w = Math.max(1, Math.round(width * ratio)), h = Math.max(1, Math.round(height * ratio));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    clear(ctx, layout.background);
    ctx.save();
    ctx.scale(w / width, h / height);
    ctx.imageSmoothingEnabled = ratio < 1 || Math.max(layout.cellWidth, layout.cellHeight) > 128;
    const cells = single ? [layout.frames[index]] : layout.frames;
    for (const { content, frame, index: i } of cells) {
      const x = content.x - (single ? frame.x : 0);
      const y = content.y - (single ? frame.y : 0);
      ctx.drawImage(frames[i].thumb, x, y, content.w, content.h);
    }
    if (!single && guides) {
      const unit = 1 / Math.min(w / width, h / height);
      ctx.lineWidth = 2 * unit;
      ctx.strokeStyle = "rgba(92, 87, 76, .35)";
      for (const { frame } of cells) ctx.strokeRect(frame.x, frame.y, frame.w, frame.h);
      const frame = cells[index].frame;
      const line = Math.min(5 * unit, frame.w / 3, frame.h / 3);
      ctx.lineWidth = line;
      ctx.strokeStyle = "#e47432";
      ctx.strokeRect(frame.x + line / 2, frame.y + line / 2, frame.w - line, frame.h - line);
    }
    ctx.restore();
  }

  const toBlob = canvas => new Promise((resolve, reject) => canvas.toBlob(blob => {
    if (blob) resolve(blob);
    else reject(new Error("设备无法生成此尺寸的 PNG，请缩小单帧尺寸。"));
  }, "image/png"));

  async function exportPng(layout, frames, signal, progress) {
    const canvas = makeCanvas(layout.width, layout.height);
    try {
      const ctx = canvas.getContext("2d");
      if (!ctx || ctx.isContextLost?.()) throw new Error("画布不可用，请缩小单帧尺寸。");
      clear(ctx, layout.background);
      ctx.imageSmoothingQuality = "high";
      for (const { index, content } of layout.frames) {
        signal.throwIfAborted();
        const source = await decode(frames[index].file);
        try {
          ctx.drawImage(source, content.x, content.y, content.w, content.h);
        } finally {
          source.close?.();
        }
        progress(index + 1, frames.length);
      }
      signal.throwIfAborted();
      if (ctx.isContextLost?.()) throw new Error("画布内存不足，请缩小单帧尺寸。");
      return await toBlob(canvas);
    } finally {
      canvas.width = canvas.height = 0;
    }
  }

  return { arrange, read, preview, exportPng, toBlob };
})();
