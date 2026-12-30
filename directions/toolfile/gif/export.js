const FrameExport = (() => {
  function download(blob, name) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  }

  async function createFolder(parent, base) {
    for (let i = 1; i <= 999; i++) {
      const name = i === 1 ? base : `${base}_${i}`;
      try {
        await parent.getDirectoryHandle(name);
      } catch (error) {
        if (error.name === "NotFoundError") return parent.getDirectoryHandle(name, { create: true });
        if (error.name !== "TypeMismatchError") throw error;
      }
    }
    throw new Error("同名文件夹过多，请更换文件名前缀。");
  }

  async function folder(parent, base, items, signal, progress) {
    signal.throwIfAborted();
    const dir = await createFolder(parent, base);
    let saved = 0;
    progress(saved, items.length, dir.name);
    for (const { name, png } of items) {
      signal.throwIfAborted();
      const file = await dir.getFileHandle(name, { create: true });
      const stream = await file.createWritable();
      try {
        await stream.write(png);
        await stream.close();
      } catch (error) {
        await stream.abort().catch(() => {});
        throw error;
      }
      progress(++saved, items.length, dir.name);
    }
    return dir.name;
  }

  // PNG is already compressed. Store the original blobs directly in ZIP32
  // and read only one image at a time to compute its checksum.
  const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
    for (let bit = 0; bit < 8; bit++) {
      value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0);
    }
    return value;
  });
  async function crc32(blob) {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[i]) & 255];
    return (crc ^ 0xffffffff) >>> 0;
  }

  async function zip(items, signal, progress) {
    const encoder = new TextEncoder();
    const now = new Date();
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const files = [], entries = [];
    let offset = 0, centralSize = 0, count = 0;
    progress(0, items.length);
    for (const { name, png } of items) {
      signal.throwIfAborted();
      const path = encoder.encode(name);
      const local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true);
      local.setUint16(4, 20, true);
      local.setUint16(6, 0x0800, true); // UTF-8
      local.setUint16(10, time, true);
      local.setUint16(12, date, true);
      local.setUint32(14, await crc32(png), true);
      local.setUint32(18, png.size, true);
      local.setUint32(22, png.size, true);
      local.setUint16(26, path.length, true);
      files.push(local, path, png);

      const entry = new DataView(new ArrayBuffer(46));
      entry.setUint32(0, 0x02014b50, true);
      entry.setUint16(4, 20, true);
      new Uint8Array(entry.buffer, 6, 26).set(new Uint8Array(local.buffer, 4));
      entry.setUint32(42, offset, true);
      entries.push(entry, path);
      offset += local.byteLength + path.length + png.size;
      centralSize += entry.byteLength + path.length;
      progress(++count, items.length);
    }
    signal.throwIfAborted();
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, count, true);
    end.setUint16(10, count, true);
    end.setUint32(12, centralSize, true);
    end.setUint32(16, offset, true);
    return new Blob([...files, ...entries, end], { type: "application/zip" });
  }
  return { download, folder, zip };
})();
