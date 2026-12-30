// Read GIF blocks, letting the browser decode each LZW image independently.
const GifReader = (() => {
  const invalid = () => new Error("GIF 数据不完整或已损坏，请换一个文件。");

  function parse(data) {
    if (!/^GIF8[79]a$/.test(String.fromCharCode(...data.subarray(0, 6)))) {
      throw new Error("请选择 GIF 格式的图片。");
    }
    let pos = 6;
    function take(n) {
      if (pos + n > data.length) throw invalid();
      pos += n;
      return data.subarray(pos - n, pos);
    }
    function byte() {
      if (pos >= data.length) throw invalid();
      return data[pos++];
    }
    const word = () => byte() + 256 * byte();
    const colors = flags => flags & 128 ? take(6 << (flags & 7)) : null;
    function skipBlocks() {
      let length;
      while ((length = byte())) {
        pos += length;
        if (pos >= data.length) throw invalid();
      }
    }

    const width = word(), height = word();
    if (!width || !height) throw invalid();
    if (width > 16384 || height > 16384 || width * height > 16777216) {
      throw new Error("画面尺寸过大，请使用不超过 16,777,216 像素且单边不超过 16,384 像素的 GIF。");
    }
    const flags = byte(), background = byte();
    byte(); // Pixel aspect ratio
    const globalTable = colors(flags);
    const bg = globalTable?.subarray(background * 3, background * 3 + 3);
    const frames = [];
    let control = {};
    while (pos < data.length) {
      const marker = byte();
      if (marker === 0x3b) break;
      if (marker === 0) continue;
      if (marker === 0x21) {
        const extension = byte();
        if (extension === 0xf9) {
          if (byte() !== 4) throw invalid();
          const packed = byte(), delay = word() * 10, index = byte();
          if (byte() !== 0) throw invalid();
          control = { delay, disposal: (packed >> 2) & 7, transparent: packed & 1 ? index : null };
        } else {
          skipBlocks();
          if (extension === 1) control = {};
        }
        continue;
      }
      if (marker !== 0x2c) throw invalid();
      const x = word(), y = word(), w = word(), h = word(), packed = byte();
      const table = colors(packed) || globalTable;
      if (!table || !w || !h || x + w > width || y + h > height) throw invalid();
      const start = pos;
      const codeSize = byte();
      if (codeSize < 1 || codeSize > 8) throw invalid();
      skipBlocks();
      if (pos - start < 4) throw invalid();
      frames.push({ x, y, w, h, table, interlace: packed & 64, pixels: data.subarray(start, pos), ...control });
      if (frames.length > 5000) throw new Error("帧数过多，请选择不超过 5,000 帧的 GIF。");
      control = {};
    }
    if (!frames.length) throw invalid();
    return { width, height, frames, background: bg?.length === 3 ? `rgb(${bg.join(",")})` : null };
  }

  async function decodePatch({ w, h, table, transparent, interlace, pixels }) {
    // Give the patch its own logical screen and palette. Offsets and disposal
    // belong to the full-size canvas, never to this single-image GIF.
    const size = [w & 255, w >> 8, h & 255, h >> 8];
    const tableBits = Math.log2(table.length / 3) - 1;
    const blob = new Blob([
      "GIF89a", Uint8Array.of(...size, 0xf0 | tableBits, 0, 0), table,
      Uint8Array.of(0x21, 0xf9, 4, transparent == null ? 0 : 1, 0, 0, transparent ?? 0, 0),
      Uint8Array.of(0x2c, 0, 0, 0, 0, ...size, interlace), pixels, Uint8Array.of(0x3b)
    ], { type: "image/gif" });
    try {
      if (window.createImageBitmap) return await createImageBitmap(blob);
      const img = new Image();
      img.src = URL.createObjectURL(blob);
      try {
        await img.decode();
        return img;
      } finally {
        URL.revokeObjectURL(img.src);
      }
    } catch {
      throw invalid();
    }
  }

  async function split(file, signal, progress) {
    if (file.size > 100 * 1024 * 1024) throw new Error("文件超过 100 MB，请选择较小的 GIF。");
    const gif = parse(new Uint8Array(await file.arrayBuffer()));
    const { width, height, background } = gif;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const thumb = document.createElement("canvas");
    const scale = Math.min(180 / width, 120 / height, 1);
    thumb.width = Math.max(1, Math.round(width * scale));
    thumb.height = Math.max(1, Math.round(height * scale));
    const mini = thumb.getContext("2d");
    mini.globalCompositeOperation = "copy";
    const frames = [];
    let bytes = 0;
    if (background && gif.frames[0].transparent == null) {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, height);
    }
    progress(0, gif.frames.length);
    for (const frame of gif.frames) {
      signal.throwIfAborted();
      const { x, y, w, h, disposal, transparent, delay = 0 } = frame;
      const before = disposal === 3 ? ctx.getImageData(x, y, w, h) : null;
      const patch = await decodePatch(frame);
      ctx.drawImage(patch, x, y);
      patch.close?.();
      const png = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
      if (!png) throw new Error("无法生成 PNG，请尝试尺寸较小的 GIF。");
      bytes += png.size;
      if (bytes > 1024 ** 3) throw new Error("拆帧结果超过 1 GB，请使用较短或较小的 GIF。");
      mini.drawImage(canvas, 0, 0, thumb.width, thumb.height);
      frames.push({ png, delay, thumbnail: thumb.toDataURL() });
      progress(frames.length, gif.frames.length);

      // Apply disposal only after the displayed frame has been exported.
      if (disposal === 2) {
        if (transparent != null || !background) ctx.clearRect(x, y, w, h);
        else {
          ctx.fillStyle = background;
          ctx.fillRect(x, y, w, h);
        }
      } else if (before) {
        ctx.putImageData(before, x, y);
      }
    }
    signal.throwIfAborted();
    return { width, height, frames };
  }

  return { split };
})();
