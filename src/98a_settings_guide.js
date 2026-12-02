// A small, contextual introduction to the existing settings, before the first run.
(() => {
  const $ = id => document.getElementById(id);
  const seen = key => { try { return localStorage.getItem(key) === '1'; } catch { return false; } };
  const remember = key => { try { localStorage.setItem(key, '1'); } catch {} };
  let guide, settings, tip, departure, replay, tipTimer;
  function dismiss() {
    guide.hidden = true;
    $('app').classList.remove('xt-settings-intro');
    settings.setAttribute('aria-expanded', 'false');
    remember('xuetu-settings-intro');
  }
  function showGuide() {
    if (UI.state !== 'title' || UI.open || $('xt-modal').open) return;
    guide.hidden = false;
    $('app').classList.add('xt-settings-intro');
    settings.setAttribute('aria-expanded', 'true');
  }
  function openSettings() {
    dismiss();
    if (!UI.open) UI.menu('opt');
    departure.hidden = UI.state !== 'title';
    if (UI.state === 'title') departure.focus({ preventScroll: true });
  }
  function hideTip() { clearTimeout(tipTimer); tip.hidden = true; }
  const init = UI.init;
  UI.init = function () {
    init.call(UI);
    settings = document.createElement('button'); settings.id = 'xt-settings'; settings.type = 'button';
    settings.innerHTML = '<span class="xt-settings-symbol" aria-hidden="true"></span><span>设置</span>';
    settings.querySelector('.xt-settings-symbol').appendChild($('more').querySelector('[data-sec="opt"] svg').cloneNode(true));
    settings.setAttribute('aria-controls', 'menu'); settings.setAttribute('aria-expanded', 'false');
    settings.onclick = e => { e.stopPropagation(); openSettings(); };
    settings.addEventListener('keydown', e => { if (e.code === 'Enter' || e.code === 'Space') e.stopPropagation(); });
    $('go').after(settings);
    // Route selection is not a click on the background that starts the game.
    $('xt-routes').addEventListener('click', e => e.stopPropagation());
    guide = document.createElement('aside'); guide.id = 'xt-settings-guide'; guide.hidden = true;
    guide.setAttribute('aria-label', '出发前设置引导');
    guide.innerHTML = '<span class="xt-guide-step">出发前 / 01</span><h2>调到舒服，再出发。</h2><div class="xt-guide-features"><span><i class="xt-guide-camera" aria-hidden="true"></i>视角</span><span><i class="xt-guide-gear" aria-hidden="true"></i>滑具</span><span><i class="xt-guide-sound" aria-hidden="true"></i>声音</span></div><div class="xt-guide-actions"><button id="xt-guide-open" type="button">去看看</button><button id="xt-guide-skip" type="button">直接出发 ↗</button></div>';
    guide.querySelector('.xt-guide-camera').appendChild($('vw').querySelector('svg').cloneNode(true));
    guide.querySelector('.xt-guide-sound').appendChild($('snd').querySelector('svg').cloneNode(true));
    const skis = document.querySelector('#sw-view [data-view="tips"] svg');
    if (skis) guide.querySelector('.xt-guide-gear').appendChild(skis.cloneNode(true));
    else guide.querySelector('.xt-guide-gear').textContent = 'Ⅱ';
    $('title').appendChild(guide);
    guide.addEventListener('click', e => e.stopPropagation());
    $('xt-guide-open').onclick = openSettings;
    $('xt-guide-skip').onclick = () => { dismiss(); UI.go(); };
    guide.addEventListener('keydown', e => { if (e.code === 'Enter' || e.code === 'Space') e.stopPropagation(); if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); dismiss(); settings.focus(); } });
    const opt = $('mpane').querySelector('section[data-sec="opt"]');
    const hint = document.createElement('div'); hint.className = 'xt-view-hint';
    hint.innerHTML = '滑行中也能切换 <kbd>V</kbd>';
    $('sw-view').after(hint);
    departure = document.createElement('button'); departure.type = 'button'; departure.id = 'xt-ready-go'; departure.textContent = '准备好了，出发 ↗';
    departure.onclick = e => { e.stopPropagation(); UI.menu(false); UI.go(); }; opt.appendChild(departure);
    replay = document.createElement('button'); replay.type = 'button'; replay.id = 'xt-guide-replay'; replay.textContent = '重新查看设置引导';
    replay.onclick = e => { e.stopPropagation(); UI.menu(false); if (UI.state === 'title') showGuide(); else revealMenuTip(); };
    $('mpane').querySelector('section[data-sec="keys"]').appendChild(replay);
    tip = document.createElement('aside'); tip.id = 'xt-menu-tip'; tip.hidden = true; tip.setAttribute('role', 'status');
    tip.innerHTML = '<span>设置在这里</span><kbd>Esc</kbd><button type="button" aria-label="关闭设置提示">×</button>';
    tip.querySelector('button').onclick = e => { e.stopPropagation(); hideTip(); }; $('app').appendChild(tip);
    const menu = UI.menu;
    UI.menu = function (on) { if (!guide.hidden) dismiss(); hideTip(); const result = menu.call(UI, on); departure.hidden = UI.state !== 'title'; return result; };
    const go = UI.go;
    UI.go = async function () {
      if (!guide.hidden) dismiss();
      await go.call(UI);
      departure.hidden = UI.state !== 'title';
      if (UI.state === 'run' && !seen('xuetu-menu-location')) { remember('xuetu-menu-location'); revealMenuTip(); }
    };
    // The hint is placed beside the actual menu button, also on resized windows.
    addEventListener('resize', () => { if (!tip.hidden) positionTip(); });
  };
  function positionTip() {
    const r = $('mn').getBoundingClientRect();
    tip.style.top = Math.max(12, r.bottom + 13) + 'px';
    tip.style.right = Math.max(16, innerWidth - r.right) + 'px';
  }
  function revealMenuTip() { hideTip(); positionTip(); tip.hidden = false; tipTimer = setTimeout(hideTip, 6500); }
  const ready = UI.ready;
  UI.ready = function () { ready.call(UI); if (!seen('xuetu-settings-intro')) showGuide(); };
})();
