// Xuetu: a quiet exploration layer on top of Cold Smoke's simulation.
const Journey = self.Journey = (() => {
  const routes = [
    { id: 'light', name: '云海漫游', en: 'ABOVE THE CLOUDS', tag: '舒缓 · 第一次出发', text: '从开阔雪坡出发，沿着山脊，去看看云的另一边。', types: ['bowl','bowl','ridge','powder','bowl'], difficulty: 'a', stops: ['初见雪原','云海观景段','山脊远眺'] },
    { id: 'forest', name: '穿林听雪', en: 'INTO THE WOODS', tag: '进阶 · 连续转弯', text: '穿过松林与柔软粉雪，把每一次转弯连成自己的线。', types: ['bowl','glade','corridor','powder','glade'], difficulty: 'b', stops: ['松林入口','林间粉雪段','静谧林道'] },
    { id: 'ridge', name: '追风山脊', en: 'FOLLOW THE WIND', tag: '挑战 · 起伏与跳跃', text: '越过起伏，跃向开阔天空，寻找属于你的飞行瞬间。', types: ['bowl','rollers','kickers','ridge','kickers'], difficulty: 'b', stops: ['迎风坡面','起伏观景段','高处的风'] }
  ];
  const J = { routes, selected: 0, run: null, archive: [], busy: false };
  const $ = id => document.getElementById(id);
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); return true; } catch { return false; } };
  try { const a = JSON.parse(read('xuetu-journal') || '[]'); if (Array.isArray(a)) J.archive = a.filter(x => x && routes.some(r => r.id === x.route) && Number.isFinite(x.distance)).slice(0, 12); } catch {}
  const duration = s => `${Math.floor(s / 60)}分${Math.floor(s % 60)}秒`;
  function mount() {
    document.title = '雪途 · XUETU';
    document.documentElement.lang = 'zh-CN';
    const title = $('title');
    title.querySelector('.mark').innerHTML = '<div class="xt-eyebrow">A LITTLE FURTHER, A LITTLE FREER</div><div class="cn">雪途</div><div class="en">X U E T U</div><p class="tag">去山里，找回自己的节奏。</p>';
    const panel = document.createElement('div'); panel.id = 'xt-routes';
    panel.innerHTML = '<div class="xt-section-label"><span>选择今天的雪途</span><span>01 — 03</span></div><div class="xt-route-grid">' + routes.map((r,i) => `<button type="button" class="xt-route ${i === 0 ? 'selected' : ''}" data-route="${i}" aria-pressed="${i === 0}"><span class="xt-route-no">0${i+1} / ${r.en}</span><strong>${r.name}</strong><span class="xt-route-tag">${r.tag}</span><span class="xt-route-desc">${r.text}</span></button>`).join('') + '</div><div class="xt-route-foot"><span>无需抵达终点，沿途就是答案。</span><button id="xt-journal" type="button">旅行手记 <span id="xt-count"></span> ↗</button></div>';
    title.insertBefore(panel, title.querySelector('footer'));
    panel.querySelectorAll('[data-route]').forEach(b => b.onclick = () => { J.selected = +b.dataset.route; panel.querySelectorAll('[data-route]').forEach((n,i) => { n.classList.toggle('selected', i === J.selected); n.setAttribute('aria-pressed', i === J.selected); }); });
    $('xt-journal').onclick = showArchive;
    $('go').textContent = '出发，去滑雪';
    const fine = title.querySelector('.fine'); fine.textContent = '自由探索 · 三条主题路线 · 沿途观景 · 个人旅行手记';
    const credit = document.createElement('a'); credit.className = 'xt-credit'; credit.href = 'https://github.com/huiskylabs/cold-smoke'; credit.target = '_blank'; credit.rel = 'noopener'; credit.textContent = '基于 Cold Smoke 开源改编 · Huisky / MIT'; title.appendChild(credit);
    const hud = document.createElement('section'); hud.id = 'xt-hud'; hud.hidden = true;
    hud.innerHTML = '<div class="xt-hud-head"><span id="xt-route-name"></span><button id="xt-finish" type="button">收好这段雪途 ↗</button></div><div class="xt-progress"><i id="xt-progress-bar"></i></div><div id="xt-next"></div><div id="xt-found" role="status" aria-live="polite"></div><div id="xt-coach"><span id="xt-coach-text"></span><button id="xt-skip" type="button" aria-label="跳过操作引导">跳过</button></div>';
    $('app').appendChild(hud);
    $('xt-finish').onclick = () => showSummary();
    $('xt-skip').onclick = () => { J.run.coach = 3; write('xuetu-learned','1'); };
    const menuButton = document.createElement('button'); menuButton.type = 'button'; menuButton.id = 'xt-menu-finish'; menuButton.textContent = '本次雪途 · 旅行手记';
    menuButton.onclick = e => { e.stopPropagation(); if (J.run) showSummary(); else showArchive(); };
    $('menu').querySelector('nav').appendChild(menuButton);
    const modal = document.createElement('dialog'); modal.id = 'xt-modal'; modal.innerHTML = '<div id="xt-modal-body"></div>'; $('app').appendChild(modal);
    // Keep gameplay keyboard handlers from receiving dialog actions.
    modal.addEventListener('keydown', e => e.stopPropagation());
    modal.addEventListener('cancel', e => { e.preventDefault(); closeModal(); });
    const go = UI.go;
    UI.go = async function () {
      if (UI.state !== 'title' || J.busy || modal.open) return;
      J.busy = true; $('go').textContent = '正在准备雪途…'; $('go').disabled = true;
      try {
        const r = routes[J.selected]; Course.journeyTypes = r.types.slice(); Course.forceType = null;
        Variants.set('tdiff', r.difficulty);
        App.newMountain(Course.seed);
        while (App.swapping && App.ready) await new Promise(resolve => setTimeout(resolve, 40));
        if (!App.ready) return;
        await go.call(UI);
        if (UI.state === 'run') begin();
      } finally { J.busy = false; $('go').disabled = false; $('go').textContent = '出发，去滑雪'; }
    };
    const toTop = UI.toTop;
    UI.toTop = function () { if (J.run) { showSummary(true); return true; } return toTop.call(UI); };
    J.originalTop = toTop;
    const frame = UI.frame; UI.frame = function (dt) { frame.call(UI, dt); update(dt); };
    updateCount();
  }
  function updateCount() { $('xt-count').textContent = String(J.archive.length).padStart(2,'0'); }
  function begin() {
    J.run = { route: routes[J.selected].id, started: Date.now(), time: 0, distance: 0, drop: 0, top: 0, found: [], track: [], nextSample: 0, coach: read('xuetu-learned') ? 3 : 0, turns: new Set(), charged: false, saved: false, seed: Course.seed };
    $('xt-route-name').textContent = `0${J.selected+1} / ${routes[J.selected].name}`;
  }
  function update(dt) {
    const r = J.run, running = !!r && UI.state === 'run';
    $('xt-hud').hidden = !running || UI.open || Photo.on;
    if (!running || UI.open || Photo.on || App.paused || App.swapping || !(dt > 0)) return;
    r.time += dt; r.distance = Math.max(r.distance, Game.dist - 14, 0); r.drop = Math.max(r.drop, Game.drop); r.top = Math.max(r.top, Game.s.speed * 3.6);
    if (r.time >= r.nextSample) { r.nextSample = r.time + 1; if (r.track.length < 6000) r.track.push([Game.s.p[0], -Game.s.p[2]]); }
    const route = routes.find(x => x.id === r.route), thresholds = [220,650,1200];
    thresholds.forEach((d,i) => { if (r.distance >= d && !r.found.includes(i)) { r.found.push(i); r.noticeUntil = r.time + 7; $('xt-found').textContent = `沿途发现 0${i+1} / ${route.stops[i]} · 已记入手记`; } });
    $('xt-found').hidden = !(r.noticeUntil > r.time);
    const next = thresholds.findIndex(d => r.distance < d);
    $('xt-next').textContent = Game.controlIdle >= .45 && !Game.s.air ? '已停稳 · 按方向键继续滑行，松开自动停下' : next < 0 ? '观景里程点已全部走过，继续随心滑行' : `${route.stops[next]} · 前方 ${Math.max(0,Math.ceil(thresholds[next]-r.distance))} m`;
    $('xt-progress-bar').style.width = `${Math.min(100,r.distance/12)}%`;
    if (r.coach === 0) { if (Input.u < -.15) r.turns.add('left'); if (Input.u > .15) r.turns.add('right'); if (r.turns.size === 2) r.coach = 1; }
    else if (r.coach === 1 && (Input.fa || Input.keys.ArrowUp || Input.keys.KeyW)) r.coach = 2;
    else if (r.coach === 2) { if (Input.jump || Input.btn.jump) r.charged = true; if (r.charged && Game.s.air) { r.coach = 3; write('xuetu-learned','1'); } }
    const tips = UI.hh ? ['01 / 左右拖动转弯，试着向两侧各转一次','02 / 转弯时向上推，感受搓雪减速','03 / 按住「跳」蓄力，松开起跳'] : ['01 / 按 ← → 或 A D，向两侧各转一次','02 / 转弯时按 ↑ / W，感受搓雪减速','03 / 按住空格蓄力，松开起跳'];
    $('xt-coach').hidden = r.coach >= 3; $('xt-coach-text').textContent = tips[r.coach] || '';
  }
  let resumeAfter = false, returnAfter = false;
  function openModal() { resumeAfter = UI.state === 'run' && !UI.open; if (resumeAfter) UI.pause(); $('xt-modal').showModal(); }
  function closeModal() { $('xt-modal').close(); if (resumeAfter) UI.resume(); resumeAfter = false; }
  function summaryMarkup(r) {
    const route = routes.find(x => x.id === r.route);
    return `<span class="xt-eyebrow">XUETU / TRAVEL JOURNAL</span><h2>把这一程，留给自己。</h2><p class="xt-modal-sub">${route.name} · ${new Date(r.started).toLocaleDateString('zh-CN')} · 山号 ${r.seed}</p><canvas id="xt-card" width="1100" height="650" aria-label="本次滑行路线与数据纪念卡"></canvas><div class="xt-stats"><span><b>${Math.round(r.distance)}</b>滑行距离 / m</span><span><b>${Math.round(r.drop)}</b>累计落差 / m</span><span><b>${duration(r.time)}</b>在山里的时间</span></div><p class="xt-discoveries">沿途观景 · ${r.found.length ? r.found.map(i => route.stops[i]).join(' / ') : '刚刚出发，风景还在前方'}</p><div class="xt-modal-actions"><button id="xt-save" type="button">保存纪念卡</button><button id="xt-continue" type="button">继续滑行</button><button id="xt-top" type="button">返回山顶</button></div><p id="xt-save-status" role="status"></p>`;
  }
  function saveRun() {
    const r = J.run; if (!r) return;
    const data = { ...r, turns: undefined, found: r.found.slice(), track: r.track.filter((_,i) => i % Math.max(1,Math.ceil(r.track.length/450)) === 0) };
    const i = J.archive.findIndex(x => x.started === r.started); if (i >= 0) J.archive.splice(i,1); J.archive.unshift(data); J.archive = J.archive.slice(0,12);
    const saved = write('xuetu-journal',JSON.stringify(J.archive)); r.saved = true; updateCount(); return saved;
  }
  function showSummary(back = false) {
    if (!J.run || $('xt-modal').open) return; returnAfter = back;
    const saved = saveRun(); $('xt-modal-body').innerHTML = summaryMarkup(J.run); openModal(); drawCard($('xt-card'),J.run);
    $('xt-save-status').textContent = saved ? '已自动记入这台设备的旅行手记' : '设备存储不可用，可下载纪念卡留存';
    $('xt-save').onclick = () => downloadCard(); $('xt-continue').onclick = closeModal;
    $('xt-top').onclick = () => { $('xt-modal').close(); resumeAfter = false; J.run = null; J.originalTop.call(UI); };
    if (returnAfter) $('xt-top').focus();
  }
  function showArchive() {
    if ($('xt-modal').open) return;
    $('xt-modal-body').innerHTML = '<span class="xt-eyebrow">YOUR DAYS IN THE MOUNTAINS</span><h2>旅行手记</h2><p class="xt-modal-sub">保存在这台设备上的最近 12 次雪途</p><div id="xt-entries"></div><div class="xt-modal-actions"><button id="xt-close" type="button">回到雪山</button></div>';
    const entries = $('xt-entries');
    if (!J.archive.length) entries.textContent = '手记还是空白的。选一条路线，让第一段雪途从今天开始。';
    J.archive.forEach(r => { const b = document.createElement('button'); b.type='button'; b.className='xt-entry'; const route=routes.find(x=>x.id===r.route); b.textContent = `${route.name}　/　${Math.round(r.distance)} m　/　${new Date(r.started).toLocaleDateString('zh-CN')}`; b.onclick=()=>{ $('xt-modal-body').innerHTML=summaryMarkup(r); drawCard($('xt-card'),r); $('xt-save').onclick=downloadCard; $('xt-continue').textContent='返回手记'; $('xt-continue').onclick=()=>{ closeModal(); showArchive(); }; $('xt-top').remove(); }; entries.appendChild(b); });
    $('xt-close').onclick=closeModal; openModal();
  }
  function drawCard(canvas,r) {
    const c=canvas.getContext('2d'), w=canvas.width,h=canvas.height, route=routes.find(x=>x.id===r.route);
    c.fillStyle='#102c32'; c.fillRect(0,0,w,h); c.strokeStyle='#315158'; c.lineWidth=1;
    for(let y=100;y<h;y+=28){ c.beginPath(); for(let x=0;x<w;x+=5){ const yy=y+Math.sin(x/140+y*.013)*18+Math.sin(x/67)*5; x?c.lineTo(x,yy):c.moveTo(x,yy); } c.stroke(); }
    c.fillStyle='#b8c9be'; c.font='17px sans-serif'; c.fillText('雪途  /  XUETU TRAVEL JOURNAL',54,54); c.fillStyle='#f2f1df'; c.font='38px serif'; c.fillText(route.name,54,112);
    const track=r.track || []; if(track.length>1){ const xs=track.map(p=>p[0]), ss=track.map(p=>p[1]), minX=Math.min(...xs),maxX=Math.max(...xs),minS=Math.min(...ss),maxS=Math.max(...ss); c.strokeStyle='#e9c790'; c.lineWidth=4;c.lineJoin='round';c.beginPath();track.forEach((p,i)=>{const x=280+(p[0]-minX)/Math.max(100,maxX-minX)*540,y=155+(p[1]-minS)/Math.max(1,maxS-minS)*320;i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke(); }
    c.fillStyle='#f2f1df'; c.font='24px sans-serif'; c.fillText(`${Math.round(r.distance)} m     /     落差 ${Math.round(r.drop)} m     /     ${duration(r.time)}`,54,548);c.fillStyle='#b8c9be';c.font='16px sans-serif';c.fillText(`${new Date(r.started).toLocaleDateString('zh-CN')}  ·  山号 ${r.seed}  ·  路线轨迹示意`,54,588);c.fillText('基于 Cold Smoke · Huisky / MIT',54,620);
  }
  function downloadCard(){ const a=document.createElement('a'); a.download='雪途-滑行纪念卡.png';a.href=$('xt-card').toDataURL('image/png');a.click(); }
  const init = UI.init; UI.init = function () { init.call(UI); mount(); };
  J.update=update; J.begin=begin; J.drawCard=drawCard;
  return J;
})();
