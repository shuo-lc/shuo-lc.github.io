(() => {
  const $ = id => document.getElementById(id);
  const names = new Intl.Collator("zh-CN", { numeric: true, sensitivity: "base" });
  const byName = (a, b) => names.compare(a.name, b.name);
  const maxCount = 1024;
  const frames = [];
  let active = 0, layout = null, job = null, dragged = null;
  let movie = false, timer = null, cursor = 0;
  let customWidth = false, customHeight = false;
  $("save").hidden = typeof window.showSaveFilePicker !== "function" || !window.isSecureContext;

  function message(text = "", error = false) {
    $("message").textContent = text;
    $("message").hidden = !text;
    $("message").classList.toggle("error", error);
  }

  function start(label) {
    pause();
    message();
    job = new AbortController();
    $("editor").inert = true;
    $("drop").hidden = true;
    $("operation").hidden = false;
    $("stage").textContent = label;
    $("progress-bar").removeAttribute("value");
    $("cancel").disabled = false;
    $("operation").scrollIntoView({ block: "nearest" });
    return job.signal;
  }

  function progress(label, done, total) {
    $("stage").textContent = `${label} · ${done} / ${total}`;
    $("progress-bar").max = total;
    $("progress-bar").value = done;
  }

  function finish() {
    job = null;
    $("operation").hidden = true;
    $("editor").inert = false;
    $("editor").hidden = !frames.length;
    $("drop").hidden = !!frames.length;
    if (frames.length) reveal();
  }

  $("cancel").onclick = () => {
    job?.abort();
    $("cancel").disabled = true;
  };

  function defaults() {
    $("arrange").value = "auto";
    $("gap").value = $("margin").value = 0;
    $("transparent").checked = $("color").disabled = true;
    $("color").value = "#ffffff";
    customWidth = customHeight = false;
    autoSize();
  }

  function autoSize() {
    const count = frames.length;
    if (!count) return;
    const mode = $("arrange").value;
    if (mode === "auto") $("columns").value = Math.ceil(count / Math.floor(Math.sqrt(count)));
    if (mode === "row") $("columns").value = count;
    if (mode === "column") $("columns").value = 1;
    if (!customWidth) $("cell-width").value = Math.max(...frames.map(f => f.width));
    if (!customHeight) $("cell-height").value = Math.max(...frames.map(f => f.height));
  }

  function paint() {
    if (!layout) return;
    const index = timer === null ? active : cursor;
    SheetAtlas.preview($("preview"), layout, frames, index, movie, $("guides").checked);
    $("counter").textContent = `${index + 1} / ${frames.length}`;
  }

  function configure() {
    if (!frames.length) return;
    const bad = $("fields").querySelector("input:invalid");
    layout = null;
    try {
      if (bad) throw new Error(`请为${bad.parentElement.textContent.trim()}输入 ${bad.min} 到 ${bad.max} 之间的整数。`);
      layout = SheetAtlas.arrange(frames, {
        columns: $("columns").valueAsNumber, cellWidth: $("cell-width").valueAsNumber,
        cellHeight: $("cell-height").valueAsNumber, gap: $("gap").valueAsNumber,
        margin: $("margin").valueAsNumber, background: $("transparent").checked ? null : $("color").value
      });
    } catch (error) {
      pause();
      $("invalid").textContent = error.message;
    }
    $("invalid").hidden = !!layout;
    $("preview").hidden = !layout;
    for (const id of ["export", "save", "json"]) $(id).disabled = !layout;
    for (const id of ["play", "previous", "next"]) $(id).disabled = !layout || frames.length < 2;
    $("dimensions").textContent = layout ? `${layout.width} × ${layout.height} px` : "";
    if (!layout) {
      $("layout").textContent = $("fit").textContent = "";
      return;
    }
    const empty = layout.rows * layout.columns - frames.length;
    $("layout").textContent = `${layout.columns} 列 × ${layout.rows} 行` + (empty ? ` · 末尾空 ${empty} 格` : "");
    const shrunk = layout.frames.filter(f => f.content.w < f.sourceSize.w || f.content.h < f.sourceSize.h).length;
    $("fit").textContent = shrunk ? `${shrunk} 张图片将等比缩小，其余保持原尺寸。` : "原尺寸居中排列，保留完整画面。";
    paint();
  }

  function reveal() {
    const strip = $("strip"), item = strip.children[active];
    if (!item) return;
    const x = item.offsetLeft;
    if (x < strip.scrollLeft) strip.scrollLeft = x - 4;
    if (x + item.offsetWidth > strip.scrollLeft + strip.clientWidth) {
      strip.scrollLeft = x + item.offsetWidth - strip.clientWidth + 4;
    }
  }

  function selection() {
    const strip = $("strip");
    strip.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
    strip.children[active].setAttribute("aria-pressed", "true");
    const frame = frames[active];
    $("selected").textContent = `${active + 1}. ${frame.name} · ${frame.width} × ${frame.height} px`;
    $("earlier").disabled = active === 0;
    $("later").disabled = active === frames.length - 1;
    reveal();
  }

  function rebuild() {
    const cards = frames.map((frame, index) => {
      const button = document.createElement("button");
      button.draggable = true;
      button.dataset.index = index;
      button.title = frame.name;
      button.setAttribute("aria-label", `第 ${index + 1} 帧，${frame.name}`);
      button.setAttribute("aria-pressed", "false");
      frame.thumb.className = "checker";
      button.append(frame.thumb, String(index + 1).padStart(2, "0"));
      button.onclick = () => select(index);
      return button;
    });
    $("strip").replaceChildren(...cards);
    $("total").textContent = `${frames.length} 张`;
    $("reverse").disabled = $("sort").disabled = frames.length < 2;
    selection();
    autoSize();
    configure();
  }

  function pause() {
    if (timer === null) return;
    clearInterval(timer);
    timer = null;
    active = cursor;
    $("play").textContent = "播放";
    selection();
  }

  function play() {
    if (!layout || !movie || frames.length < 2 || job) return;
    cursor = active;
    $("play").textContent = "暂停";
    timer = setInterval(() => {
      cursor = (cursor + 1) % frames.length;
      paint();
    }, 1000 / Number($("fps").value));
  }

  function mode(single) {
    pause();
    movie = single;
    $("grid-view").setAttribute("aria-pressed", String(!single));
    $("motion-view").setAttribute("aria-pressed", String(single));
    $("preview").setAttribute("aria-label", single ? "单帧动画预览" : "图集预览");
    $("grid-tools").hidden = single;
    $("player").hidden = !single;
    paint();
    if (single) play();
  }

  function select(index) {
    pause();
    active = index;
    selection();
    paint();
  }

  function clear() {
    pause();
    frames.length = 0;
    active = 0;
    layout = null;
    mode(false);
    $("strip").replaceChildren();
    $("preview").width = 1;
    $("selected").textContent = "";
    $("name").value = "spritesheet";
    $("guides").checked = true;
    message();
    finish();
    $("pick").focus();
  }

  async function add(files) {
    if (job || !files.length) return;
    if (frames.length + files.length > maxCount) {
      message(`最多导入 ${maxCount} 张图片，还可添加 ${maxCount - frames.length} 张。`, true);
      $("message").scrollIntoView({ block: "nearest" });
      return;
    }
    const signal = start("正在读取图片");
    const batch = [], failed = [];
    try {
      for (const file of files.sort(byName)) {
        signal.throwIfAborted();
        const n = frames.length + batch.length;
        try {
          batch.push(await SheetAtlas.read(file, n < 32 ? 512 : n < 128 ? 256 : 144));
        } catch {
          failed.push(file.name);
        }
        progress("正在读取图片", batch.length + failed.length, files.length);
      }
      signal.throwIfAborted();
      if (batch.length) {
        const first = !frames.length;
        frames.push(...batch);
        if (first) defaults();
        rebuild();
      }
      if (failed.length) {
        const list = failed.slice(0, 3).join("、") + (failed.length > 3 ? "…" : "");
        message(`跳过 ${failed.length} 个无法读取的文件（${list}）。请选择有效的 PNG、JPG 或 WebP 图片。`, true);
      }
    } catch (error) {
      message(signal.aborted ? "已取消导入。" : "读取失败，请分批添加图片。", !signal.aborted);
    } finally {
      finish();
    }
  }

  function move(from, to) {
    if (from === to || to < 0 || to >= frames.length) return;
    pause();
    frames.splice(to, 0, frames.splice(from, 1)[0]);
    active = to;
    rebuild();
  }

  function reorder(sort) {
    pause();
    const keep = frames[active];
    if (sort) frames.sort(byName);
    else frames.reverse();
    active = frames.indexOf(keep);
    rebuild();
  }

  function download(blob, filename) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  }

  async function save(kind) {
    if (job || !layout) return;
    let base = $("name").value.trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_")
      .replace(/\.(png|json)$/i, "").replace(/^\.+|[. ]+$/g, "") || "spritesheet";
    if (/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(base)) base = "_" + base;
    const filename = base + ".png";
    if (kind === "json") {
      const data = JSON.stringify({ image: filename, ...layout }, null, 2);
      download(new Blob([data], { type: "application/json" }), base + ".json");
      return;
    }
    const signal = start(kind === "save" ? "请选择保存位置" : "正在合成图集");
    try {
      const target = kind === "save" ? await window.showSaveFilePicker({
        suggestedName: filename, types: [{ description: "PNG 图集", accept: { "image/png": [".png"] } }]
      }) : null;
      const png = await SheetAtlas.exportPng(layout, frames, signal, (n, total) => progress("正在合成图集", n, total));
      signal.throwIfAborted();
      if (target) {
        $("cancel").disabled = true;
        const writer = await target.createWritable();
        try {
          await writer.write(png);
          await writer.close();
        } catch (error) {
          await writer.abort().catch(() => {});
          throw error;
        }
        message(`已保存 ${target.name}。`);
      } else {
        download(png, filename);
        message(`已发起 ${filename} 的下载，图集尺寸为 ${layout.width} × ${layout.height} px。`);
      }
    } catch (error) {
      const cancelled = error.name === "AbortError" || signal.aborted;
      const reason = error.constructor === Error ? error.message :
        kind === "save" ? "无法写入该位置，请检查权限或使用“下载 PNG 图集”。" : "读取原图或合成失败，请尝试重新导入或减小单帧尺寸。";
      message(cancelled ? "已取消导出。" : reason, !cancelled);
    } finally {
      finish();
    }
  }

  $("pick").onclick = $("add").onclick = () => $("files").click();
  $("files").onchange = event => {
    add(Array.from(event.target.files));
    event.target.value = "";
  };
  $("clear").onclick = clear;
  $("sort").onclick = () => reorder(true);
  $("reverse").onclick = () => reorder(false);
  $("earlier").onclick = () => move(active, active - 1);
  $("later").onclick = () => move(active, active + 1);
  $("remove").onclick = () => {
    const target = active;
    pause();
    frames.splice(target, 1);
    if (!frames.length) return clear();
    active = Math.min(target, frames.length - 1);
    rebuild();
  };
  $("fields").oninput = event => {
    if (event.target.id === "columns") $("arrange").value = "custom";
    if (event.target.id === "cell-width") customWidth = true;
    if (event.target.id === "cell-height") customHeight = true;
    if (event.target.id === "arrange") autoSize();
    configure();
  };
  $("transparent").onchange = () => {
    $("color").disabled = $("transparent").checked;
    configure();
  };
  $("color").oninput = configure;
  $("restore").onclick = () => { defaults(); configure(); };
  $("grid-view").onclick = () => mode(false);
  $("motion-view").onclick = () => mode(true);
  $("guides").onchange = paint;
  $("play").onclick = () => timer === null ? play() : pause();
  $("previous").onclick = () => { pause(); select((active + frames.length - 1) % frames.length); };
  $("next").onclick = () => { pause(); select((active + 1) % frames.length); };
  $("fps").onchange = () => { if (timer !== null) { pause(); play(); } };
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  $("preview").onclick = event => {
    if (!layout || movie) return;
    const rect = $("preview").getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width * layout.width;
    const y = (event.clientY - rect.top) / rect.height * layout.height;
    const i = layout.frames.findIndex(({ frame: f }) => x >= f.x && x < f.x + f.w && y >= f.y && y < f.y + f.h);
    if (i >= 0) select(i);
  };
  $("strip").ondragstart = event => {
    const item = event.target.closest("button");
    if (!item) return;
    pause();
    dragged = Number(item.dataset.index);
    event.dataTransfer.setData("text/plain", item.dataset.index);
    event.dataTransfer.effectAllowed = "move";
  };
  function endDrag() {
    $("strip").querySelector(".target")?.classList.remove("target");
    $("main").classList.remove("dragging");
    dragged = null;
  }
  document.addEventListener("dragover", event => {
    if (dragged !== null) {
      const item = event.target.closest("#strip button");
      $("strip").querySelector(".target")?.classList.remove("target");
      if (item) {
        event.preventDefault();
        item.classList.add("target");
      }
    } else if (event.dataTransfer.types.includes("Files")) {
      event.preventDefault();
      if (!job) $("main").classList.add("dragging");
    }
  });
  document.addEventListener("dragleave", event => {
    if (!event.relatedTarget) $("main").classList.remove("dragging");
  });
  document.addEventListener("dragend", endDrag);
  document.addEventListener("drop", event => {
    event.preventDefault();
    const item = event.target.closest("#strip button");
    if (dragged !== null && item) move(dragged, Number(item.dataset.index));
    else if (event.dataTransfer.files.length) add(Array.from(event.dataTransfer.files));
    endDrag();
  });
  for (const id of ["save", "export", "json"]) $(id).onclick = () => save(id);

  // The example is generated locally and goes through the same import path.
  for (let i = 0; i < 8; i++) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 192;
    const ctx = canvas.getContext("2d");
    const t = i / 8, lift = 4 * t * (1 - t);
    const squeeze = i === 0 ? .72 : 1;
    ctx.fillStyle = `rgba(54,44,26,${.22 - lift * .14})`;
    ctx.beginPath();
    ctx.ellipse(96, 171, 43 - lift * 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(96, 171 - 38 * squeeze - 85 * lift);
    ctx.scale(1 / Math.sqrt(squeeze), squeeze);
    ctx.rotate(t * Math.PI * 2 - .35);
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#246959";
    ctx.fillRect(-38, -38, 76, 76);
    ctx.fillStyle = "#f6e2ad";
    ctx.fillRect(-38, -13, 76, 13);
    ctx.fillStyle = "#ea773c";
    ctx.fillRect(-38, 0, 76, 26);
    $("sample").append(canvas);
  }
  $("demo").onclick = async () => {
    const files = await Promise.all(Array.from($("sample").children, async (canvas, i) => {
      const png = await SheetAtlas.toBlob(canvas);
      return new File([png], `ball_${i + 1}.png`, { type: "image/png" });
    }));
    if (!frames.length) add(files);
  };
})();
