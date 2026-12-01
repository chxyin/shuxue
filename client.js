(function(){
  var DATA = window.DATA || { topics: [], tests: [] };
  var $ = function(s){ return document.querySelector(s); };
  var esc = function(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); };

  var FILES = [];
  DATA.topics.forEach(function(t){ t.items.forEach(function(i){ FILES.push(i); }); });
  DATA.tests.forEach(function(a){ a.items.forEach(function(i){ FILES.push(i); }); });
  var KEYOF = { paper: 'p', eco: 'eco', sol: 'sol', word: 'w' };
  var LABEL = { paper: '题目缺失', eco: 'eco 缺失', sol: '答案缺失', word: 'Word 缺失' };
  var seen = {};
  FILES.forEach(function(i){
    var miss = i.miss || [];
    Object.keys(KEYOF).forEach(function(kind){
      var f = i[KEYOF[kind]];
      if (f && miss.indexOf(kind) < 0) seen[f] = 1;
    });
  });
  var distinct = Object.keys(seen).length;

  function stats(){
    var box = document.getElementById('stats');
    var qTotal = DATA.topics.reduce(function(a, t){
      return a + t.items.reduce(function(b, i){ return b + (i.q || 0); }, 0);
    }, 0);
    var items = [
      [distinct, 'files'],
      [DATA.topics.reduce(function(a,t){ return a + t.items.length; }, 0), 'exercise sets'],
      [qTotal, 'questions'],
      [DATA.tests.reduce(function(a,t){ return a + t.items.length; }, 0), 'tests'],
      [DATA.topics.length + '/' + DATA.tests.length, 'topics / areas']
    ];
    box.innerHTML = items.map(function(x){
      return '<div class="stat"><div class="n">' + x[0] + '</div><div class="l">' + x[1] + '</div></div>';
    }).join('');
  }

  function link(href, cls, text, title){
    if (!href) return '';
    return '<a class="' + cls + '" href="' + esc(encodeURI(href)) + '" target="_blank" rel="noopener"' +
           (title ? ' title="' + esc(title) + '"' : '') + '>' + esc(text) + '</a>';
  }

  function linksHtml(i, kind){
    var miss = i.miss || [];
    var has = function(r){ return miss.indexOf(r) < 0; };
    var out = has('paper') ? link(i.p, 'q', '题目', i.p) : '';
    if (kind === 'ex') {
      if (has('eco')) out += link(i.eco, 'eco', 'eco', i.eco);
      if (has('sol')) out += link(i.sol, 'sol', '答案', i.sol);
    } else {
      if (has('sol')) out += link(i.sol, 'sol', '答案', i.sol);
      if (has('word')) out += link(i.w, 'word', 'Word', i.w);
    }
    if (miss.length) {
      out += '<span class="miss">' + miss.map(function(m){ return LABEL[m] || m; }).join(' · ') + '</span>';
    }
    return out;
  }

  function rowHtml(i, kind){
    var label = i.l ? '<span class="num">' + esc(i.l) + '</span>' : '<span class="num">·</span>';
    var hl = i.hl ? ' <span class="hlb">HL</span>' : '';
    var yr = (kind === 'ts' && i.y) ? ' <span class="yr">' + i.y + '</span>' : '';
    var desc = (kind === 'ts' && i.d && i.d !== i.t) ? '<div class="dsc">' + esc(i.d) + '</div>' : '';
    return '<div class="row" data-k="' + esc([i.l, i.t, i.d || '', i.era || '', i.y || ''].join(' ').toLowerCase()) + '">' +
             label + '<span class="ttl">' + esc(i.t) + hl + yr + '</span>' +
             '<span class="links">' + linksHtml(i, kind) + '</span>' + desc +
           '</div>';
  }

  function renderTopics(){
    var html = DATA.topics.map(function(t, ti){
      var rows = t.items.map(function(i){ return rowHtml(i, 'ex'); }).join('');
      var card = cardHtml(ti, t);
      return '<div class="tblock"><details class="grp" data-g="t' + ti + '" open><summary><span class="chev">▶</span>' +
             '<span>Topic ' + t.n + ' · ' + esc(t.name) + '</span>' +
             '<span class="tag">' + t.items.length + ' 套</span>' +
             '<span class="cnt">' + t.items.length + ' × 3 files</span></summary>' +
             '<div class="rows">' + rows + '</div></details>' + card + '</div>';
    }).join('');
    document.getElementById('topics').innerHTML = html || '<p class="empty">no data</p>';
  }

  function renderTests(){
    var html = DATA.tests.map(function(a, ai){
      var old = a.items.filter(function(i){ return i.era === 'old'; });
      var neu = a.items.filter(function(i){ return i.era !== 'old'; });
      var body = '';
      if (neu.length) body += '<div class="era">2019 起 · Math AA HL</div>' + neu.map(function(i){ return rowHtml(i, 'ts'); }).join('');
      if (old.length) body += '<div class="era">2019 前 · 旧 Math HL</div>' + old.map(function(i){ return rowHtml(i, 'ts'); }).join('');
      return '<details class="grp" data-g="s' + ai + '"><summary><span class="chev">▶</span>' +
             '<span>' + esc(a.name) + '</span>' +
             '<span class="tag alt">' + a.items.length + ' 份</span>' +
             '<span class="cnt">new ' + neu.length + ' · old ' + old.length + '</span></summary>' +
             '<div class="rows">' + body + '</div></details>';
    }).join('');
    document.getElementById('tests').innerHTML = html || '<p class="empty">no data</p>';
  }

  var groups = function(){ return [].slice.call(document.querySelectorAll('details.grp')); };

  /* ---------- remembered state: which groups are open, and scroll position ---------- */
  var LS_OPEN = 'maa.archive.v1.open', LS_SCROLL = 'maa.archive.v1.scroll';
  function readJSON(k, fallback){ try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch(e){ return fallback; } }
  function writeJSON(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function saveOpen(){
    var o = {};
    groups().forEach(function(g){ var k = g.getAttribute('data-g'); if (k) o[k] = !!g.open; });
    writeJSON(LS_OPEN, o);
  }
  function restoreOpen(){
    var saved = readJSON(LS_OPEN, null);
    if (!saved) return;
    groups().forEach(function(g){
      var k = g.getAttribute('data-g');
      if (k && Object.prototype.hasOwnProperty.call(saved, k)) g.open = !!saved[k];
    });
  }
  function bindPersist(){
    // save when the user actually clicks a header (programmatic opens from the
    // search filter must not overwrite their choices)
    [].slice.call(document.querySelectorAll('details.grp > summary')).forEach(function(s){
      s.addEventListener('click', function(){ setTimeout(saveOpen, 0); });
    });
  }
  function restoreScroll(){
    var st = readJSON(LS_SCROLL, null);
    if (!st || !st.y || st.y < 60) return;
    requestAnimationFrame(function(){ window.scrollTo(0, st.y); });
  }
  function bindScroll(){
    var t = null;
    window.addEventListener('scroll', function(){
      clearTimeout(t);
      t = setTimeout(function(){ writeJSON(LS_SCROLL, { y: Math.round(window.scrollY) }); }, 300);
    });
  }

  /* ---------- per-pdf question tracker: one card beside each topic segment ---------- */
  var LS_QSET = 'maa.archive.v1.qset';
  var qset = null;
  var SETS = [], BYTOPIC = [], QCARD = {};

  function clamp(n, lo, hi){ return Math.max(lo, Math.min(hi, n)); }
  function loadQ(){ if (!qset) qset = readJSON(LS_QSET, {}) || {}; return qset; }
  function saveQ(){ writeJSON(LS_QSET, loadQ()); }
  function qOf(s){ return clamp(Number(loadQ()[s.f]) || 0, 0, s.total); }
  function setQ(s, v){ loadQ()[s.f] = clamp(Math.round(v), 0, s.total); saveQ(); paintQ(); }

  function topicDone(ti){
    var n = 0;
    BYTOPIC[ti].forEach(function(k){ n += qOf(SETS[k]); });
    return n;
  }

  /* the slider and the +/- both fill the topic's pdfs in order */
  function setQTopic(ti, target){
    var p = loadQ(), left = clamp(Math.round(target), 0, QCARD[ti].total);
    BYTOPIC[ti].forEach(function(k){
      var take = Math.min(SETS[k].total, left);
      p[SETS[k].f] = take;
      left -= take;
    });
    saveQ();
    paintQ();
  }

  function clearTopic(ti){
    var p = loadQ();
    BYTOPIC[ti].forEach(function(k){ delete p[SETS[k].f]; });
    saveQ();
    paintQ();
  }

  function paintQ(){
    Object.keys(QCARD).forEach(function(k){
      var c = QCARD[k], done = topicDone(Number(k));
      c.doneEl.textContent = done;
      c.barEl.style.width = (c.total ? (100 * done / c.total) : 0) + '%';
      if (String(c.slEl.value) !== String(done)) c.slEl.value = done;
      c.el.classList.toggle('done', c.total > 0 && done >= c.total);
    });
    SETS.forEach(function(s, i){
      var v = qOf(s);
      var rows = document.querySelectorAll('.tk-row[data-i="' + i + '"]');
      for (var j = 0; j < rows.length; j++) {
        rows[j].querySelector('.tk-v').textContent = v + '/' + s.total;
        rows[j].classList.toggle('full', s.total > 0 && v >= s.total);
      }
    });
  }

  function cardHtml(ti, t){
    var items = t.items.filter(function(it){ return it.p && it.q; });
    if (!items.length) return '';
    var tot = items.reduce(function(a, it){ return a + it.q; }, 0);
    return '<aside class="qcard" data-qc="' + ti + '" aria-label="Topic ' + t.n + ' 小题进度">' +
             '<div class="tk-head"><b>小题</b><small>per pdf · questions</small></div>' +
             '<div class="tk-body">' +
               '<div class="tk-num"><b class="qd">0</b><span>/ ' + tot + '</span></div>' +
               '<div class="tk-bar"><i></i></div>' +
               '<input class="tk-slider" type="range" min="0" max="' + tot + '" step="1" value="0" aria-label="Topic ' + t.n + ' 小题进度">' +
               '<div class="tk-btns">' +
                 '<button class="pbtn" type="button" data-pd="-1" aria-label="减少">−</button>' +
                 '<button class="pbtn" type="button" data-pd="1" aria-label="增加">+</button>' +
                 '<button class="tk-reset" type="button">清空</button>' +
               '</div>' +
               '<div class="tk-list"></div>' +
             '</div>' +
           '</aside>';
  }

  function buildSetTracker(){
    SETS = [];
    BYTOPIC = DATA.topics.map(function(){ return []; });
    QCARD = {};

    DATA.topics.forEach(function(t, ti){
      t.items.forEach(function(it, ri){
        if (!it.p || !it.q) return;
        SETS.push({ f: it.p, label: it.l, name: it.t, total: it.q, ti: ti, ri: ri });
        BYTOPIC[ti].push(SETS.length - 1);
      });
    });

    [].slice.call(document.querySelectorAll('.qcard')).forEach(function(card){
      var ti = Number(card.getAttribute('data-qc'));
      var list = card.querySelector('.tk-list');
      list.innerHTML = BYTOPIC[ti].map(function(gi){
        var s = SETS[gi];
        return '<div class="tk-row" data-i="' + gi + '" data-k="' + esc((s.label + ' ' + s.name).toLowerCase()) + '">' +
                 '<span class="tk-name" title="' + esc(s.label + '  ' + s.name) + '">' + esc(s.label) + ' ' + esc(s.name) + '</span>' +
                 '<span class="tk-v">0/' + s.total + '</span>' +
                 '<button class="mini" type="button" data-d="-1" aria-label="减少">−</button>' +
                 '<button class="mini" type="button" data-d="1" aria-label="增加">+</button>' +
               '</div>';
      }).join('');
      QCARD[ti] = {
        el: card,
        total: BYTOPIC[ti].reduce(function(a, gi){ return a + SETS[gi].total; }, 0),
        doneEl: card.querySelector('.qd'),
        barEl: card.querySelector('.tk-bar > i'),
        slEl: card.querySelector('.tk-slider')
      };
      bindCard(ti, card);
    });
    paintQ();
  }

  function bindCard(ti, card){
    [].slice.call(card.querySelectorAll('.tk-row')).forEach(function(row){
      var s = SETS[Number(row.getAttribute('data-i'))];
      [].slice.call(row.querySelectorAll('.mini')).forEach(function(b){
        b.addEventListener('click', function(){ setQ(s, qOf(s) + Number(b.getAttribute('data-d'))); });
      });
      row.querySelector('.tk-name').addEventListener('click', function(){
        var grp = document.querySelector('details.grp[data-g="t' + ti + '"]');
        if (!grp) return;
        grp.open = true;
        saveOpen();
        var target = grp.querySelectorAll('.rows > .row')[s.ri];
        if (!target || target.style.display === 'none') return;
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.classList.add('flash');
        setTimeout(function(){ target.classList.remove('flash'); }, 1400);
      });
    });
    card.querySelector('.tk-slider').addEventListener('input', function(e){
      setQTopic(ti, Number(e.target.value));
    });
    [].slice.call(card.querySelectorAll('.pbtn')).forEach(function(b){
      b.addEventListener('click', function(){ setQTopic(ti, topicDone(ti) + Number(b.getAttribute('data-pd'))); });
    });
    bindCardReset(ti, card.querySelector('.tk-reset'));
  }

  function bindCardReset(ti, btn){
    if (!btn) return;
    var timer = null;
    function disarm(){ btn.textContent = '清空'; btn.classList.remove('armed'); }
    btn.addEventListener('click', function(){
      if (!btn.classList.contains('armed')) {
        btn.classList.add('armed');
        btn.textContent = '确认清空?';
        clearTimeout(timer);
        timer = setTimeout(disarm, 2600);
        return;
      }
      clearTimeout(timer);
      disarm();
      clearTopic(ti);
    });
  }

  var preFilterOpen = null;
  function filter(){
    var q = (document.getElementById('q').value || '').trim().toLowerCase();
    var shown = 0;
    // remember what was open before the first search, so clearing it puts things back
    if (q && !preFilterOpen) {
      preFilterOpen = {};
      groups().forEach(function(g){ var k = g.getAttribute('data-g'); if (k) preFilterOpen[k] = !!g.open; });
    }
    groups().forEach(function(g){
      var rows = [].slice.call(g.querySelectorAll('.row'));
      var hit = 0;
      rows.forEach(function(r){
        var ok = !q || r.getAttribute('data-k').indexOf(q) >= 0;
        r.style.display = ok ? '' : 'none';
        if (ok) hit++;
      });
      g.style.display = hit ? '' : 'none';
      if (q) { g.open = hit > 0; }
      var tl = g.parentElement.classList.contains('tblock') ? g.parentElement : null;
      var card = tl ? tl.querySelector('.qcard') : null;
      if (card) {
        var hitq = 0;
        [].slice.call(card.querySelectorAll('.tk-row')).forEach(function(r){
          var ok = !q || r.getAttribute('data-k').indexOf(q) >= 0;
          r.style.display = ok ? '' : 'none';
          if (ok) hitq++;
        });
        card.style.display = hitq ? '' : 'none';
      }
      shown += hit;
    });
    if (!q && preFilterOpen) {
      groups().forEach(function(g){
        var k = g.getAttribute('data-g');
        if (k && preFilterOpen[k] !== undefined) g.open = preFilterOpen[k];
      });
      preFilterOpen = null;
    }
    document.getElementById('count').textContent = q ? (shown + ' 条结果') : '';
  }

  function init(){
    stats();
    renderTopics();
    renderTests();
    buildSetTracker();
    bindPersist();
    restoreOpen();
    bindScroll();
    restoreScroll();
    document.getElementById('q').addEventListener('input', filter);
    document.getElementById('openAll').addEventListener('click', function(){
      groups().forEach(function(g){ if (g.style.display !== 'none') g.open = true; });
      setTimeout(saveOpen, 0);
    });
    document.getElementById('closeAll').addEventListener('click', function(){
      groups().forEach(function(g){ g.open = false; });
      setTimeout(saveOpen, 0);
    });
    document.addEventListener('keydown', function(e){
      if (e.key === '/' && document.activeElement.id !== 'q') { e.preventDefault(); document.getElementById('q').focus(); }
      if (e.key === 'Escape') { document.getElementById('q').value = ''; filter(); }
    });
    document.getElementById('count').textContent = '';
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
