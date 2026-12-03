/* Busly app: hash router, live stop board, map, "leave now" alerts, favorites and settings. */
(() => {
  'use strict';
  const C = window.BuslyCore;
  const root = document.documentElement;
  const main = document.getElementById('main');
  const MIN = 60000;

  /* ---------- small helpers ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const he = () => root.lang !== 'en';
  const T = (h, e) => (he() ? h : e);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clock = (t) => new Date(t).toLocaleTimeString(he() ? 'he-IL' : 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jerusalem' });
  const store = {
    get(k, d) { try { const v = localStorage.getItem('busly-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('busly-' + k, JSON.stringify(v)); } catch (e) {} },
  };
  const settings = Object.assign({ speed: 4.8, buffer: 2, lead: 2, sound: true }, store.get('settings', {}));
  const saveSettings = () => store.set('settings', settings);
  let favs = store.get('favs', []);
  const saveFavs = () => store.set('favs', favs);
  const isFav = (code) => favs.some((f) => String(f.code) === String(code));

  function toast(msg, kind = '') {
    const box = document.getElementById('toasts');
    const t = document.createElement('div');
    t.className = 'toast ' + kind; t.textContent = msg;
    box.append(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .4s'; setTimeout(() => t.remove(), 450); }, 3800);
  }

  // in-app dialog instead of the browser's plain pop-ups
  function dialog({ title, body = '', ok = T('אישור', 'OK'), cancel = T('ביטול', 'Cancel'), input = null }) {
    return new Promise((resolve) => {
      const wrap = document.createElement('div');
      wrap.className = 'b-dlg';
      wrap.innerHTML = `<div class="b-dlg-card card" role="dialog" aria-modal="true" aria-labelledby="dlg-t">
        <h2 id="dlg-t">${esc(title)}</h2>${body ? `<p>${body}</p>` : ''}
        ${input ? `<input class="b-input" id="dlg-in" value="${esc(input.value || '')}" placeholder="${esc(input.placeholder || '')}" ${input.type ? `type="${input.type}"` : ''}>` : ''}
        <div class="b-dlg-act"><button class="btn lilac" data-ok>${esc(ok)}</button>${cancel ? `<button class="btn soft" data-no>${esc(cancel)}</button>` : ''}</div></div>`;
      document.body.append(wrap);
      const done = (v) => { wrap.remove(); removeEventListener('keydown', key); resolve(v); };
      const key = (e) => { if (e.key === 'Escape') done(null); if (e.key === 'Enter' && input) done($('#dlg-in', wrap).value.trim()); };
      addEventListener('keydown', key);
      wrap.addEventListener('click', (e) => {
        if (e.target === wrap || e.target.closest('[data-no]')) done(null);
        if (e.target.closest('[data-ok]')) done(input ? $('#dlg-in', wrap).value.trim() : true);
      });
      ($('#dlg-in', wrap) || $('[data-ok]', wrap)).focus();
    });
  }

  /* ---------- language ---------- */
  function applyLang(scope = document) {
    $$('[data-en]', scope).forEach((el) => {
      if (el.dataset.he === undefined) el.dataset.he = el.textContent;
      el.textContent = he() ? el.dataset.he : el.dataset.en;
    });
    $$('[data-en-label]', scope).forEach((el) => {
      if (el.dataset.heLabel === undefined) el.dataset.heLabel = el.getAttribute('aria-label') || '';
      el.setAttribute('aria-label', he() ? el.dataset.heLabel : el.dataset.enLabel);
    });
    const lb = document.getElementById('lang-btn');
    if (lb) lb.textContent = he() ? 'EN' : 'עב';
  }
  document.getElementById('lang-btn').addEventListener('click', () => {
    const en = he();
    root.lang = en ? 'en' : 'he'; root.dir = en ? 'ltr' : 'rtl';
    try { localStorage.setItem('busly-lang', root.lang); } catch (e) {}
    applyLang(); route();
  });

  /* ---------- sound, vibration and notifications ---------- */
  let audio;
  function chime() {
    if (!settings.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      [[660, 0], [880, 0.18], [1175, 0.36]].forEach(([f, d]) => {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, audio.currentTime + d);
        g.gain.exponentialRampToValueAtTime(0.25, audio.currentTime + d + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + d + 0.5);
        o.connect(g).connect(audio.destination); o.start(audio.currentTime + d); o.stop(audio.currentTime + d + 0.55);
      });
    } catch (e) {}
  }
  async function notify(title, body) {
    chime();
    if (navigator.vibrate) navigator.vibrate([220, 120, 220, 120, 400]);
    toast(title + ' · ' + body, 'alert');
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const opts = { body, icon: 'assets/icons/icon-192.png', badge: 'assets/icons/icon-192.png', tag: 'busly-leave', renotify: true, vibrate: [220, 120, 220] };
    try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) return reg.showNotification(title, opts); } catch (e) {}
    try { new Notification(title, opts); } catch (e) {}
  }
  async function askNotify() {
    if (!('Notification' in window)) { toast(T('הדפדפן הזה לא תומך בהתראות, נשתמש בצליל וברטט', 'This browser has no notifications, we will use sound and vibration')); return false; }
    if (Notification.permission === 'granted') return true;
    if (Notification.permission === 'denied') { toast(T('ההתראות חסומות. אפשר לפתוח אותן בהגדרות האתר בדפדפן', 'Notifications are blocked. You can allow them in the site settings')); return false; }
    return (await Notification.requestPermission()) === 'granted';
  }

  /* ---------- location ---------- */
  let here = null, watchId = null;
  const hereListeners = new Set();
  function startLocation(prompted) {
    if (!navigator.geolocation) { if (prompted) toast(T('אין גישה למיקום במכשיר הזה', 'Location is not available on this device')); return; }
    if (watchId !== null) return;
    watchId = navigator.geolocation.watchPosition((p) => {
      here = { lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy };
      store.set('locOk', true);
      hereListeners.forEach((f) => f());
    }, (err) => {
      watchId = null;
      if (prompted) toast(err.code === 1 ? T('לא אישרת גישה למיקום. אפשר להזין זמן הליכה ידנית', 'Location was not allowed. You can set the walking time by hand') : T('לא הצלחנו למצוא את המיקום שלך', 'Could not find your location'));
    }, { enableHighAccuracy: true, maximumAge: 15000, timeout: 20000 });
  }
  // start quietly only if the person already allowed it before
  if (store.get('locOk', false)) startLocation(false);
  else navigator.permissions?.query({ name: 'geolocation' }).then((p) => { if (p.state === 'granted') startLocation(false); }).catch(() => {});

  function walkFor(stop) {
    const manual = store.get('walk', {})[stop.code];
    if (manual != null && manual.mode === 'manual') return { min: manual.min, src: 'manual' };
    if (here && stop.lat) {
      const d = C.distanceM(here, stop);
      if (d < 15000) return { min: C.walkMinutes(d, settings.speed), src: 'gps', dist: d };
    }
    if (manual != null) return { min: manual.min, src: 'manual' };
    return { min: 5, src: 'default' };
  }

  /* ---------- the "leave now" alert (survives page changes and reloads) ---------- */
  let alarm = store.get('alarm', null);
  const saveAlarm = () => store.set('alarm', alarm);
  const alarmBar = document.getElementById('alert-bar');
  const cache = new Map(); // code -> { stop, rides, ridesAt, rows, at }
  let demoBase = Date.now();

  async function loadBoard(code, { force = false } = {}) {
    const now = Date.now();
    if (code === 'demo') {
      const d = C.demo(demoBase);
      const entry = { stop: d.stop, rows: d.rows.filter((r) => r.eta > now - MIN), at: now };
      cache.set(code, entry); return entry;
    }
    let entry = cache.get(code) || {};
    if (!entry.stop) {
      const stop = await C.findStop(code, now);
      if (!stop) { const e = new Error('nostop'); e.nostop = true; throw e; }
      entry = { stop };
    }
    if (force || !entry.rides || now - entry.ridesAt > 5 * MIN) { entry.rides = await C.plannedRides(entry.stop, now); entry.ridesAt = now; }
    const soon = entry.rides.filter((r) => r.planned < now + 75 * MIN);
    let vehicles = [];
    try { vehicles = await C.liveVehicles(soon.slice(0, 14).map((r) => r.lineRef), now); entry.liveOk = true; } catch (e) { entry.liveOk = false; }
    entry.rows = C.board(entry.rides, vehicles, entry.stop, now);
    entry.at = now;
    cache.set(code, entry);
    return entry;
  }

  function paintAlarm() {
    if (!alarm) { alarmBar.hidden = true; return; }
    const entry = cache.get(alarm.code);
    const row = entry?.rows?.find((r) => r.rideId === alarm.rideId);
    let text = T('מחכה לנתונים…', 'Waiting for data…');
    if (row && entry.stop) {
      const s = C.status(row, walkFor(entry.stop).min, settings.buffer);
      text = s.kind === 'go' ? T('צאי עכשיו!', 'Leave now!') : s.kind === 'missed' ? T('כנראה כבר לא תספיקי', 'You will probably miss it')
        : T(`צאי בעוד ${s.leave} דק'`, `Leave in ${s.leave} min`);
    }
    alarmBar.hidden = false;
    alarmBar.className = 'alert-bar' + (text.includes('!') ? ' hot' : '');
    alarmBar.innerHTML = `<a href="#/stop/${esc(alarm.code)}" class="ab-main"><span class="ab-bell" aria-hidden="true">🔔</span>
      <span class="line-badge sm">${esc(alarm.line)}</span> <span class="ab-dest">${esc(alarm.dest)}</span> <b>${esc(text)}</b></a>
      <button type="button" class="ab-x" data-cancel-alarm aria-label="${T('ביטול ההתראה', 'Cancel the alert')}">✕</button>`;
  }
  alarmBar.addEventListener('click', (e) => { if (e.target.closest('[data-cancel-alarm]')) { setAlarm(null); toast(T('ההתראה בוטלה', 'Alert cancelled')); } });

  function setAlarm(row, code) {
    alarm = row ? { code: String(code), rideId: row.rideId, line: row.line, dest: row.dest, fired: {} } : null;
    saveAlarm(); paintAlarm();
    $$('.bell').forEach((b) => b.setAttribute('aria-pressed', String(!!alarm && b.dataset.ride == alarm.rideId)));
  }

  async function checkAlarm() {
    if (!alarm) return;
    const entry = cache.get(alarm.code);
    if (!entry || Date.now() - (entry.at || 0) > 40000) { try { await loadBoard(alarm.code); } catch (e) { return; } }
    const fresh = cache.get(alarm.code);
    const row = fresh.rows.find((r) => r.rideId === alarm.rideId);
    if (!row) { notify(T('האוטובוס כבר עבר', 'The bus has passed'), `${alarm.line} · ${alarm.dest}`); setAlarm(null); return; }
    const s = C.status(row, walkFor(fresh.stop).min, settings.buffer);
    const body = T(`קו ${row.line} מגיע בעוד ${s.arrive} דק' (${clock(row.eta)})`, `Line ${row.line} arrives in ${s.arrive} min (${clock(row.eta)})`);
    if (!alarm.fired.pre && settings.lead > 0 && s.leave <= settings.lead && s.leave > 0) {
      alarm.fired.pre = true; saveAlarm(); notify(T(`עוד ${s.leave} דק' יוצאים`, `Leaving in ${s.leave} min`), body);
    }
    if (!alarm.fired.go && s.leave <= 0) {
      alarm.fired.go = true; saveAlarm(); notify(T('צאי עכשיו! 🏃‍♀️', 'Leave now! 🏃‍♀️'), body);
      if (window.confetti) window.confetti(innerWidth / 2, 120, 60);
    }
    if (s.kind === 'missed' || row.eta < Date.now() - MIN) { setAlarm(null); return; }
    paintAlarm();
  }
  setInterval(checkAlarm, 10000);
  if (alarm) { paintAlarm(); checkAlarm(); }

  /* ---------- map ---------- */
  const dark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  function makeMap(el, center, zoom = 16) {
    if (!window.L) { el.innerHTML = `<p class="muted pad">${T('המפה לא נטענה. בדקי חיבור לאינטרנט', 'The map did not load. Check your connection')}</p>`; return null; }
    const map = L.map(el, { zoomControl: true, attributionControl: true }).setView([center.lat, center.lon], zoom);
    L.tileLayer(`https://{s}.basemaps.cartocdn.com/${dark() ? 'dark_all' : 'rastertiles/voyager'}/{z}/{x}/{y}{r}.png`, {
      maxZoom: 19, subdomains: 'abcd',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    }).addTo(map);
    setTimeout(() => map.invalidateSize(), 200);
    return map;
  }
  const pin = (cls, html = '') => L.divIcon({ className: '', html: `<div class="pin ${cls}">${html}</div>`, iconSize: [34, 34], iconAnchor: [17, 17] });

  /* ---------- views ---------- */
  let cleanup = [];
  const onLeave = (f) => cleanup.push(f);

  function viewHome() {
    const favHtml = favs.length ? `<h2 class="section-title">⭐ ${T('התחנות שלי', 'My stops')}</h2>
      <div class="cards">${favs.map((f) => `<a class="card fav-card" href="#/stop/${esc(f.code)}">
        <span class="fav-nick">${esc(f.nick || f.name)}</span><span class="muted">${esc(f.nick ? f.name : '')} #${esc(f.code)}</span>
        <span class="fav-go">${T('לזמנים ←', 'Times →')}</span></a>`).join('')}</div>` : '';
    main.innerHTML = `
      <section class="hero b-hero">
        <span class="eyebrow">🚌 ${T('זמן אמת · נתונים פתוחים · חינם', 'Real time · open data · free')}</span>
        <h1>${T('מתי האוטובוס שלי מגיע,', 'When does my bus come,')} <em>${T('באמת', 'really')}</em></h1>
        <p>${T('זמני הגעה לפי המיקום האמיתי של האוטובוס, ותזכורת "צאי עכשיו" לפי כמה זמן לוקח לך ללכת לתחנה.', 'Arrival times from where the bus really is, and a "leave now" reminder based on how long it takes you to walk to the stop.')}</p>
        <form class="stop-search card" id="stop-form" novalidate>
          <label for="code">${T('מספר תחנה', 'Stop number')}</label>
          <div class="ss-row">
            <input id="code" class="b-input" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" placeholder="${T('למשל 21471', 'e.g. 21471')}" aria-describedby="code-hint">
            <button class="btn lilac" type="submit">${T('הצגת זמנים', 'Show times')}</button>
          </div>
          <small id="code-hint" class="muted">${T('המספר כתוב על השלט בתחנה', 'The number is printed on the stop sign')}</small>
        </form>
        <div class="hero-actions">
          <a class="btn peach" href="#/near">📍 ${T('תחנות לידי', 'Stops near me')}</a>
          <a class="btn soft" href="#/stop/demo">✨ ${T('נסי הדגמה', 'Try a demo')}</a>
        </div>
      </section>
      ${favHtml}
      <h2 class="section-title">${T('איך זה עובד', 'How it works')}</h2>
      <div class="steps cards">
        <div class="card step"><span class="step-n">1</span><h3>${T('בוחרים תחנה', 'Pick a stop')}</h3><p>${T('לפי מספר, מהמפה או מהתחנות שלידך.', 'By number, on the map or from the stops around you.')}</p></div>
        <div class="card step"><span class="step-n">2</span><h3>${T('רואים איפה הוא באמת', 'See where it really is')}</h3><p>${T('מיקום האוטובוס מנתוני משרד התחבורה, לא רק לוח הזמנים.', 'The bus position from Ministry of Transport data, not only the timetable.')}</p></div>
        <div class="card step"><span class="step-n">3</span><h3>${T('צאי בדיוק בזמן', 'Leave right on time')}</h3><p>${T('לוחצים על הפעמון ומקבלים התראה כשצריך לצאת.', 'Tap the bell and get a ping when it is time to go.')}</p></div>
      </div>`;
    $('#stop-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = $('#code').value.replace(/\D/g, '');
      if (!v) { toast(T('הקלידי מספר תחנה', 'Type a stop number')); $('#code').focus(); return; }
      location.hash = '#/stop/' + v;
    });
  }

  function viewStop(code) {
    const demo = code === 'demo';
    if (demo) demoBase = Date.now();
    main.innerHTML = `
      <section class="stop-head card" id="stop-head"><div class="skel" style="height:64px"></div></section>
      <div class="stop-grid">
        <section class="card board" aria-live="polite">
          <div class="board-top"><div class="chips" id="filters"></div>
            <button class="refresh" id="refresh" type="button" aria-label="${T('רענון עכשיו', 'Refresh now')}"><span>↻</span></button></div>
          <ol class="rows" id="rows">${'<li class="skel row-skel"></li>'.repeat(5)}</ol>
          <p class="muted small" id="board-note"></p>
        </section>
        <section class="card map-card"><div id="map" class="map" role="region" aria-label="${T('מפת התחנה והאוטובוסים', 'Map of the stop and buses')}"></div>
          <p class="legend"><span><i class="dot stop"></i>${T('התחנה', 'Stop')}</span><span><i class="dot bus"></i>${T('אוטובוס בזמן אמת', 'Live bus')}</span><span><i class="dot me"></i>${T('את', 'You')}</span></p></section>
      </div>`;
    let entry = null, filter = 'all', map = null, layer = null, meMarker = null, nextAt = 0, timer = 0, loading = false;
    const REFRESH = 30000;

    function head() {
      const s = entry.stop, w = walkFor(s), fav = isFav(s.code);
      $('#stop-head').innerHTML = `
        <div class="sh-title"><span class="stop-code">#${esc(s.code)}</span>${demo ? `<span class="chip" style="--c:var(--peach-deep);--c-soft:var(--peach-soft)">✨ ${T('הדגמה', 'Demo')}</span>` : ''}
          <h1>${esc(s.name)}</h1><p class="muted">${esc(s.city || '')}</p></div>
        <div class="sh-actions">
          <button class="icon-btn star" type="button" id="fav" aria-pressed="${fav}" aria-label="${fav ? T('הסרה מהשמורות', 'Remove from saved') : T('שמירת התחנה', 'Save this stop')}">${fav ? '⭐' : '☆'}</button>
          <button class="icon-btn" type="button" id="share" aria-label="${T('שיתוף התחנה', 'Share this stop')}">🔗</button>
        </div>
        <div class="sh-walk">
          <button class="chip walk-chip" type="button" id="walk">🚶 ${T(`${w.min} דק' הליכה`, `${w.min} min walk`)} · <small>${w.src === 'gps' ? T('לפי המיקום שלך', 'from your location') : w.src === 'manual' ? T('קבעת ידנית', 'set by you') : T('ברירת מחדל, לחצי לשינוי', 'default, tap to change')}</small></button>
          <a class="chip" href="#/settings" style="--c:var(--mint);--c-soft:var(--mint-soft)">⏱ ${T(`מרווח ביטחון ${settings.buffer} דק'`, `${settings.buffer} min safety margin`)}</a>
          ${w.src !== 'gps' && !demo ? `<button class="chip" type="button" id="use-loc" style="--c:var(--sky);--c-soft:var(--sky-soft)">📍 ${T('חשבי לפי המיקום שלי', 'Use my location')}</button>` : ''}
        </div>`;
    }

    function rowsHtml() {
      const now = Date.now(), w = walkFor(entry.stop);
      const list = entry.rows.filter((r) => filter === 'all' || r.line === filter).slice(0, 14);
      if (!list.length) return `<li class="empty">🌙 ${T('אין אוטובוסים בשעתיים הקרובות לתחנה הזו', 'No buses at this stop in the next two hours')}</li>`;
      return list.map((r) => {
        const s = C.status(r, w.min, settings.buffer, now);
        const leaveTxt = s.kind === 'go' ? T('צאי עכשיו!', 'Leave now!') : s.kind === 'missed' ? T('כבר לא תספיקי', 'Too late for this one')
          : T(`צאי בעוד ${s.leave} דק'`, `Leave in ${s.leave} min`);
        const delay = r.live && Math.abs(r.delay) >= 2 ? `<span class="delay ${r.delay > 0 ? 'late' : 'early'}">${r.delay > 0 ? T(`+${r.delay} איחור`, `+${r.delay} late`) : T(`${-r.delay} מוקדם`, `${-r.delay} early`)}</span>` : '';
        const src = r.live ? `<span class="live"><i></i>${T('חי', 'Live')}${r.age != null ? ` · ${T(`נראה לפני ${fmtAge(r.age)}`, `seen ${fmtAge(r.age)} ago`)}` : ''}</span>` : `<span class="plan">🗓 ${T('לפי לוח זמנים', 'Timetable')}</span>`;
        const on = alarm && alarm.rideId === r.rideId;
        return `<li class="row k-${s.kind}" data-ride="${r.rideId}">
          <span class="line-badge">${esc(r.line)}</span>
          <div class="row-main"><b>${esc(r.dest || T('יעד לא ידוע', 'Unknown destination'))}</b><small>${esc(r.agency)} ${src} ${delay}</small></div>
          <div class="row-eta"><strong>${s.arrive === 0 ? T('מגיע', 'Now') : s.arrive}</strong><small>${s.arrive === 0 ? '' : T("דק'", 'min')} · ${clock(r.eta)}</small></div>
          <div class="row-leave">${leaveTxt}</div>
          <button class="bell" type="button" data-ride="${r.rideId}" aria-pressed="${on}" aria-label="${T(`התראה לקו ${r.line} כשצריך לצאת`, `Alert me for line ${r.line} when it is time to leave`)}" ${s.kind === 'missed' ? 'disabled' : ''}>🔔</button>
        </li>`;
      }).join('');
    }
    const fmtAge = (sec) => sec < 60 ? T(`${sec} שנ'`, `${sec}s`) : T(`${Math.round(sec / 60)} דק'`, `${Math.round(sec / 60)} min`);

    function filters() {
      const lines = [...new Set(entry.rows.map((r) => r.line))].sort((a, b) => (parseInt(a) || 0) - (parseInt(b) || 0));
      if (filter !== 'all' && !lines.includes(filter)) filter = 'all';
      $('#filters').innerHTML = ['all', ...lines].map((l) => `<button type="button" class="chip f-chip" data-line="${esc(l)}" aria-pressed="${filter === l}">${l === 'all' ? T('כל הקווים', 'All lines') : esc(l)}</button>`).join('');
    }

    function paint() {
      if (!entry) return;
      $('#rows').innerHTML = rowsHtml();
      const sec = Math.round((Date.now() - entry.at) / 1000);
      const liveN = entry.rows.filter((r) => r.live).length;
      $('#board-note').textContent = (demo ? T('נתוני הדגמה. ', 'Demo data. ') : '') +
        T(`עודכן לפני ${sec} שנ' · ${liveN} אוטובוסים במעקב חי`, `Updated ${sec}s ago · ${liveN} buses tracked live`) +
        (entry.liveOk === false ? T(' · המיקומים החיים לא זמינים כרגע, מוצג לוח הזמנים', ' · live positions are unavailable, showing the timetable') : '');
      const p = Math.min(1, Math.max(0, 1 - (nextAt - Date.now()) / REFRESH));
      $('#refresh').style.setProperty('--p', p);
    }

    function paintMap() {
      const s = entry.stop;
      if (!s.lat) return;
      if (!map) {
        map = makeMap($('#map'), s);
        if (!map) return;
        L.marker([s.lat, s.lon], { icon: pin('stop', '🚏'), title: s.name, zIndexOffset: 500 }).addTo(map);
        layer = L.layerGroup().addTo(map);
      }
      layer.clearLayers();
      const pts = [[s.lat, s.lon]];
      entry.rows.filter((r) => r.live && r.pos && (filter === 'all' || r.line === filter)).slice(0, 12).forEach((r) => {
        const m = L.marker([r.pos.lat, r.pos.lon], { icon: pin('bus', `<b>${esc(r.line)}</b><i style="transform:rotate(${r.pos.bearing || 0}deg)"></i>`), title: `${r.line} · ${r.dest}` }).addTo(layer);
        m.bindTooltip(`${esc(r.line)} · ${esc(r.dest)} · ${clock(r.eta)}`);
        m.on('click', () => { const li = $(`.row[data-ride="${r.rideId}"]`); if (li) { li.scrollIntoView({ behavior: 'smooth', block: 'center' }); li.classList.add('flash'); setTimeout(() => li.classList.remove('flash'), 1200); } });
        pts.push([r.pos.lat, r.pos.lon]);
      });
      if (here) {
        if (!meMarker) meMarker = L.marker([here.lat, here.lon], { icon: pin('me', '🙂'), title: T('את כאן', 'You are here') }).addTo(map);
        else meMarker.setLatLng([here.lat, here.lon]);
        if (C.distanceM(here, s) < 5000) pts.push([here.lat, here.lon]);
      }
      if (!paintMap.fitted && pts.length > 1) { map.fitBounds(pts, { padding: [36, 36], maxZoom: 16 }); paintMap.fitted = true; }
    }

    async function load(force) {
      if (loading) return;
      loading = true; $('#refresh').classList.add('spin');
      try {
        entry = await loadBoard(code, { force });
        head(); filters(); paint(); paintMap(); applyLang(main);
      } catch (e) {
        if (!entry) {
          $('#stop-head').innerHTML = e.nostop
            ? `<h1>🔎 ${T(`לא מצאנו תחנה מספר ${esc(code)}`, `No stop number ${esc(code)} found`)}</h1><p class="muted">${T('כדאי לבדוק את המספר על השלט, או לחפש תחנות לידך.', 'Check the number on the sign, or look for stops near you.')}</p><div class="hero-actions"><a class="btn lilac" href="#/">${T('חיפוש אחר', 'Search again')}</a><a class="btn soft" href="#/near">📍 ${T('תחנות לידי', 'Stops near me')}</a></div>`
            : `<h1>😕 ${T('לא הצלחנו להביא נתונים', 'Could not load the data')}</h1><p class="muted">${T('ייתכן ששרת הנתונים הפתוחים עמוס. ננסה שוב בעוד רגע.', 'The open data server may be busy. We will try again shortly.')}</p><div class="hero-actions"><button class="btn lilac" type="button" data-retry>${T('לנסות שוב', 'Try again')}</button><a class="btn soft" href="#/stop/demo">✨ ${T('לראות הדגמה', 'See the demo')}</a></div>`;
          $('#rows').innerHTML = '';
          if (e.nostop) clearInterval(timer);
        } else toast(T('הרענון לא הצליח, מוצגים הנתונים האחרונים', 'Refresh failed, showing the last data'));
      } finally {
        loading = false; $('#refresh')?.classList.remove('spin'); nextAt = Date.now() + REFRESH;
      }
    }

    main.addEventListener('click', onClick);
    onLeave(() => main.removeEventListener('click', onClick));
    async function onClick(e) {
      const t = e.target;
      if (t.closest('[data-retry]')) return load(true);
      if (t.closest('#refresh')) return load(true);
      const f = t.closest('.f-chip');
      if (f) { filter = f.dataset.line; filters(); paint(); paintMap(); return; }
      const bell = t.closest('.bell');
      if (bell) {
        const row = entry.rows.find((r) => String(r.rideId) === bell.dataset.ride);
        if (!row) return;
        if (alarm && alarm.rideId === row.rideId) { setAlarm(null); toast(T('ההתראה בוטלה', 'Alert cancelled')); }
        else { setAlarm(row, code); await askNotify(); toast(T(`נזכיר לך לצאת לקו ${row.line} 🔔`, `We will tell you when to leave for line ${row.line} 🔔`)); checkAlarm(); }
        paint(); return;
      }
      if (t.closest('#fav')) {
        const s = entry.stop;
        if (isFav(s.code)) { favs = favs.filter((x) => String(x.code) !== String(s.code)); toast(T('הוסר מהשמורות', 'Removed from saved')); }
        else {
          const nick = await dialog({ title: T('שמירת התחנה', 'Save this stop'), body: T('איך לקרוא לה? למשל "בית" או "עבודה" (לא חובה)', 'What should we call it? e.g. "Home" or "Work" (optional)'), input: { placeholder: s.name }, ok: T('שמירה', 'Save') });
          if (nick === null) return;
          favs.push({ code: s.code, name: s.name, nick }); toast(T('נשמר ⭐', 'Saved ⭐'));
          if (window.confetti) window.confetti(e.clientX, e.clientY, 40);
        }
        saveFavs(); head(); applyLang(main); return;
      }
      if (t.closest('#share')) {
        const url = location.origin + location.pathname + '#/stop/' + code;
        const title = 'Busly · ' + entry.stop.name;
        if (navigator.share) { try { await navigator.share({ title, url }); } catch (err) {} }
        else { try { await navigator.clipboard.writeText(url); toast(T('הקישור הועתק 📋', 'Link copied 📋')); } catch (err) { dialog({ title, body: esc(url), cancel: '' }); } }
        return;
      }
      if (t.closest('#use-loc')) { const all = store.get('walk', {}); if (all[entry.stop.code]) { delete all[entry.stop.code]; store.set('walk', all); } startLocation(true); toast(T('מחפשת את המיקום שלך…', 'Finding your location…')); return; }
      if (t.closest('#walk')) {
        const w = walkFor(entry.stop);
        const v = await dialog({ title: T('כמה דקות הליכה לתחנה?', 'How many minutes to walk to the stop?'), body: T('נשתמש במספר הזה לחישוב "צאי עכשיו". ריק = לפי המיקום שלך.', 'We use this for "leave now". Empty = from your location.'), input: { value: w.src === 'manual' ? w.min : '', type: 'number', placeholder: String(w.min) }, ok: T('שמירה', 'Save') });
        if (v === null) return;
        const all = store.get('walk', {});
        const n = parseInt(v, 10);
        if (v === '' || isNaN(n)) { delete all[entry.stop.code]; startLocation(true); } else all[entry.stop.code] = { mode: 'manual', min: Math.max(0, Math.min(90, n)) };
        store.set('walk', all); head(); paint(); applyLang(main);
      }
    }

    const tick = () => { if (Date.now() >= nextAt) load(false); else paint(); };
    const relocate = () => { if (entry) { head(); paint(); paintMap(); applyLang(main); } };
    hereListeners.add(relocate);
    onLeave(() => hereListeners.delete(relocate));
    load(false);
    timer = setInterval(tick, 1000);
    onLeave(() => { clearInterval(timer); if (map) map.remove(); paintMap.fitted = false; });
  }

  function viewNear() {
    main.innerHTML = `
      <section class="hero b-hero small-hero"><h1>📍 ${T('תחנות', 'Stops')} <em>${T('לידי', 'near me')}</em></h1>
        <p>${T('מוצאים את התחנות הקרובות ורואים כמה דקות הליכה לכל אחת.', 'Find the closest stops and how many minutes away each one is.')}</p>
        <div class="hero-actions"><button class="btn lilac" type="button" id="locate">📍 ${T('מציאת תחנות לידי', 'Find stops near me')}</button></div></section>
      <div class="stop-grid near-grid">
        <section class="card"><ol class="rows near-list" id="near-list"><li class="empty">${T('לחצי על הכפתור, או גררי את המפה ולחצי "חיפוש באזור הזה".', 'Tap the button, or move the map and tap "Search this area".')}</li></ol></section>
        <section class="card map-card"><div id="map" class="map tall"></div>
          <button class="btn soft small area-btn" type="button" id="area">🔎 ${T('חיפוש באזור הזה', 'Search this area')}</button></section>
      </div>`;
    const start = here || { lat: 32.0809, lon: 34.7806 };
    const map = makeMap($('#map'), start, here ? 16 : 13);
    const layer = map ? L.layerGroup().addTo(map) : null;
    onLeave(() => map && map.remove());

    async function search(pos, fromMe) {
      $('#near-list').innerHTML = '<li class="skel row-skel"></li>'.repeat(4);
      try {
        const stops = (await C.nearbyStops(pos, fromMe ? 600 : 900)).slice(0, 25);
        if (!stops.length) { $('#near-list').innerHTML = `<li class="empty">🤷 ${T('לא נמצאו תחנות באזור. נסי להגדיל את המפה או להזיז אותה.', 'No stops here. Try zooming out or moving the map.')}</li>`; return; }
        $('#near-list').innerHTML = stops.map((s) => {
          const w = fromMe ? C.walkMinutes(s.dist, settings.speed) : null;
          return `<li><a class="row near-row" href="#/stop/${s.code}"><span class="line-badge stopb">🚏</span>
            <div class="row-main"><b>${esc((!he() && s.nameEn) || s.name || T('תחנה', 'Stop'))}</b><small>#${s.code}${w ? ` · 🚶 ${T(`${w} דק'`, `${w} min`)}` : ''}</small></div>
            <span class="fav-go">${T('לזמנים ←', 'Times →')}</span></a></li>`;
        }).join('');
        if (layer) {
          layer.clearLayers();
          stops.forEach((s) => L.marker([s.lat, s.lon], { icon: pin('stop small', '🚏'), title: s.name }).on('click', () => { location.hash = '#/stop/' + s.code; }).bindTooltip(`${esc(s.name)} #${s.code}`).addTo(layer));
          if (fromMe) map.setView([pos.lat, pos.lon], 16);
        }
      } catch (e) {
        $('#near-list').innerHTML = `<li class="empty">😕 ${T('שירות המפות עמוס כרגע. נסי שוב בעוד רגע, או הקלידי מספר תחנה בעמוד הבית.', 'The map service is busy. Try again soon, or type a stop number on the home page.')} <a href="#/">${T('לעמוד הבית', 'Home')}</a></li>`;
      }
    }
    $('#locate').addEventListener('click', () => {
      if (here) return search(here, true);
      startLocation(true);
      $('#near-list').innerHTML = `<li class="empty">⏳ ${T('מחפשת את המיקום שלך…', 'Finding your location…')}</li>`;
      const once = () => { hereListeners.delete(once); search(here, true); if (map) L.marker([here.lat, here.lon], { icon: pin('me', '🙂') }).addTo(map); };
      hereListeners.add(once);
      onLeave(() => hereListeners.delete(once));
    });
    $('#area').addEventListener('click', () => {
      if (!map) return toast(T('המפה לא זמינה', 'Map is unavailable'));
      if (map.getZoom() < 14) { toast(T('התקרבי קצת במפה כדי לחפש', 'Zoom in a little to search')); return; }
      const c = map.getCenter(); search({ lat: c.lat, lon: c.lng }, false);
    });
    if (here) search(here, true);
  }

  function viewSaved() {
    const list = favs.map((f, i) => `<li class="row saved-row">
        <span class="line-badge stopb">⭐</span>
        <a class="row-main" href="#/stop/${esc(f.code)}"><b>${esc(f.nick || f.name)}</b><small>${esc(f.nick ? f.name + ' · ' : '')}#${esc(f.code)}</small></a>
        <button class="btn soft small" type="button" data-rename="${i}">✏️ ${T('שינוי שם', 'Rename')}</button>
        <button class="btn danger small" type="button" data-del="${i}">🗑 ${T('הסרה', 'Remove')}</button></li>`).join('');
    main.innerHTML = `<section class="hero b-hero small-hero"><h1>⭐ ${T('התחנות', 'My')} <em>${T('שלי', 'stops')}</em></h1>
      <p>${T('התחנות ששמרת נשמרות רק במכשיר הזה.', 'Saved stops stay on this device only.')}</p></section>
      <section class="card"><ol class="rows">${list || `<li class="empty">🌱 ${T('עוד לא שמרת תחנות. פתחי תחנה ולחצי על הכוכב ☆', 'No saved stops yet. Open a stop and tap the star ☆')} <a href="#/">${T('לחיפוש תחנה', 'Find a stop')}</a></li>`}</ol></section>`;
    main.onclick = async (e) => {
      const r = e.target.closest('[data-rename]'), d = e.target.closest('[data-del]');
      if (r) { const f = favs[r.dataset.rename]; const v = await dialog({ title: T('שם חדש', 'New name'), input: { value: f.nick || '', placeholder: f.name }, ok: T('שמירה', 'Save') }); if (v === null) return; f.nick = v; saveFavs(); viewSaved(); }
      if (d) { const f = favs[d.dataset.del]; if (await dialog({ title: T(`להסיר את "${f.nick || f.name}"?`, `Remove "${f.nick || f.name}"?`), ok: T('הסרה', 'Remove') })) { favs.splice(d.dataset.del, 1); saveFavs(); viewSaved(); toast(T('הוסר', 'Removed')); } }
    };
    onLeave(() => { main.onclick = null; });
  }

  function viewSettings() {
    const perm = 'Notification' in window ? Notification.permission : 'unsupported';
    const permTxt = { granted: T('פעילות ✅', 'On ✅'), denied: T('חסומות בדפדפן', 'Blocked in the browser'), default: T('עוד לא אושרו', 'Not allowed yet'), unsupported: T('לא נתמכות בדפדפן הזה', 'Not supported here') }[perm];
    const seg = (key, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button type="button" data-set="${key}" data-val="${v}" aria-pressed="${settings[key] == v}">${l}</button>`).join('')}</div>`;
    const step = (key, label, max) => `<div class="stepper"><button type="button" data-step="${key}" data-d="-1" aria-label="${T('פחות', 'Less')}">−</button><output>${settings[key]} ${T("דק'", 'min')}</output><button type="button" data-step="${key}" data-d="1" data-max="${max}" aria-label="${T('יותר', 'More')}">+</button></div>`;
    main.innerHTML = `<section class="hero b-hero small-hero"><h1>⚙️ <em>${T('הגדרות', 'Settings')}</em></h1></section>
      <div class="cards settings">
        <div class="card"><h3>🚶 ${T('קצב הליכה', 'Walking pace')}</h3><p class="muted">${T('משפיע על זמן ההליכה שמחושב מהמיקום שלך.', 'Used to turn your distance into walking time.')}</p>
          ${seg('speed', [[4, T('רגוע', 'Relaxed')], [4.8, T('רגיל', 'Normal')], [5.8, T('מהיר', 'Brisk')]])}</div>
        <div class="card"><h3>⏱ ${T('מרווח ביטחון', 'Safety margin')}</h3><p class="muted">${T('כמה דקות להגיע לפני האוטובוס.', 'How early to be at the stop.')}</p>${step('buffer', '', 10)}</div>
        <div class="card"><h3>🔔 ${T('תזכורת מוקדמת', 'Early reminder')}</h3><p class="muted">${T('כמה דקות לפני "צאי עכשיו" לקבל הכנה. 0 = בלי.', 'Minutes before "leave now" to get a heads up. 0 = off.')}</p>${step('lead', '', 10)}</div>
        <div class="card"><h3>📣 ${T('התראות וצליל', 'Alerts and sound')}</h3><p class="muted">${T('התראות דפדפן:', 'Browser notifications:')} <b>${permTxt}</b></p>
          <div class="hero-actions left">
            ${perm === 'default' ? `<button class="btn lilac small" type="button" id="perm">${T('הפעלת התראות', 'Turn on notifications')}</button>` : ''}
            <button class="btn soft small" type="button" id="test">🔔 ${T('התראת ניסיון', 'Test alert')}</button>
            <button class="btn soft small" type="button" data-toggle="sound" aria-pressed="${settings.sound}">${settings.sound ? '🔊 ' + T('צליל פועל', 'Sound on') : '🔇 ' + T('צליל כבוי', 'Sound off')}</button>
          </div></div>
        <div class="card"><h3>🧹 ${T('הנתונים שלך', 'Your data')}</h3><p class="muted">${T('הכל נשמר רק במכשיר: תחנות, זמני הליכה והגדרות.', 'Everything stays on this device: stops, walking times and settings.')}</p>
          <button class="btn danger small" type="button" id="wipe">🗑 ${T('מחיקת הכל', 'Delete everything')}</button></div>
      </div>`;
    main.onclick = async (e) => {
      const s = e.target.closest('[data-set]'), st = e.target.closest('[data-step]'), tg = e.target.closest('[data-toggle]');
      if (s) { settings[s.dataset.set] = parseFloat(s.dataset.val); saveSettings(); viewSettings(); }
      else if (st) { const k = st.dataset.step; settings[k] = Math.max(0, Math.min(10, settings[k] + +st.dataset.d)); saveSettings(); viewSettings(); }
      else if (tg) { settings.sound = !settings.sound; saveSettings(); viewSettings(); if (settings.sound) chime(); }
      else if (e.target.closest('#perm')) { await askNotify(); viewSettings(); }
      else if (e.target.closest('#test')) notify(T('צאי עכשיו! 🏃‍♀️', 'Leave now! 🏃‍♀️'), T('ככה תיראה ההתראה שלך', 'This is how your alert will look'));
      else if (e.target.closest('#wipe')) {
        if (!(await dialog({ title: T('למחוק את כל הנתונים?', 'Delete all data?'), body: T('התחנות השמורות, זמני ההליכה וההגדרות יימחקו מהמכשיר.', 'Saved stops, walking times and settings will be removed from this device.'), ok: T('מחיקה', 'Delete') }))) return;
        ['settings', 'favs', 'walk', 'alarm', 'locOk'].forEach((k) => { try { localStorage.removeItem('busly-' + k); } catch (err) {} });
        favs = []; alarm = null; paintAlarm(); Object.assign(settings, { speed: 4.8, buffer: 2, lead: 2, sound: true });
        toast(T('הכל נמחק 🧹', 'All cleared 🧹')); viewSettings();
      }
    };
    onLeave(() => { main.onclick = null; });
  }

  function viewAbout() {
    main.innerHTML = `<section class="hero b-hero small-hero"><h1>💡 ${T('איך Busly יודעת', 'How Busly')} <em>${T('מתי הוא מגיע', 'knows')}</em></h1></section>
      <div class="cards about">
        <div class="card"><h3>🗓 ${T('לוח הזמנים', 'The timetable')}</h3><p>${T('משרד התחבורה מפרסם כל יום את כל הנסיעות המתוכננות (GTFS). כך אנחנו יודעים אילו קווים עוצרים בתחנה ומתי.', 'The Ministry of Transport publishes every planned trip daily (GTFS). That tells us which lines stop here and when.')}</p></div>
        <div class="card"><h3>📡 ${T('המיקום האמיתי', 'The real position')}</h3><p>${T('כל אוטובוס משדר את המיקום שלו (SIRI). Busly לוקחת את המיקום האחרון, מודדת כמה מסלול נשאר עד התחנה ומחשבת זמן הגעה לפי מהירות ממוצעת בעיר.', 'Every bus reports its position (SIRI). Busly takes the latest one, measures how much route is left to your stop and estimates the arrival from typical city speed.')}</p></div>
        <div class="card"><h3>🏃‍♀️ ${T('צאי עכשיו', 'Leave now')}</h3><p>${T('זמן ההגעה פחות זמן ההליכה שלך פחות מרווח הביטחון. כשזה מגיע לאפס, מקבלים התראה, צליל ורטט.', 'Arrival time minus your walk minus the safety margin. When it hits zero you get a notification, a sound and a buzz.')}</p></div>
        <div class="card"><h3>🎯 ${T('כמה זה מדויק?', 'How accurate is it?')}</h3><p>${T('המיקומים מגיעים באיחור קצר, ולכן ליד כל אוטובוס כתוב מתי נראה לאחרונה. כשאין אות חי מוצג לוח הזמנים ומסומן ככזה.', 'Positions arrive with a short delay, so each bus shows when it was last seen. Without a live signal you see the timetable, clearly marked.')}</p></div>
      </div>
      <h2 class="section-title">${T('מקורות', 'Sources')}</h2>
      <div class="card src-links">
        <a href="https://open-bus-stride-api.hasadna.org.il/docs" target="_blank" rel="noopener">🚌 Open Bus Stride API · ${T('הסדנא לידע ציבורי', 'The Public Knowledge Workshop')}</a>
        <a href="https://www.gov.il/he/pages/gtfs_general_transit_feed_specifications" target="_blank" rel="noopener">🏛 ${T('משרד התחבורה · מידע פתוח GTFS', 'Ministry of Transport · GTFS open data')}</a>
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">🗺 OpenStreetMap · ${T('תחנות ומפות', 'stops and maps')}</a>
        <a href="https://github.com/NoyaAdivi/busly" target="_blank" rel="noopener">💻 ${T('הקוד ב-GitHub', 'The code on GitHub')}</a>
      </div>`;
  }

  function viewA11y() {
    main.innerHTML = `<section class="hero b-hero small-hero"><h1>♿ <em>${T('הצהרת נגישות', 'Accessibility statement')}</em></h1></section>
      <div class="card prose"><p>${T('Busly נבנתה כך שכל אחד יוכל להשתמש בה: ניווט מלא במקלדת, תוויות לקוראי מסך, הודעות חיות על עדכוני זמנים, ניגודיות גבוהה, הגדלת טקסט, עצירת אנימציות, הדגשת קישורים וגופן פשוט.', 'Busly is built so everyone can use it: full keyboard navigation, screen reader labels, live announcements of time updates, high contrast, bigger text, stopping animations, highlighted links and a simple font.')}</p>
      <p>${T('את תפריט הנגישות פותחים מהכפתור העגול, ואפשר לגרור אותו לכל מקום במסך או להזיז אותו עם החצים.', 'Open the accessibility menu from the round button. You can drag it anywhere or move it with the arrow keys.')}</p>
      <p>${T('נתקלת בבעיה?', 'Found a problem?')} <a href="https://github.com/NoyaAdivi/busly/issues" target="_blank" rel="noopener">${T('ספרי לנו ב-GitHub', 'Tell us on GitHub')}</a>.</p></div>`;
  }

  /* ---------- router ---------- */
  function route() {
    cleanup.forEach((f) => { try { f(); } catch (e) {} }); cleanup = [];
    const [, page = '', arg] = location.hash.split('/');
    const views = { '': viewHome, home: viewHome, near: viewNear, saved: viewSaved, settings: viewSettings, about: viewAbout, accessibility: viewA11y };
    if (page === 'stop' && arg) viewStop(decodeURIComponent(arg));
    else (views[page] || viewHome)();
    const nav = page === 'stop' ? '' : page || 'home';
    $$('.site-head nav a').forEach((a) => (a.dataset.nav === nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    document.title = 'Busly · ' + (page === 'stop' ? T('זמנים בתחנה', 'Stop times') : T('מתי האוטובוס שלי מגיע, באמת', 'When does my bus really come'));
    applyLang();
    if (location.hash && location.hash !== '#/') main.focus({ preventScroll: true });
    scrollTo({ top: 0 });
  }
  addEventListener('hashchange', route);
  // re-draw the map tiles when the theme flips
  document.getElementById('theme').addEventListener('click', () => setTimeout(() => { if (/^#\/(stop|near)/.test(location.hash)) route(); }, 60));
  route();
})();
