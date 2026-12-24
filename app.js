/* Busly: when is my bus really coming. Timetable + live GPS from the Ministry of Transport open data
   (through the Open Bus Stride API), with a "leave now" alert based on your walking time to the stop. */
(() => {
  'use strict';
  const K = () => window.Core;
  const B = () => window.BuslyCore;
  let favs = [], stop = null, rows = [], loading = false, err = '', updated = 0, offline = false, syncing = false, timer = 0, tick = 0;
  let walk = null, near = [], nearState = 'idle', me = null, set = { buffer: 2, speed: 4.8 }, alarms = [], map = null, line = 'all';

  const save = () => { K().store.set('favs', favs); K().store.set('set', set); K().store.set('alarms', alarms); };
  const isFav = code => favs.some(f => f.code === code);
  const walkMin = () => walk != null ? walk : (me && stop ? B().walkMinutes(B().distanceM(me, stop), set.speed) : 5);
  const minsTxt = m => m <= 0 ? K().L('עכשיו', 'now') : K().L(`${m} דק׳`, `${m} min`);

  /* ---------- loading a stop ---------- */
  async function openStop(code, { demo = false, quiet = false } = {}) {
    const { L, go, refresh } = K();
    clearInterval(timer); err = ''; offline = false; line = 'all';
    if (demo) { const d = B().demo(); stop = d.stop; rows = d.rows; updated = Date.now(); walk = null; go('stop'); startTimer(); return; }
    // show the saved timetable at once, then swap in live data when the server answers
    syncing = fromCache(+code, true); loading = !syncing; if (!quiet) go('stop'); else refresh();
    try {
      const s = await B().findStop(+code);
      if (!s) { err = L(`לא מצאתי תחנה עם המספר ${code}. המספר כתוב על השלט בתחנה.`, `No stop with number ${code}. The number is on the sign at the stop.`); stop = null; }
      else { stop = s; K().store.set('last', s.code); await load(); }
    } catch (e) { console.warn(e); if (fromCache(+code)) { loading = false; syncing = false; refresh(); startTimer(); return; } err = L('😕 אין כרגע חיבור לשרת המידע של משרד התחבורה. אפשר לנסות שוב או לראות הדגמה.', '😕 Cannot reach the Ministry of Transport data right now. Try again or see a demo.'); }
    loading = false; syncing = false; refresh(); startTimer();
  }
  async function load() {
    if (!stop || stop.demo) return;
    const now = Date.now(), rides = await B().plannedRides(stop, now);
    const veh = await B().liveVehicles(stop, rides.map(r => r.lineRef), now);
    rows = B().board(rides, veh, stop, now); updated = Date.now(); offline = false;
    try { K().store.set('cache:' + stop.code, { stop, rides: rides.filter(r => r.planned > now - 3e5).slice(0, 80), at: now }); } catch {}
  }
  // No connection: show the planned times saved on the last successful visit, without live GPS
  function fromCache(code, silent = false) {
    const c = K().store.get('cache:' + code, null), now = Date.now();
    if (!c || now - c.at > 18 * 36e5) return false;
    const rides = c.rides.filter(r => r.planned > now - 6e4); if (!rides.length) return false;
    stop = c.stop; rows = B().board(rides, [], stop, now); updated = c.at; offline = true; err = '';
    if (!silent) K().toast(K().L('📴 אין חיבור. מציגים זמנים מתוכננים מהביקור האחרון', '📴 Offline. Showing planned times from your last visit'));
    return true;
  }
  function startTimer() {
    clearInterval(timer);
    timer = setInterval(async () => {
      tick++;
      if (stop && !stop.demo && tick % 6 === 0 && !document.hidden) { try { await load(); } catch { } }
      checkAlarms();
      if (K().tab === 'stop' || K().tab === 'home' || K().tab === 'alarms') K().refresh();
    }, 5000);
  }

  /* ---------- leave now alarms ---------- */
  function checkAlarms() {
    const now = Date.now(); let changed = false;
    alarms.forEach(a => {
      if (a.fired) return;
      if (now >= a.at) {
        a.fired = true; changed = true;
        const msg = K().L(`🏃 יוצאים עכשיו! קו ${a.line} מגיע ל${a.stopName} בעוד ${Math.max(0, Math.round((a.eta - now) / 6e4))} דק׳`, `🏃 Leave now! Line ${a.line} reaches ${a.stopName} in ${Math.max(0, Math.round((a.eta - now) / 6e4))} min`);
        K().toast(msg, { ms: 9000 }); navigator.vibrate?.([200, 100, 200]);
        try { if (Notification.permission === 'granted') new Notification('Busly 🚌', { body: msg, icon: 'icon-192.png', tag: a.id }); } catch { }
      }
    });
    const before = alarms.length; alarms = alarms.filter(a => now - a.eta < 10 * 6e4);
    if (changed || before !== alarms.length) save();
  }
  async function addAlarm(r) {
    const { L, toast } = K();
    const at = r.eta - (walkMin() + set.buffer) * 6e4;
    if (at <= Date.now()) { toast(L('🏃 כבר הזמן לצאת! רצים לתחנה', '🏃 It is already time to go! Run to the stop')); return; }
    alarms.push({ id: K().uid(), line: r.line, dest: r.dest, stopName: stop.name, stopCode: stop.code, eta: r.eta, at, fired: false }); save();
    if ('Notification' in window && Notification.permission === 'default') { try { await Notification.requestPermission(); } catch { } }
    toast(L(`⏰ נזכיר לך לצאת ב־${new Date(at).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}`, `⏰ We'll tell you to leave at ${new Date(at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`));
    K().refresh();
  }

  /* ---------- views ---------- */
  const lineBadge = l => `<span class="line-b" aria-label="${K().L('קו', 'Line')} ${K().esc(l)}">${K().esc(l)}</span>`;
  const home = {
    body() {
      const { L, esc } = K(), nextA = alarms.filter(a => !a.fired).sort((a, b) => a.at - b.at)[0];
      const next = stop && rows.length ? B().status(rows[0], walkMin(), set.buffer) : null;
      const pct = next ? Math.max(0, Math.min(100, Math.round((1 - next.arrive / 30) * 100))) : 0;
      return `<section class="hello"><p class="date">${new Date().toLocaleDateString(K().LOC(), { weekday: 'long', day: 'numeric', month: 'long' })} · ${new Date().toLocaleTimeString(K().LOC(), { hour: '2-digit', minute: '2-digit' })}</p>
        <h1>${L('מתי האוטובוס מגיע?', 'When is my bus coming?')} <span class="wave">🚌</span></h1><p class="sub">${L('באמת. לפי ה־GPS של האוטובוס, לא רק לפי לוח הזמנים', 'Really. By the bus GPS, not just the timetable')}</p><img src="logo.svg" alt="" class="hello-art" width="96" height="96"></section>
      <div class="stats"><button class="stat ring-card" data-go="stop" aria-label="${next ? L(`האוטובוס הבא בעוד ${next.arrive} דקות`, `Next bus in ${next.arrive} minutes`) : L('בוחרים תחנה', 'Pick a stop')}"><div class="ring" style="--p:${pct}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="bgc" cx="50" cy="50" r="42"/><circle class="fg" cx="50" cy="50" r="42"/></svg><b>${next ? next.arrive : '?'}</b></div><span class="l">${next ? L(`דקות לקו ${esc(rows[0].line)}`, `min to line ${esc(rows[0].line)}`) : L('בוחרים תחנה', 'Pick a stop')}</span></button>
        <button class="stat s-shop" data-go="near"><span class="n">⭐ ${favs.length}</span><span class="l">${L('תחנות שמורות', 'Saved stops')}</span></button>
        <button class="stat s-pts" data-go="alarms"><span class="n">⏰ ${alarms.filter(a => !a.fired).length}</span><span class="l">${nextA ? L(`יוצאים ב־${new Date(nextA.at).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}`, `Leave at ${new Date(nextA.at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`) : L('התראות יציאה', 'Leave alerts')}</span></button></div>
      <form class="card" data-form="code"><div class="card-h"><h2>🚏 ${L('מספר תחנה', 'Stop number')}</h2><button type="button" class="link-btn" data-go="near">📍 ${L('תחנות לידי', 'Stops near me')}</button></div>
        <div class="add-bar" style="position:static;margin:0"><input name="code" inputmode="numeric" pattern="[0-9]{1,6}" required aria-label="${L('מספר התחנה', 'Stop number')}" placeholder="${L('המספר מהשלט בתחנה, למשל 20784', 'The number on the stop sign, e.g. 20784')}"><button class="btn primary">${L('הצגה', 'Show')} 🚌</button></div>
        <p class="tag-tip" style="margin:10px 0 0">🧪 ${L('רוצים לראות איך זה נראה?', 'Want to see how it looks?')} <button type="button" class="link-btn" data-act="demo">${L('תחנה לדוגמה', 'Demo stop')}</button></p></form>
      <section class="card"><div class="card-h"><h2>⭐ ${L('התחנות שלי', 'My stops')}</h2></div>
        ${favs.length ? `<ul class="list">${favs.map(f => `<li class="item"><button class="i-main" data-act="open" data-code="${f.code}"><span class="t-emoji" aria-hidden="true">🚏</span><span class="t-txt"><b>${esc(f.name)}</b><span class="meta"><span>#${f.code}</span><span>${esc(f.city || '')}</span></span></span></button><button class="i-btn" data-act="unfav" data-code="${f.code}" aria-label="${L('הסרה מהשמורות', 'Remove from saved')}: ${esc(f.name)}">🗑️</button></li>`).join('')}</ul>`
        : `<div class="empty"><span class="big">⭐</span>${L('לוחצים על הכוכב בתחנה כדי לשמור אותה כאן.', 'Tap the star on a stop to keep it here.')}</div>`}</section>`;
    }
  };
  const stopV = {
    body() {
      const { L, esc, chips, empty } = K();
      if (loading) return `<div class="page-h"><h1>🚏 ${L('תחנה', 'Stop')}</h1></div><div class="card empty"><span class="big">🚌</span>${L('מביאים זמנים ומיקומים חיים...', 'Getting times and live positions...')}<div class="progress"><i style="width:60%"></i></div></div>`;
      if (err) return `<div class="page-h"><h1>🚏 ${L('תחנה', 'Stop')}</h1></div>` + empty('🤔', esc(err), `<button class="btn primary" data-act="retry">↻ ${L('שוב', 'Retry')}</button> <button class="btn soft" data-act="demo">🧪 ${L('הדגמה', 'Demo')}</button>`);
      if (!stop) return `<div class="page-h"><h1>🚏 ${L('תחנה', 'Stop')}</h1></div>` + empty('🚏', L('עוד לא נבחרה תחנה. מקלידים מספר תחנה בדף הבית או מחפשים תחנות קרובות.', 'No stop yet. Type a stop number on the home page or find nearby stops.'), `<button class="btn primary" data-go="near">📍 ${L('תחנות לידי', 'Stops near me')}</button> <button class="btn soft" data-act="demo">🧪 ${L('הדגמה', 'Demo')}</button>`);
      const lines = [...new Set(rows.map(r => r.line))], list = rows.filter(r => line === 'all' || r.line === line).slice(0, 20), w = walkMin();
      const sec = Math.round((Date.now() - updated) / 1000);
      return `<div class="page-h"><h1>🚏 ${esc(stop.name)}</h1><div class="page-btns"><button class="btn soft" data-act="fav" style="min-height:42px;padding:0 14px" aria-pressed="${isFav(stop.code)}">${isFav(stop.code) ? '⭐' : '☆'}<span class="bt"> ${isFav(stop.code) ? L('שמורה', 'Saved') : L('שמירה', 'Save')}</span></button>${stop.demo ? '' : `<button class="btn soft" data-act="retry" style="min-height:42px;padding:0 14px">↻<span class="bt"> ${L('רענון', 'Refresh')}</span></button><button class="btn soft" data-act="share-stop" style="min-height:42px;padding:0 14px">🔗<span class="bt"> ${L('שיתוף', 'Share')}</span></button>`}</div></div>
        <div class="row stop-meta"><span class="pill">#${stop.code}</span>${stop.city ? `<span class="pill lilac">${esc(stop.city)}</span>` : ''}${stop.demo ? `<span class="pill blush">🧪 ${L('הדגמה', 'Demo')}</span>` : (offline && syncing ? `<span class="pill">⏳ ${L('מעדכן נתונים חיים…', 'Getting live data…')}</span>` : offline ? `<span class="pill blush">📴 ${L('לא מקוון · לפי לוח הזמנים', 'Offline · by timetable')}</span>` : `<span class="pill mint"><span class="live-dot"></span> ${L(`עודכן לפני ${sec} שנ׳`, `updated ${sec}s ago`)}</span>`)}
          <button class="pill walk" data-act="walk">🚶 ${L(`${w} דק׳ הליכה`, `${w} min walk`)} ✏️</button></div>
        ${lines.length > 1 ? chips('line', [['all', L('כל הקווים', 'All lines')], ...lines.map(l => [l, `🚌 ${esc(l)}`])], line, 'scroll') : ''}
        ${list.length ? `<ul class="list arrivals">${list.map((r, i) => { const s = B().status(r, w, set.buffer), al = alarms.find(a => a.line === r.line && Math.abs(a.eta - r.eta) < 6e4 * 3 && !a.fired); return `<li class="item arr ${s.kind}" style="--i:${i}">
          ${lineBadge(r.line)}<span class="t-txt grow"><b>${esc(r.dest || '')}</b><span class="meta">${r.live ? `<span class="mint-t"><span class="live-dot"></span> ${r.age > 180 ? L(`GPS מלפני ${Math.round(r.age / 60)} דק׳`, `GPS ${Math.round(r.age / 60)} min ago`) : L('לפי GPS', 'GPS live')}</span>` : `<span>🕒 ${L('לפי לוח זמנים', 'Timetable')}</span>`}${r.live && r.delay ? `<span class="${r.delay > 0 ? 'due-late' : 'mint-t'}">${r.delay > 0 ? L(`מאחר ${r.delay} דק׳`, `${r.delay} min late`) : L(`מקדים ${-r.delay} דק׳`, `${-r.delay} min early`)}</span>` : ''}${r.agency ? `<span>${esc(r.agency)}</span>` : ''}</span>
          <span class="leave">${s.kind === 'go' ? `🏃 ${L('לצאת עכשיו!', 'Leave now!')}` : s.kind === 'missed' ? `😕 ${L('לא נספיק', 'Too late')}` : `🚶 ${L(`יוצאים בעוד ${s.leave} דק׳`, `Leave in ${s.leave} min`)}`}</span></span>
          <span class="eta"><b>${s.arrive <= 0 ? L('מגיע', 'Now') : s.arrive}</b><small>${s.arrive <= 0 ? '' : L('דק׳', 'min')}</small></span>
          <button class="i-btn ${al ? 'on' : ''}" data-act="alarm" data-i="${rows.indexOf(r)}" ${s.kind === 'missed' ? 'disabled' : ''} aria-label="${al ? L('יש התראה', 'Alert set') : L('להזכיר לי לצאת', 'Remind me to leave')}: ${L('קו', 'line')} ${esc(r.line)}" title="${L('להזכיר לי לצאת', 'Remind me to leave')}">${al ? '⏰' : '🔔'}</button></li>`; }).join('')}</ul>`
          : `<div class="card empty"><span class="big">🌙</span>${L('אין אוטובוסים בשעתיים הקרובות בתחנה הזאת.', 'No buses in the next two hours at this stop.')}</div>`}
        <div id="map" class="map" aria-label="${L('מפה של התחנה והאוטובוסים בדרך', 'Map of the stop and buses on the way')}"></div>
        ${rows.some(r => r.lastWeek) ? `<p class="foot-note">📅 ${L('לוח הזמנים של היום עוד לא פורסם, אז הזמנים המתוכננים הם מאותו יום בשבוע שעבר. ה־GPS הוא מהיום.', "Today's timetable is not online yet, so planned times come from the same day last week. GPS is from today.")}</p>` : ''}
        <p class="foot-note">${L('מקור: משרד התחבורה דרך Open Bus Stride API של הסדנא לידע ציבורי. ה־GPS מתעדכן כל דקה בערך.', 'Source: Ministry of Transport via the Public Knowledge Workshop Open Bus Stride API. GPS updates about every minute.')}</p>`;
    },
    after(root) { drawMap(root.querySelector('#map')); }
  };
  function drawMap(el) {
    if (!el) return;
    if (!window.L) { el.innerHTML = `<div class="empty">🗺️ ${K().L('המפה לא נטענה, הזמנים עובדים כרגיל.', 'The map did not load, times still work.')}</div>`; el.style.height = 'auto'; return; }
    if (map && map._container === el) { updateMap(); return; }
    if (map) { try { map.remove(); } catch { } }
    map = window.L.map(el, { scrollWheelZoom: false }); window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(map);
    map._lay = window.L.layerGroup().addTo(map); updateMap(true);
  }
  function updateMap(fit) {
    if (!map || !stop) return; const g = map._lay; g.clearLayers(); const pts = [[stop.lat, stop.lon]];
    window.L.marker([stop.lat, stop.lon], { icon: window.L.divIcon({ className: 'pin', html: '<span style="--c:#1b2d5c">🚏</span>', iconSize: [34, 34], iconAnchor: [17, 30] }) }).addTo(g).bindPopup(K().esc(stop.name));
    rows.filter(r => r.pos && (line === 'all' || r.line === line)).slice(0, 15).forEach(r => { window.L.marker([r.pos.lat, r.pos.lon], { icon: window.L.divIcon({ className: 'bus-pin', html: `<span>${K().esc(r.line)}</span>`, iconSize: [36, 26], iconAnchor: [18, 13] }) }).addTo(g).bindPopup(`${K().L('קו', 'Line')} ${K().esc(r.line)} · ${minsTxt(Math.round((r.eta - Date.now()) / 6e4))}`); pts.push([r.pos.lat, r.pos.lon]); });
    if (me) { window.L.circleMarker([me.lat, me.lon], { radius: 8, color: '#1b2d5c', fillColor: '#7cc4ef', fillOpacity: 1 }).addTo(g); pts.push([me.lat, me.lon]); }
    if (fit) map.fitBounds(pts, { padding: [30, 30], maxZoom: 16 });
  }
  const nearV = {
    body() {
      const { L, esc, empty } = K();
      return `<div class="page-h"><h1>📍 ${L('תחנות לידי', 'Stops near me')}</h1></div>
        ${nearState === 'idle' ? empty('📍', L('מאשרים מיקום, ו־Busly מוצא את התחנות הכי קרובות ואת זמן ההליכה לכל אחת.', 'Allow location, and Busly finds the closest stops and the walking time to each one.'), `<button class="btn primary" data-act="locate">📍 ${L('מציאת תחנות', 'Find stops')}</button>`)
        : nearState === 'load' ? `<div class="card empty"><span class="big">🛰️</span>${L('מחפשים תחנות סביבך...', 'Looking for stops around you...')}<div class="progress"><i style="width:55%"></i></div></div>`
        : nearState === 'err' ? empty('😕', L('לא הצלחנו למצוא מיקום או תחנות. אפשר להקליד מספר תחנה בדף הבית.', 'Could not get your location or stops. You can type a stop number on the home page.'), `<button class="btn primary" data-act="locate">↻ ${L('שוב', 'Retry')}</button>`)
        : near.length ? `<ul class="list">${near.slice(0, 15).map((s, i) => `<li class="item" style="--i:${i}"><button class="i-main" data-act="open" data-code="${s.code}"><span class="t-emoji" aria-hidden="true">🚏</span><span class="t-txt"><b>${esc(K().EN() && s.nameEn ? s.nameEn : s.name || L('תחנה', 'Stop'))}</b><span class="meta"><span>#${s.code}</span><span>📏 ${Math.round(s.dist)} ${L('מ׳', 'm')}</span><span>🚶 ${B().walkMinutes(s.dist, set.speed)} ${L('דק׳', 'min')}</span></span></span></button>
            <button class="i-btn" data-act="${isFav(s.code) ? 'unfav' : 'fav-near'}" data-code="${s.code}" data-name="${esc(s.name)}" aria-label="${isFav(s.code) ? L('הסרה מהשמורות', 'Unsave') : L('שמירה', 'Save')}">${isFav(s.code) ? '⭐' : '☆'}</button></li>`).join('')}</ul>`
        : empty('🌵', L('לא נמצאו תחנות ברדיוס של 600 מטר.', 'No stops within 600 meters.'), `<button class="btn primary" data-act="locate">↻ ${L('חיפוש שוב', 'Search again')}</button>`)}`;
    }
  };
  const alarmsV = {
    body() {
      const { L, esc } = K(), list = alarms.slice().sort((a, b) => a.at - b.at);
      return `<div class="page-h"><h1>⏰ ${L('התראות יציאה', 'Leave alerts')}</h1></div>
        <p class="tag-tip">${L('בכל אוטובוס לוחצים 🔔, ו־Busly מזכיר לצאת בדיוק בזמן לפי זמן ההליכה שלך ועוד מרווח ביטחון. משאירים את האתר פתוח.', 'Tap 🔔 on any bus, and Busly reminds you to leave right on time by your walking time plus a safety margin. Keep the site open.')}</p>
        ${list.length ? `<ul class="list">${list.map(a => { const m = Math.round((a.at - Date.now()) / 6e4); return `<li class="item ${a.fired ? 'done' : ''}"><span class="i-main">${lineBadge(a.line)}<span class="t-txt"><b>${esc(a.stopName)}</b><span class="meta"><span>${a.fired ? `✅ ${L('הזכרנו', 'Reminded')}` : `🚶 ${L(`יוצאים בעוד ${minsTxt(m)}`, `Leave in ${minsTxt(m)}`)}`}</span><span>🕒 ${new Date(a.at).toLocaleTimeString(K().LOC(), { hour: '2-digit', minute: '2-digit' })}</span></span></span></span><button class="i-btn" data-act="del-alarm" data-id="${a.id}" aria-label="${L('ביטול ההתראה', 'Cancel the alert')}">🗑️</button></li>`; }).join('')}</ul>`
        : `<div class="card empty"><span class="big">🔔</span>${L('אין התראות. בוחרים תחנה ולוחצים 🔔 ליד האוטובוס.', 'No alerts. Pick a stop and tap 🔔 next to a bus.')}</div>`}
        <section class="card"><h2 style="margin-bottom:12px">⚙️ ${L('הגדרות', 'Settings')}</h2><form class="form" data-form="set">
          <div class="grid2"><label class="field"><span>${L('מרווח ביטחון (דקות)', 'Safety margin (min)')}</span><input type="number" name="buffer" min="0" max="15" value="${set.buffer}"></label>
          <label class="field"><span>${L('קצב הליכה', 'Walking pace')}</span><select name="speed"><option value="3.8" ${set.speed == 3.8 ? 'selected' : ''}>🐢 ${L('רגוע', 'Relaxed')}</option><option value="4.8" ${set.speed == 4.8 ? 'selected' : ''}>🚶 ${L('רגיל', 'Normal')}</option><option value="6" ${set.speed == 6 ? 'selected' : ''}>🏃 ${L('מהיר', 'Fast')}</option></select></label></div>
          <div class="actions"><button class="btn primary">💾 ${L('שמירה', 'Save')}</button><button type="button" class="btn soft" data-act="perm">📲 ${L('התראות בטלפון', 'Phone notifications')}</button></div></form></section>`;
    }
  };

  window.APP = {
    id: 'busly', name: 'Busly', repo: 'busly', sync: 'local',
    sub: ['מתי האוטובוס מגיע', 'When the bus comes'],
    title: ['Busly · מתי האוטובוס שלי מגיע, באמת', 'Busly · When is my bus really coming'],
    desc: ['Busly: זמני הגעה אמיתיים של אוטובוסים לפי מיקום חי, והתראת "לצאת עכשיו" לפי זמן ההליכה שלך לתחנה.', 'Busly: real bus arrival times from live GPS, and a "leave now" alert based on your walking time to the stop.'],
    tagline: ['זמני הגעה אמיתיים, והתראה מתי לצאת מהבית', 'Real arrival times, and an alert for when to leave home'],
    privacy: { he: 'התחנות השמורות וההתראות נשמרים רק בדפדפן שלך. המיקום משמש רק במכשיר כדי למצוא תחנות קרובות ולחשב זמן הליכה. הבקשות לנתוני האוטובוסים נשלחות ל־Open Bus Stride API ולתחנות קרובות ל־OpenStreetMap, בלי פרטים מזהים.', en: 'Saved stops and alerts are kept only in your browser. Your location is used only on the device to find nearby stops and measure walking time. Bus data requests go to the Open Bus Stride API and nearby stops to OpenStreetMap, with no identifying details.' },
    terms: { he: 'הזמנים מבוססים על נתונים פתוחים של משרד התחבורה ועלולים להשתנות. כדאי להשאיר מרווח ביטחון.', en: 'Times are based on open Ministry of Transport data and may change. Leave yourself a safety margin.' },
    a11yLimits: { he: ['המפה היא תוספת. כל הזמנים מופיעים גם ברשימה שמעליה'], en: ['The map is extra. Every time is also in the list above it'] },
    help: [['🚏', 'בוחרים תחנה', 'מקלידים את המספר מהשלט, או מוצאים תחנות לידך לפי מיקום.', 'Pick a stop', 'Type the number on the sign, or find stops near you by location.'],
      ['🛰️', 'זמן אמיתי', 'כשיש GPS לאוטובוס, הזמן מחושב לפי המרחק שנשאר לו, לא לפי הלו״ז.', 'Real time', 'When a bus has GPS, the time is worked out from the distance it has left, not the timetable.'],
      ['🚶', 'מתי לצאת', 'Busly יודע כמה זמן ההליכה שלך לתחנה ואומר בדיוק מתי לצאת.', 'When to leave', 'Busly knows your walking time to the stop and tells you exactly when to leave.'],
      ['🔔', 'התראה בזמן', 'לוחצים 🔔 על אוטובוס ומקבלים "יוצאים עכשיו!" בדיוק בזמן.', 'An alert on time', 'Tap 🔔 on a bus and get "Leave now!" right on time.']],
    views: [{ id: 'home', icon: '🏠', he: 'בית', en: 'Home', ...home }, { id: 'stop', icon: '🚏', he: 'תחנה', en: 'Stop', ...stopV }, { id: 'near', icon: '📍', he: 'לידי', en: 'Nearby', ...nearV }, { id: 'alarms', icon: '⏰', he: 'התראות', en: 'Alerts', ...alarmsV }],
    badges: () => ({ alarms: alarms.filter(a => !a.fired).length }),
    fab: () => null,
    onChip(g, v) { if (g === 'line') { line = v; K().refresh(); } },
    init() {
      favs = K().store.get('favs', []); set = K().store.get('set', set); alarms = K().store.get('alarms', []);
      // a shared link like ?stop=20784 opens that stop straight away
      const q = new URLSearchParams(location.search).get('stop');
      if (q && /^\d{1,6}$/.test(q)) { history.replaceState(null, '', location.pathname + '#stop'); openStop(+q); }
      else { const last = K().store.get('last', null); if (last) openStop(last, { quiet: true }); }
      startTimer();
    },
    forms: {
      code(f, d) { openStop(String(d.get('code')).trim()); },
      set(f, d) { set = { buffer: Math.max(0, Math.min(15, +d.get('buffer') || 0)), speed: +d.get('speed') || 4.8 }; save(); K().refresh(); K().toast(K().L('💾 נשמר', '💾 Saved')); },
      walk(f, d) { const v = String(d.get('w')).trim(); walk = v === '' ? null : Math.max(0, Math.min(60, +v)); K().closeSheet(); K().refresh(); }
    },
    acts: {
      demo() { openStop(0, { demo: true }); },
      open(a) { openStop(a.dataset.code); },
      retry() { if (stop && !stop.demo) openStop(stop.code); else if (K().store.get('last', null)) openStop(K().store.get('last')); else openStop(0, { demo: true }); },
      async 'share-stop'() {
        if (!stop) return;
        const url = location.origin + location.pathname + '?stop=' + stop.code, L = K().L;
        const title = 'Busly · ' + stop.name, text = L(`מתי האוטובוס מגיע לתחנה ${stop.name}?`, `When is the bus coming to ${stop.name}?`);
        if (navigator.share) { try { await navigator.share({ title, text, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
        K().copy(url, L('🔗 הקישור לתחנה הועתק', '🔗 Stop link copied'));
      },
      fav() { if (!stop) return; if (isFav(stop.code)) { favs = favs.filter(f => f.code !== stop.code); K().toast(K().L('☆ הוסרה מהשמורות', '☆ Removed from saved')); } else { favs.push({ code: stop.code, name: stop.name, city: stop.city }); K().toast(K().L('⭐ התחנה נשמרה', '⭐ Stop saved')); } save(); K().go('stop', false); },
      'fav-near'(a) { favs.push({ code: +a.dataset.code, name: a.dataset.name }); save(); K().refresh(); K().toast(K().L('⭐ התחנה נשמרה', '⭐ Stop saved')); },
      unfav(a) { const f = favs.find(x => x.code === +a.dataset.code); favs = favs.filter(x => x.code !== +a.dataset.code); save(); K().refresh(); K().toast(K().L('☆ הוסרה', '☆ Removed'), { undo: () => { favs.push(f); save(); K().refresh(); } }); },
      alarm(a) { const r = rows[+a.dataset.i]; if (r) addAlarm(r); },
      'del-alarm'(a) { alarms = alarms.filter(x => x.id !== a.dataset.id); save(); K().refresh(); K().toast(K().L('🗑️ ההתראה בוטלה', '🗑️ Alert cancelled')); },
      walk() { const { L, sheet } = K(); sheet(() => `<h2 id="sheet-title">🚶 ${L('זמן ההליכה לתחנה', 'Walking time to the stop')}</h2><p class="muted" style="margin-top:-6px">${me ? L('חישבנו לפי המיקום שלך. אפשר לתקן.', 'We worked it out from your location. You can correct it.') : L('בלי מיקום אנחנו מניחים 5 דקות. אפשר לשנות.', 'Without a location we assume 5 minutes. You can change it.')}</p><form class="form" data-form="walk"><label class="field"><span>${L('דקות', 'Minutes')}</span><input type="number" name="w" min="0" max="60" value="${walkMin()}"></label><div class="actions"><button class="btn primary">💾 ${L('שמירה', 'Save')}</button><button type="button" class="btn soft" data-act="locate-me">📍 ${L('לפי המיקום שלי', 'From my location')}</button></div></form>`); },
      'locate-me'() { navigator.geolocation?.getCurrentPosition(p => { me = { lat: p.coords.latitude, lon: p.coords.longitude }; walk = null; K().closeSheet(); K().refresh(); }, () => K().toast(K().L('📍 לא קיבלנו מיקום', '📍 No location')), { timeout: 10000 }); },
      locate() {
        if (!navigator.geolocation) { nearState = 'err'; K().refresh(); return; }
        nearState = 'load'; K().refresh();
        navigator.geolocation.getCurrentPosition(async p => { me = { lat: p.coords.latitude, lon: p.coords.longitude }; try { near = await B().nearbyStops(me); nearState = 'ok'; } catch { nearState = 'err'; } K().refresh(); },
          () => { nearState = 'err'; K().refresh(); }, { timeout: 12000, enableHighAccuracy: true });
      },
      async perm() { if (!('Notification' in window)) { K().toast(K().L('📲 הדפדפן לא תומך בהתראות', '📲 Notifications are not supported')); return; } const r = await Notification.requestPermission(); K().toast(r === 'granted' ? K().L('📲 ההתראות פעילות', '📲 Notifications on') : K().L('🔕 ההתראות חסומות בהגדרות הדפדפן', '🔕 Notifications are blocked in the browser settings')); }
    }
  };
})();
