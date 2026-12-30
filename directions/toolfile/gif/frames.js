(() => {
  const el = id => document.getElementById(id);
  const groupSize = 8;
  const preview = new Image();
  preview.id = "preview";
  let frames = [], current = 1, group = -1, job = null;
  const canPick = typeof window.showDirectoryPicker === "function" && window.isSecureContext;
  el("folder").hidden = !canPick;
  if (!canPick) {
    el("zip").className = "primary";
    el("tip").textContent = "当前浏览器无法直接选择文件夹。下载 ZIP 后，解压到想保存的位置。";
  }

  function tell(message = "", error = false) {
    el("message").hidden = !message;
    el("message").classList.toggle("error", error);
    el("message").textContent = message;
  }

  function begin(label) {
    job = new AbortController();
    tell();
    el("drop").hidden = true;
    el("result").inert = true;
    el("operation").hidden = false;
    el("stage").textContent = label;
    el("bar").removeAttribute("value");
    el("cancel").disabled = false;
    el("operation").scrollIntoView({ block: "nearest" });
    return job.signal;
  }

  function update(label, value, total) {
    el("stage").textContent = `${label} · ${value} / ${total}`;
    el("bar").max = total;
    el("bar").value = value;
  }

  function finish() {
    job = null;
    el("operation").hidden = true;
    el("drop").hidden = !!frames.length;
    el("result").hidden = !frames.length;
    el("result").inert = false;
  }

  el("cancel").onclick = () => {
    job?.abort();
    el("cancel").disabled = true;
  };

  function release() {
    if (preview.src) URL.revokeObjectURL(preview.src);
    preview.removeAttribute("src");
    preview.remove();
    el("thumbs").replaceChildren();
    group = -1;
    frames = [];
  }

  function showGroup(index) {
    const groups = Math.ceil(frames.length / groupSize);
    group = index;
    el("page").textContent = `${index + 1} / ${groups}`;
    el("earlier").disabled = index === 0;
    el("later").disabled = index === groups - 1;
    el("page").parentElement.hidden = groups === 1;
    const start = index * groupSize;
    const buttons = frames.slice(start, start + groupSize).map((frame, offset) => {
      const n = start + offset + 1;
      const button = document.createElement("button");
      button.dataset.frame = n;
      button.setAttribute("aria-pressed", String(n === current));
      const img = new Image();
      img.className = "checker";
      img.alt = "";
      img.src = frame.thumbnail;
      const label = document.createElement("span");
      label.textContent = `${frame.delay} ms`;
      button.append(img, `第 ${n} 帧`, label);
      button.onclick = () => show(n);
      return button;
    });
    el("thumbs").replaceChildren(...buttons);
  }

  function show(n) {
    current = n;
    const frame = frames[n - 1];
    const old = preview.src;
    preview.alt = `第 ${n} 帧`;
    preview.src = URL.createObjectURL(frame.png);
    if (old) URL.revokeObjectURL(old);
    if (!preview.isConnected) el("screen").append(preview);
    el("position").value = n;
    el("position").disabled = frames.length === 1;
    el("prev").disabled = n === 1;
    el("next").disabled = n === frames.length;
    el("info").textContent = `第 ${n} / ${frames.length} 帧 · ${frame.delay} ms`;
    const index = Math.floor((n - 1) / groupSize);
    if (group !== index) showGroup(index);
    else for (const button of el("thumbs").children) {
      button.setAttribute("aria-pressed", String(+button.dataset.frame === n));
    }
  }

  function clean(text) {
    return [...text.replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, "_").trim()]
      .slice(0, 64).join("").replace(/^\.+|[. ]+$/g, "") || "frame";
  }

  function nameOf(n) {
    return `${clean(el("prefix").value)}_${String(n).padStart(4, "0")}.png`;
  }

  function range() {
    const first = el("first").valueAsNumber, last = el("last").valueAsNumber;
    const valid = el("first").validity.valid && el("last").validity.valid && first <= last;
    el("count").textContent = valid ? `共 ${last - first + 1} 张` : `请输入 1 至 ${frames.length} 的有效范围`;
    el("count").classList.toggle("error", !valid);
    el("example").textContent = valid ? `首张图片为 ${nameOf(first)}` : "";
    el("folder").disabled = el("zip").disabled = !valid;
    return valid ? { first, last } : null;
  }

  function all() {
    el("first").value = 1;
    el("last").value = frames.length;
    range();
  }

  async function load(files) {
    if (job || !files.length) return;
    if (files.length !== 1) return tell("请一次选择一个 GIF 文件。", true);
    const file = files[0];
    const signal = begin("正在读取 GIF");
    try {
      const result = await GifReader.split(file, signal, (n, total) => update("正在拆帧", n, total));
      release();
      frames = result.frames;
      const seconds = frames.reduce((sum, f) => sum + f.delay, 0) / 1000;
      el("filename").textContent = file.name;
      el("properties").textContent = `${result.width} × ${result.height} px · ${frames.length} 帧 · ${seconds} 秒`;
      el("prefix").value = clean(file.name.replace(/\.gif$/i, ""));
      el("position").max = el("first").max = el("last").max = frames.length;
      show(1);
      all();
    } catch (error) {
      const message = signal.aborted ? "已取消拆帧。" :
        error.constructor === Error ? error.message : "无法读取图片，请检查文件或尝试较小的 GIF。";
      tell(message + (frames.length ? " 已保留上一个文件。" : ""), !signal.aborted);
    } finally {
      finish();
    }
  }

  async function save(toFolder) {
    if (job) return;
    const bounds = range();
    if (!bounds) return;
    const { first, last } = bounds;
    const items = frames.slice(first - 1, last).map(({ png }, i) => ({ png, name: nameOf(first + i) }));
    const base = clean(el("prefix").value) + "_frames";
    const signal = begin(toFolder ? "请选择保存位置" : "正在打包 ZIP");
    let saved = 0, dir = "";
    try {
      if (toFolder) {
        const parent = await window.showDirectoryPicker({ mode: "readwrite", id: "gifFrames" });
        const name = await FrameExport.folder(parent, base, items, signal, (n, total, folder) => {
          saved = n;
          dir = folder;
          update("正在保存", n, total);
        });
        tell(`已将 ${items.length} 张 PNG 保存到 ${parent.name} / ${name}。`);
      } else {
        const blob = await FrameExport.zip(items, signal, (n, total) => update("正在打包 ZIP", n, total));
        FrameExport.download(blob, `${base}.zip`);
        tell(`已发起 ZIP 下载，包含 ${items.length} 张 PNG。`);
      }
    } catch (error) {
      const cancelled = signal.aborted || error.name === "AbortError";
      const reason = cancelled ? "已取消保存。" : toFolder ?
        "无法写入所选位置，请检查权限或改用 ZIP 下载。" : "打包失败，请尝试缩小帧范围。";
      tell(reason + (dir ? ` 子文件夹 ${dir} 中已保存 ${saved} 张。` : ""), !cancelled);
    } finally {
      finish();
    }
  }

  el("pick").onclick = el("replace").onclick = () => el("file").click();
  el("file").onchange = event => {
    load(event.target.files);
    event.target.value = "";
  };
  document.addEventListener("dragover", event => {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    if (!job) el("drop").classList.add("dragging");
  });
  document.addEventListener("dragleave", event => {
    if (!event.relatedTarget) el("drop").classList.remove("dragging");
  });
  document.addEventListener("drop", event => {
    event.preventDefault();
    el("drop").classList.remove("dragging");
    load(event.dataTransfer.files);
  });
  el("reset").onclick = () => {
    release();
    tell();
    finish();
    el("pick").focus();
  };
  el("prev").onclick = () => show(current - 1);
  el("next").onclick = () => show(current + 1);
  el("position").oninput = event => show(event.target.valueAsNumber);
  el("earlier").onclick = () => showGroup(group - 1);
  el("later").onclick = () => showGroup(group + 1);
  for (const id of ["prefix", "first", "last"]) el(id).oninput = range;
  el("all").onclick = all;
  el("single").onclick = () => FrameExport.download(frames[current - 1].png, nameOf(current));
  el("folder").onclick = () => save(true);
  el("zip").onclick = () => save(false);
})();
