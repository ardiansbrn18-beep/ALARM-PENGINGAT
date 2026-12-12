/* @berkas: src/services/native-alarms.js | jembatan ke mesin alarm native Android (plugin AlarmEngine) | BARU v0.3, bukan dari file asli */
/* Hanya aktif di dalam APK. Di browser, semua fungsi di sini tidak melakukan apa-apa. */
const naNative = () => !!(window.androidBridge || (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()));
const NA = { Eng: null, LN: null, ok: false, tried: false, hold: naNative(), timer: 0, busy: false, again: false, sig: '', live: {}, shown: new Set(), poll: 0, test: [], err: '' };
const NA_HORIZON = 14, NA_MAX = 150;
const naActive = () => !!(NA.ok && NA.Eng);
const naLoad = (src) => new Promise((res, rej) => {
  const s = document.createElement('script');
  s.src = src; s.onload = res;
  s.onerror = () => rej(new Error('berkas ' + src + ' tidak ada'));
  document.head.appendChild(s);
});

async function naInit() {
  if (NA.tried) return;
  NA.tried = true;
  if (!naNative()) { NA.hold = false; return; }
  setTimeout(() => { NA.hold = false; }, 8000);
  try {
    await naLoad('vendor/capacitor.js');
    await naLoad('vendor/local-notifications.js');
    const LN = (window.capacitorLocalNotifications && window.capacitorLocalNotifications.LocalNotifications) ||
      (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications);
    NA.LN = LN || null;
    if (LN) {
      let p = await LN.checkPermissions();
      if (p.display !== 'granted') p = await LN.requestPermissions();
      if (p.display !== 'granted') toast('Izin notifikasi ditolak. Notifikasi alarm tidak akan tampil.');
      /* bersihkan jadwal dan channel lama (versi 0.2) agar tidak berbunyi ganda */
      try {
        const pend = await LN.getPending();
        if (pend && pend.notifications && pend.notifications.length) await LN.cancel({ notifications: pend.notifications.map((n) => ({ id: n.id })) });
      } catch (e) { /* abaikan */ }
      for (const k of ['klasik', 'lembut', 'digital', 'info']) { try { await LN.deleteChannel({ id: 'alarm_v1_' + k }); } catch (e) { /* abaikan */ } }
    }
    const reg = (window.Capacitor && window.Capacitor.registerPlugin) || (window.capacitorExports && window.capacitorExports.registerPlugin);
    if (!reg) throw new Error('registerPlugin tidak tersedia');
    NA.Eng = reg('AlarmEngine');
    await NA.Eng.liveCancelAll();
    NA.ok = true;
    document.documentElement.classList.add('nat');
    await naPoll();
    NA.hold = false;
    naQuick();
    naSync();
    setInterval(() => { NA.sig = ''; naSync(); }, 3 * 36e5);
    addEventListener('visibilitychange', () => { if (!document.hidden) { naPoll(); naSync(); naQuick(); } });
  } catch (e) {
    NA.err = String((e && e.message) || e);
    NA.ok = false; NA.hold = false;
    toast('Alarm native belum aktif: ' + NA.err + '. Jalankan setup-android lalu build ulang.');
  }
}

function naPlan(now) {
  const L = [], end = now + NA_HORIZON * 864e5, pre = S.cfg.pre * 6e4;
  [...S.al, ...S.ev].forEach((a) => {
    const ttl = a.ev ? a.title : a.label, tm = fmt(a.h, a.m), ic = a.ev ? '📅 ' : '⏰ ';
    if (a.sz && a.sz > now && a.sz <= end) L.push({ key: a.id + ':' + a.sz + ':s', id: a.id, kind: 'sz', t: a.sz, title: ic + ttl, body: tm + ' (ditunda)' });
    if (!(a.ev || a.on)) return;
    const lo = Math.max(now, a.arm || 0, a.f || 0), d0 = new Date(lo);
    d0.setHours(0, 0, 0, 0);
    for (const d = new Date(d0); d.getTime() <= end; d.setDate(d.getDate() + 1)) {
      const t = new Date(d);
      t.setHours(a.h, a.m, 0, 0);
      const x = t.getTime();
      if (x > lo && x <= end && (a.ev ? evOn(a, ymd(t)) : a.date ? a.date === ymd(t) : (!a.days.length || a.days.includes(t.getDay())))) {
        L.push({ key: a.id + ':' + x, id: a.id, kind: a.ev ? 'event' : 'alarm', t: x, title: ic + ttl, body: tm + (a.note ? ' · ' + a.note : '') });
        if (pre && x - pre > now) L.push({ key: a.id + ':' + x + ':p', id: a.id, kind: 'pre', t: x - pre, title: 'Pengingat ' + (a.ev ? 'acara' : 'alarm'), body: ttl + ' · ' + tm });
      }
    }
  });
  if (TM.st === 1 && TM.end > now) L.push({ key: 'timer:' + TM.end, id: 0, kind: 'timer', t: TM.end, title: '⏲️ Timer selesai', body: 'Durasi ' + tmS(TM.tot) });
  NA.test = NA.test.filter((o) => o.t > now - 6e4);
  L.push(...NA.test.filter((o) => o.t > now));
  L.sort((p, q) => p.t - q.t);
  return L.slice(0, NA_MAX);
}

function naSync() {
  if (!naActive()) return;
  clearTimeout(NA.timer);
  NA.timer = setTimeout(naRun, 500);
}

async function naRun() {
  if (NA.busy) { NA.again = true; return; }
  NA.busy = true;
  try {
    const L = naPlan(Date.now()), sig = JSON.stringify([L.map((o) => [o.key, o.t, o.title, o.body]), S.cfg.snz, S.cfg.ring]);
    if (sig !== NA.sig) {
      await NA.Eng.schedule({ items: L, snoozeMin: S.cfg.snz, ringMin: S.cfg.ring });
      NA.sig = sig;
    }
    await naLive();
  } catch (e) {
    NA.err = String((e && e.message) || e);
    NA.sig = '';
    try { console.warn('naRun:', NA.err); } catch (x) { /* abaikan */ }
  }
  NA.busy = false;
  if (NA.again) { NA.again = false; naSync(); }
}

/* Notifikasi timer dan stopwatch yang sedang berjalan (angka berjalan sendiri oleh sistem Android). */
async function naLive() {
  const want = {};
  if (SW.on) want[2] = { title: 'Stopwatch berjalan', text: 'Ketuk untuk membuka aplikasi', when: SW.t0 - SW.ac, countDown: false };
  if (TM.st === 1) { const e = new Date(TM.end); want[1] = { title: 'Timer berjalan', text: 'Selesai pukul ' + fmt(e.getHours(), e.getMinutes()), when: TM.end, countDown: true }; }
  for (const id of [1, 2]) {
    const w = want[id], sg = w ? JSON.stringify(w) : '';
    if (NA.live[id] === sg) continue;
    if (w) await NA.Eng.liveShow(Object.assign({ id }, w)); else await NA.Eng.liveCancel({ id });
    NA.live[id] = sg;
  }
}

/* Mengambil kejadian yang terjadi saat aplikasi tertutup dan alarm yang sedang berbunyi. */
async function naPoll() {
  if (!naActive() || NA.poll) return;
  NA.poll = 1;
  try {
    const r = await NA.Eng.drain();
    let ch = false;
    (r.records || []).forEach((x) => { if (naApply(x)) ch = true; });
    if (ch) { save(); refresh(); }
    naRinging(r.ringing || []);
  } catch (e) { /* abaikan */ }
  NA.poll = 0;
}

function naApply(r) {
  const a = [...S.al, ...S.ev].find((x) => x.id === +r.id);
  if (!a) return false;
  if (r.type === 'snooze') { a.sz = +r.until || 0; return true; }
  if (r.type !== 'fired') return false;
  if (r.kind === 'sz') { if (a.sz && a.sz <= (+r.t || 0) + 1500) { a.sz = 0; return true; } return false; }
  if (r.kind !== 'alarm' && r.kind !== 'event') return false;
  if (!(+r.t > (a.f || 0))) return false;
  a.f = +r.t;
  S.hi.unshift({ t: +r.t, l: a.ev ? a.title : a.label, tm: fmt(a.h, a.m) });
  S.hi = S.hi.slice(0, 50);
  if (!a.ev && !a.days.length) { a.on = false; a.u = Date.now(); sync(a); }
  return true;
}

function naRinging(list) {
  list.forEach((x) => {
    if (NA.shown.has(x.key)) return;
    NA.shown.add(x.key);
    if (x.kind === 'timer') { showRing({ time: tmS(TM.tot || 0), title: 'Timer selesai', tone: 0, native: true }); return; }
    const a = [...S.al, ...S.ev].find((y) => y.id === +x.id), d = new Date(+x.t);
    if (a && !a.ev) {
      showRing({ time: fmt(a.h, a.m), title: a.label, note: a.note, tone: a.tone, native: true, snz: () => { a.sz = Date.now() + S.cfg.snz * 6e4; a.u = Date.now(); save(); naStopRing(); } });
    } else {
      showRing({ time: fmt(d.getHours(), d.getMinutes()), title: String(x.title || 'Alarm').replace(/^\S+\s/, ''), native: true });
    }
  });
  if (!list.length) { NA.shown.clear(); if (typeof rg !== 'undefined' && rg && rg.nat) hideRing(); }
}

function naStopRing() { try { NA.Eng.stopRing(); } catch (e) { /* abaikan */ } }

function naTest() {
  if (!naActive()) { toast('Alarm native belum aktif'); return; }
  const t = Date.now() + 10000;
  NA.test.push({ key: 'test:' + t, id: 0, kind: 'alarm', t, title: '⏰ Tes alarm', body: 'Jika ini berbunyi, alarm native bekerja' });
  NA.sig = '';
  naSync();
  toast('Alarm uji berbunyi 10 detik lagi. Kamu boleh keluar dari aplikasi.');
}

/* Tombol cepat: menekan lama ikon aplikasi di layar utama (Tambah alarm, Tambah acara, Timer, Stopwatch). */
async function naQuick() {
  try {
    const r = await NA.Eng.launch(), q = r && r.quick;
    if (!q || $('#auth')) return;
    if (q === 'add-alarm') { go(0); openAl(); }
    else if (q === 'add-event') { go(1); openEv(null, sel); }
    else if (q === 'timer') go(4);
    else if (q === 'stopwatch') go(3);
  } catch (e) { /* abaikan */ }
}
