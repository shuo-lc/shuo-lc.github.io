// Shared by the dashboard, practice screen and the original German notes.
// The event log is authoritative. Replaying it makes undo and backups deterministic.
const Study = (() => {
  const $ = selector => document.querySelector(selector);
  const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;')
    .replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
  const uid = () => crypto.randomUUID();
  const intervals = [1, 3, 7, 14, 30];
  const fields = ['id','de','zh','en','article','plural','group','example','source'];
  const articles = ['der','die','das'];
  const builtin = new Set(GermanVocabulary.map(t => t.id));
  const name = t => [t.article, t.de].filter(Boolean).join(' ');
  const normalize = s => s.trim().normalize('NFC').replace(/\s+/g,' ');
  const identity = t => [t.de,t.zh].map(normalize).join('|').toLowerCase();
  const label = kind => kind === 'gender' ? '冠词' : '词义';
  const key = item => item.id + '/' + item.kind;
  const today = (date = new Date()) => [date.getFullYear(),date.getMonth()+1,date.getDate()]
    .map(n => String(n).padStart(2,'0')).join('-');
  function shift(day,n) {
    const d = new Date(day+'T12:00:00');
    d.setDate(d.getDate()+n);
    return today(d);
  }
  function message(text='',bad=false) {
    const box = $('#notice');
    box.hidden = !text;
    box.textContent = text;
    box.classList.toggle('bad',bad);
  }
  function validateTerm(t) {
    const sizes = [80,160,250,250,3,160,60,450,350];
    if (!t || fields.some((f,i) => typeof t[f] !== 'string' || t[f].length > sizes[i] ||
      /[\x00-\x1f]/.test(t[f])) || !/^[a-z0-9_-]+$/i.test(t.id) ||
      !t.de.trim() || !t.zh.trim() || !t.group.trim() ||
      !['',...articles].includes(t.article) || typeof t.active !== 'boolean' ||
      typeof t.favorite !== 'boolean') throw Error('词条字段无效，请核对德语、中文、分组和冠词。');
  }
  function validate(data) {
    const fail = () => { throw Error('备份格式不完整或版本不支持，原数据未更改。'); };
    if (data?.version !== 1 || !Array.isArray(data.terms) || !data.terms.length ||
        !Array.isArray(data.log) || !Number.isInteger(data.limit) || data.limit<0 || data.limit>30) fail();
    const ids = new Set(), eventIds = new Set(), seen = new Set();
    for (const t of data.terms) {
      validateTerm(t);
      if (ids.has(t.id) || seen.has(identity(t))) fail();
      ids.add(t.id);
      seen.add(identity(t));
    }
    for (const id of builtin) if (!ids.has(id)) fail();
    const validItem = e => e && ids.has(e.id) && ['meaning','gender'].includes(e.kind) &&
      typeof e.day==='string' && /^\d{4}-\d\d-\d\d$/.test(e.day) && shift(e.day,0)===e.day &&
      typeof e.hint==='boolean';
    const scheduled = new Set();
    for (const e of data.log) {
      if (!validItem(e) || typeof e.eventId!=='string' || !e.eventId || eventIds.has(e.eventId) ||
          !['daily','retry','practice'].includes(e.mode) || !Number.isSafeInteger(e.at) ||
          typeof e.ok!=='boolean' || typeof e.undo!=='boolean' ||
          !Number.isFinite(e.ms) || e.ms<0 || !['',...articles].includes(e.choice)) fail();
      eventIds.add(e.eventId);
      if (e.undo || e.mode==='practice') continue;
      const slot = e.day+'/'+e.id+'/'+e.mode;
      if (scheduled.has(slot)) fail();
      scheduled.add(slot);
    }
    if (data.pending !== null && (!validItem(data.pending) || typeof data.pending.flipped!=='boolean' ||
        !['daily','retry'].includes(data.pending.mode))) fail();
    if (!Array.isArray(data.deferred) || data.deferred.some(id=>!ids.has(id)) ||
        typeof data.deferDay!=='string') fail();
    return data;
  }

  // Keep the whole small collection in one transaction. A stale tab cannot
  // overwrite a newer answer, import or restore operation.
  let db, state, revision=0, busy=false, render, dirtyDay;
  const fresh = () => ({version:1,terms:structuredClone(GermanVocabulary),limit:3,log:[],
    pending:null,deferred:[],deferDay:''});
  function read() {
    return new Promise((resolve,reject)=>{
      const req=db.transaction('study').objectStore('study').get('collection');
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
    });
  }
  function put(next) {
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('study','readwrite');
      const store=tx.objectStore('study');
      const req=store.get('collection');
      let conflict=false;
      req.onsuccess=()=>{
        if ((req.result?.revision || 0)!==revision) {
          conflict=true;
          tx.abort();
        } else store.put({revision:revision+1, data:next},'collection');
      };
      tx.onabort=()=>reject(Error(conflict?'其他页面已更新进度。请刷新本页后再操作。':'保存失败，请检查浏览器存储空间。'));
      tx.oncomplete=()=>resolve();
    });
  }
  async function save(mutate) {
    if (busy) return false;
    busy=true;
    try {
      const next=structuredClone(state);
      mutate(next);
      if (!db) throw Error('无法保存。请允许网站使用本地存储，再刷新页面。');
      await put(next);
      revision++;
      state=next;
      message();
      return true;
    } catch (err) {
      message(err.message || '保存失败，当前操作未生效。',true);
      $('#notice').scrollIntoView({block:'nearest'});
      return false;
    } finally { busy=false; }
  }
  async function init(draw) {
    render=draw;
    dirtyDay=today();
    try {
      db=await new Promise((resolve,reject)=>{
        const req=indexedDB.open('gleanbear-deutsch-v1',1);
        req.onupgradeneeded=()=>req.result.createObjectStore('study');
        req.onerror=()=>reject(req.error);
        req.onsuccess=()=>resolve(req.result);
      });
      const saved=await read();
      state=saved ? validate(saved.data) : fresh();
      revision=saved?.revision || 0;
    } catch {
      db=null;
      state=fresh();
      message('未能读取本地存储。当前仅能查看内置词表，请检查浏览器设置后刷新。',true);
    }
    render();
    async function sync() {
      if (busy || document.hidden || !db || $('#editor[open]')) return;
      try {
        const saved=await read();
        if (busy) return;
        if (saved && saved.revision>revision) {
          state=validate(saved.data);
          revision=saved.revision;
          location.reload();
        } else if (dirtyDay!==today()) {
          dirtyDay=today();
          render();
        }
      } catch { message('无法同步本机进度，请刷新。',true); }
    }
    window.addEventListener('pageshow',e=>{ if (e.persisted) sync(); });
    window.addEventListener('focus',sync);
    document.addEventListener('visibilitychange',sync);
  }

  // At most one graded skill per word and day. A failed test is offered one
  // extra time today, without changing tomorrow's due date.
  function plan(data=state, day=today()) {
    const cards=new Map(), mistakes=new Map(), done=[], practiced=new Set();
    const retryDone=new Set(), learned=new Set();
    let introduced=0;
    for (const e of data.log) {
      if (e.undo || e.day>day) continue;
      const k=key(e);
      if (e.mode!=='retry') {
        if (!e.ok || e.hint) mistakes.set(k,e);
        else mistakes.delete(k);
      }
      if (e.mode==='practice') continue;
      if (e.day===day) {
        done.push(e);
        practiced.add(e.id);
        if (e.mode==='retry') retryDone.add(k);
      }
      if (e.mode!=='daily') continue;
      if (!learned.has(e.id)) {
        learned.add(e.id);
        if (e.day===day) introduced++;
        cards.set(e.id+'/gender',{stage:0,due:shift(e.day,1),unseen:true});
      }
      const prev=cards.get(k);
      const stage=e.ok && !e.hint ? Math.min((prev?.stage||0)+1,intervals.length):0;
      cards.set(k,{stage,due:shift(e.day,intervals[stage-1]||1),failed:!stage});
    }
    const due=[], freshWords=[], terms=new Map(data.terms.map(t=>[t.id,t]));
    for (const t of data.terms) {
      if (!t.active || practiced.has(t.id)) continue;
      if (!learned.has(t.id)) {
        freshWords.push({id:t.id,kind:'meaning',mode:'daily',isNew:true});
        continue;
      }
      const candidates=(t.article?['gender','meaning']:['meaning']).map(kind=>({
        id:t.id,kind,mode:'daily',...cards.get(t.id+'/'+kind)
      })).filter(c=>c.due<=day);
      // Prefer yesterday's mistake over a competing sibling.
      candidates.sort((a,b)=>Number(!!b.failed)-Number(!!a.failed) || a.due.localeCompare(b.due));
      if (candidates.length) due.push(candidates[0]);
    }
    due.sort((a,b)=>a.due.localeCompare(b.due) || Number(!!b.failed)-Number(!!a.failed));
    const queue=due.concat(freshWords.slice(0,Math.max(0,data.limit-introduced)));
    const deferred=data.deferDay===day ? data.deferred : [];
    for (const id of deferred) {
      const at=queue.findIndex(c=>c.id===id);
      if (at>=0) queue.push(...queue.splice(at,1));
    }
    const retries=[];
    done.forEach((e,i)=>{
      if (e.mode==='daily' && (!e.ok||e.hint) && !retryDone.has(key(e)) && terms.get(e.id)?.active &&
          (e.kind!=='gender'||terms.get(e.id).article)) {
        retries.push({id:e.id,kind:e.kind,mode:'retry',after:Math.max(0,i+4-done.length)});
      }
    });
    retries.filter(r=>!deferred.includes(r.id)).forEach((retry,i)=>{
      queue.splice(Math.min(Math.max(i,retry.after),queue.length),0,retry);
    });
    for (const id of deferred) {
      const retry=retries.find(r=>r.id===id);
      if (retry) queue.push(retry);
    }
    const pending=data.pending;
    if (pending?.day===day) {
      const i=queue.findIndex(c=>key(c)===key(pending) && c.mode===pending.mode);
      if (i>0) queue.unshift(...queue.splice(i,1));
    }
    const errors=[...mistakes.values()].filter(e=>terms.get(e.id)?.active &&
      (e.kind!=='gender'||terms.get(e.id).article)).sort((a,b)=>b.at-a.at);
    return {day,queue,done,cards,errors,terms,learned,introduced};
  }
  function usable(day) {
    if (day===today()) return true;
    location.reload();
    return false;
  }
  function toggleTerm(next,id) {
    const t=next.terms.find(v=>v.id===id);
    t.active=!t.active;
    if (t.active) next.terms.unshift(...next.terms.splice(next.terms.indexOf(t),1));
    if (next.pending?.id===id) next.pending=null;
  }
  return {get data(){return state;}, get busy(){return busy;},get writable(){return !!db;},
    $,esc,uid,fields,articles,builtin,name,label,normalize,identity,key,today,shift,message,
    plan,init,save,validate,validateTerm,usable,toggleTerm};
})();
