/* theme.js: Busly's own look and motion ("transit line").
   - draws the animated scene next to the greeting on the home screen
   - plays the entrance motion only when you move to another screen, never on a tap
   - keeps the scene moving smoothly when the screen redraws, and counts numbers up
   Nothing here changes data or behavior. Everything stops for reduced motion
   or when "stop animations" is on in the accessibility menu. */
(() => {
  'use strict';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = () => RM || document.documentElement.classList.contains('nk-still');
  const T0 = performance.now();
  const SCENE = `<svg viewBox="0 0 360 210" xmlns="http://www.w3.org/2000/svg">
  <g class="b-cloud c1"><ellipse cx="60" cy="34" rx="26" ry="11" fill="#fff" opacity=".9"/><ellipse cx="78" cy="28" rx="16" ry="12" fill="#fff" opacity=".9"/></g>
  <g class="b-cloud c2"><ellipse cx="250" cy="22" rx="22" ry="9" fill="#fff" opacity=".85"/><ellipse cx="236" cy="18" rx="13" ry="10" fill="#fff" opacity=".85"/></g>
  <circle cx="318" cy="36" r="16" fill="var(--b-sun)" class="b-sunc"/>
  <path d="M0 176h360" stroke="var(--b-road)" stroke-width="22"/>
  <path d="M0 176h360" stroke="#fff" stroke-width="3" stroke-dasharray="16 14" class="b-lane" opacity=".9"/>
  <g transform="translate(176 0)">
    <rect x="-2" y="88" width="5" height="76" rx="2" fill="var(--b-ink)" opacity=".55"/>
    <rect x="-20" y="72" width="42" height="28" rx="8" fill="var(--b-mint)" stroke="var(--b-mint-d)" stroke-width="2"/>
    <text x="1" y="91" text-anchor="middle" font-size="14">🚏</text>
    <g class="b-eta"><rect x="-44" y="30" width="90" height="30" rx="15" fill="var(--b-paper)" stroke="var(--b-sky-d)" stroke-width="2"/>
      <text class="e1" x="1" y="51" text-anchor="middle" font-size="14" font-weight="800" fill="var(--b-ink)" data-en="⏱ 3 min">⏱ 3 דק׳</text>
      <text class="e2" x="1" y="51" text-anchor="middle" font-size="14" font-weight="800" fill="var(--b-ink)" data-en="⏱ 2 min">⏱ 2 דק׳</text>
      <text class="e3" x="1" y="51" text-anchor="middle" font-size="14" font-weight="800" fill="var(--b-ink)" data-en="⏱ 1 min">⏱ 1 דק׳</text>
      <text class="e4" x="1" y="51" text-anchor="middle" font-size="14" font-weight="800" fill="var(--b-mint-d)" data-en="🎉 Here!">🎉 מגיע!</text></g>
  </g>
  <g class="b-bus">
    <rect x="0" y="112" width="124" height="54" rx="14" fill="var(--b-sky)" stroke="var(--b-sky-d)" stroke-width="2.5"/>
    <rect x="0" y="142" width="124" height="8" fill="var(--b-sun)"/>
    <rect x="10" y="120" width="22" height="18" rx="5" fill="#fff" opacity=".9"/><rect x="38" y="120" width="22" height="18" rx="5" fill="#fff" opacity=".9"/><rect x="66" y="120" width="22" height="18" rx="5" fill="#fff" opacity=".9"/>
    <rect x="94" y="120" width="22" height="34" rx="5" fill="#fff" opacity=".75"/>
    <rect x="6" y="104" width="34" height="14" rx="5" fill="var(--b-ink)"/><text x="23" y="115" text-anchor="middle" font-size="11" font-weight="800" fill="var(--b-sun)">18</text>
    <g class="b-wheel" style="transform-origin:28px 166px"><circle cx="28" cy="166" r="10" fill="var(--b-ink)"/><circle cx="28" cy="166" r="4" fill="#fff"/><rect x="27" y="157" width="2" height="6" fill="#fff"/></g>
    <g class="b-wheel" style="transform-origin:98px 166px"><circle cx="98" cy="166" r="10" fill="var(--b-ink)"/><circle cx="98" cy="166" r="4" fill="#fff"/><rect x="97" y="157" width="2" height="6" fill="#fff"/></g>
    <g class="b-puff"><circle cx="134" cy="160" r="5" fill="var(--b-road)"/><circle cx="144" cy="154" r="4" fill="var(--b-road)"/></g>
  </g>
</svg>`;

  /* the scene is redrawn with the screen, so its animations continue from where they were */
  function scene() {
    const hello = document.querySelector('.hello');
    if (!hello || hello.querySelector('.t-scene')) return;
    const s = document.createElement('div');
    s.className = 't-scene';
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = SCENE;
    if (document.documentElement.lang === 'en') s.querySelectorAll('[data-en]').forEach(x => { x.textContent = x.dataset.en; });
    hello.appendChild(s);
    hello.classList.add('t-hello');
    if (s.getAnimations) requestAnimationFrame(() => s.getAnimations({ subtree: true }).forEach(a => { try { a.currentTime = performance.now() - T0; } catch (e) { } }));
  }

  /* numbers count up when a screen opens */
  function countUp(root) {
    root.querySelectorAll('.stat .n, .ring b, .big-n').forEach(el => {
      const txt = el.textContent, m = txt.match(/\d[\d,]*(\.\d+)?/);
      if (!m) return;
      const target = parseFloat(m[0].replace(/,/g, '')), dec = m[1] ? m[1].length - 1 : 0;
      if (!isFinite(target) || target === 0) return;
      const t0 = performance.now(), dur = 850;
      const step = now => {
        if (!el.isConnected) return;
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = target * e;
        el.textContent = k < 1 ? txt.replace(m[0], dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US')) : txt;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  let lastView = null, timer = null;
  function onRender() {
    const main = document.getElementById('main');
    if (!main) return;
    scene();
    if (typeof extra === 'function') extra(main);
    const view = location.hash.slice(1) || 'home';
    if (view === lastView) return;
    lastView = view;
    if (still()) return;
    main.classList.add('t-enter');
    clearTimeout(timer);
    timer = setTimeout(() => main.classList.remove('t-enter'), 1400);
    countUp(main);
  }
  function start() {
    const main = document.getElementById('main');
    if (!main) return;
    if (!document.querySelector('.t-bgfx')) { const f = document.createElement('div'); f.className = 't-bgfx'; f.setAttribute('aria-hidden', 'true'); f.innerHTML = '<i></i><i></i><i></i>'; document.body.prepend(f); }
    let queued = false;
    new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; onRender(); }); } })
      .observe(main, { childList: true, subtree: true });
    onRender();
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
