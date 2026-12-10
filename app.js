(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const state = { data: null, meta: {}, glyph: '', shown: 60, rows: [], cards: 112, focus: null };
  const cols = 16, cell = 64, sheetPx = cols * cell;

  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const cardSize = () => (window.matchMedia('(max-width: 700px)').matches ? 96 : 112);

  function spriteStyle(row, size) {
    const scale = size / cell;
    const col = row[1] % cols;
    const line = Math.floor(row[1] / cols);
    return [
      'background-image:url(sprites/han-' + String(row[0]).padStart(3, '0') + '.png)',
      'background-size:' + (sheetPx * scale) + 'px ' + (sheetPx * scale) + 'px',
      'background-position:' + (-col * cell * scale) + 'px ' + (-line * cell * scale) + 'px'
    ].join(';');
  }

  function setStats(stats) {
    document.querySelectorAll('[data-stat]').forEach((el) => {
      const key = el.getAttribute('data-stat');
      if (stats[key] !== undefined) el.textContent = Number(stats[key]).toLocaleString('en-US');
    });
  }

  function updateUrl(q) {
    const url = q ? '?q=' + encodeURIComponent(q) : location.pathname;
    history.pushState({ q: q || '' }, '', url);
  }

  function home() {
    state.glyph = '';
    $('result').hidden = true;
    $('home').hidden = false;
    $('q').value = '';
    $('q2').value = '';
    document.title = '秦汉简牍字形检索 · 汉简卷';
  }

  function showCandidateList(q, hits) {
    $('result').hidden = false;
    $('bigGlyph').textContent = q;
    $('metaLine').textContent = '拼音候选 · 请选择一个字';
    $('countLine').textContent = '共 ' + hits.length + ' 个候选';
    $('grid').innerHTML = '';
    $('more').hidden = true;
    $('empty').hidden = true;
    const box = $('candidates');
    box.hidden = false;
    box.innerHTML = hits.map((g) => '<button type="button" data-g="' + esc(g) + '">' + esc(g) + '</button>').join('');
    box.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = btn.getAttribute('data-g');
        updateUrl(g);
        render(g, true);
      });
    });
  }

  function render(g, scroll) {
    const rows = state.data.items[g];
    if (!rows) return false;
    state.glyph = g;
    state.rows = rows;
    state.shown = 60;
    state.cards = cardSize();
    $('home').hidden = true;
    $('result').hidden = false;
    $('candidates').hidden = true;
    $('empty').hidden = true;
    $('bigGlyph').textContent = g;
    const yigeziBase = 'https://ivan666jjj.github.io/yigezi/';
    $('linkYigezi').href = /^[\u4e00-\u9fff]$/.test(g) ? yigeziBase + '#z=' + encodeURIComponent(g) : yigeziBase;
    const m = state.meta[g] || {};
    const bits = [];
    if (m.pinyin) bits.push('拼音 ' + m.pinyin);
    if (m.radical) bits.push('部首 ' + m.radical);
    bits.push('仅汉简 · DeepJiandu');
    $('metaLine').textContent = bits.join(' · ');
    const slips = new Set(rows.map((r) => r[2]));
    $('countLine').textContent = '共 ' + rows.length.toLocaleString('en-US') + ' 件 · ' + slips.size.toLocaleString('en-US') + ' 支简';
    drawGrid();
    document.title = '检索「' + g + '」 · 秦汉简牍字形检索';
    if (scroll) $('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
    return true;
  }

  function drawGrid() {
    const g = state.glyph;
    const rows = state.rows;
    const slice = rows.slice(0, state.shown);
    const size = state.cards;
    $('grid').innerHTML = slice.map((row, i) => {
      const slip = String(row[2]).replace(/\.xml$/i, '');
      return '<button class="card" type="button" data-index="' + i + '" aria-label="' + esc(g) + '，简 ' + esc(slip) + '">' +
        '<span class="sprite" style="width:' + size + 'px;height:' + size + 'px;' + spriteStyle(row, size) + '"></span>' +
        '<span class="cap">简 ' + esc(slip) + '</span></button>';
    }).join('');
    $('more').hidden = rows.length <= state.shown;
  }

  function search(q, scroll) {
    if (!state.data) { $('hint').textContent = '字库还在载入，请稍候…'; return; }
    q = String(q || '').trim();
    if (!q) { home(); return; }
    $('q').value = q;
    $('q2').value = q;
    $('candidates').hidden = true;
    if (state.data.items[q]) {
      render(q, scroll);
      return;
    }
    if (/^[a-zA-ZüÜ\s']+$/.test(q)) {
      const needle = norm(q);
      const hits = Object.keys(state.meta).filter((g) => norm(state.meta[g].pinyin || '').includes(needle)).slice(0, 24);
      if (hits.length === 1) { render(hits[0], scroll); return; }
      if (hits.length) { showCandidateList(q, hits); return; }
    }
    const chars = Array.from(q);
    const first = chars.find((ch) => state.data.items[ch]);
    if (first) { render(first, scroll); return; }
    $('result').hidden = false;
    $('home').hidden = true;
    $('bigGlyph').textContent = q;
    $('metaLine').textContent = '未找到这个字';
    $('countLine').textContent = '本页只收汉简来源的 DeepJiandu 字形';
    $('grid').innerHTML = '';
    $('more').hidden = true;
    $('candidates').hidden = true;
    $('empty').hidden = false;
    $('empty').textContent = '可以换一个常见字试试，例如「月」「简」「牍」「卒」「候」。';
    if (scroll) $('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function openViewer(index) {
    const row = state.rows[index];
    if (!row) return;
    const size = Math.min(512, Math.round(window.innerWidth * 0.76));
    const sprite = $('viewerSprite');
    sprite.style.width = size + 'px';
    sprite.style.height = size + 'px';
    sprite.setAttribute('style', 'width:' + size + 'px;height:' + size + 'px;' + spriteStyle(row, size));
    $('viewerCap').textContent = state.glyph + ' · 简 ' + String(row[2]).replace(/\.xml$/i, '');
    state.focus = document.activeElement;
    $('viewer').hidden = false;
    document.body.style.overflow = 'hidden';
    $('viewerClose').focus();
  }

  function closeViewer() {
    $('viewer').hidden = true;
    document.body.style.overflow = '';
    if (state.focus) state.focus.focus();
  }

  async function boot() {
    setStats({ total: 93644, glyphs: 2241, slips: 7398, sheets: 366 });
    $('hint').textContent = '载入汉简字库…';
    try {
      const [dataRes, metaRes] = await Promise.all([
        fetch('data/han.json'),
        fetch('data/meta.json').catch(() => null)
      ]);
      if (!dataRes.ok) throw new Error('data ' + dataRes.status);
      const data = await dataRes.json();
      state.data = data;
      state.meta = metaRes && metaRes.ok ? await metaRes.json() : {};
      setStats(data.stats || {});
      $('hint').textContent = '支持扩展区字与部件字；输入拼音（如 yue）可查候选。';
      const q = new URLSearchParams(location.search).get('q');
      if (q) search(q, false);
    } catch (err) {
      $('hint').textContent = '字库载入失败。请通过 HTTP 访问本页（GitHub Pages 或本地静态服务器），不要直接用 file:// 打开。';
      console.error(err);
    }
  }

  function submitQuery(input) {
    const q = input.value.trim();
    if (!q) { history.pushState({ q: '' }, '', location.pathname); home(); return; }
    updateUrl(q);
    search(q, true);
  }
  $('searchForm').addEventListener('submit', (e) => { e.preventDefault(); submitQuery($('q')); });
  $('searchForm2').addEventListener('submit', (e) => { e.preventDefault(); submitQuery($('q2')); });
  document.querySelectorAll('[data-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = btn.getAttribute('data-q');
      updateUrl(q);
      search(q, true);
    });
  });
  const randomize = () => {
    const keys = Object.keys(state.data.items);
    const g = keys[Math.floor(Math.random() * keys.length)];
    updateUrl(g);
    search(g, true);
  };
  $('random').addEventListener('click', randomize);
  $('randomTop').addEventListener('click', randomize);
  $('more').addEventListener('click', () => {
    state.shown += 120;
    drawGrid();
  });
  $('grid').addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (card) openViewer(Number(card.getAttribute('data-index')));
  });
  $('viewerClose').addEventListener('click', closeViewer);
  $('viewer').addEventListener('click', (e) => { if (e.target === $('viewer')) closeViewer(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('viewer').hidden) closeViewer();
  });
  window.addEventListener('popstate', (e) => {
    const q = (e.state && e.state.q) || new URLSearchParams(location.search).get('q') || '';
    if (q) search(q, false); else home();
  });
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!state.glyph || $('result').hidden) return;
      state.cards = cardSize();
      drawGrid();
    }, 150);
  });

  boot();
})();
