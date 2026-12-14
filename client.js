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
  function setQ(s, v){ loadQ()[s.f] = clamp(Math.round(v), 0, s.total); saveQ(); paintQ(); touchTopic(s.ti); }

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
    touchTopic(ti);
  }

  function clearTopic(ti){
    var p = loadQ();
    BYTOPIC[ti].forEach(function(k){ delete p[SETS[k].f]; });
    saveQ();
    paintQ();
    touchTopic(ti);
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

  /* ---------- cloud sync: the digits mirrored into a private gist of your own GitHub account ---------- */
  var LS_SYNC = 'maa.archive.v1.sync', LS_QT = 'maa.archive.v1.qset.t';
  var GIST_FILE = 'maa-tracker.json';
  var sync = null, syncBusy = false, syncDirty = false, pushTimer = null, syncPoll = null;

  function loadSync(){ if (!sync) sync = readJSON(LS_SYNC, null); return sync; }
  function saveSync(v){ sync = v; writeJSON(LS_SYNC, v); }
  function syncOn(){ var s = loadSync(); return !!(s && s.token); }
  function qtime(){ return readJSON(LS_QT, {}) || {}; }

  function fmtTime(ms){
    if (!ms) return '从未';
    var s = Math.round((Date.now() - ms) / 1000);
    if (s < 5) return '刚刚';
    if (s < 60) return s + ' 秒前';
    if (s < 3600) return Math.round(s / 60) + ' 分钟前';
    return new Date(ms).toLocaleString();
  }
  function syncStatus(text, cls){
    var el = document.getElementById('syncState');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'sync-state' + (cls ? ' ' + cls : '');
  }
  function syncBtnState(cls){
    var b = document.getElementById('syncBtn');
    if (!b) return;
    b.classList.remove('on', 'busy', 'err');
    if (cls) b.classList.add(cls);
  }

  function touchTopic(ti){
    var tm = qtime();
    tm[ti] = Date.now();
    writeJSON(LS_QT, tm);
    schedulePush();
  }
  function schedulePush(){
    if (!syncOn()) return;
    syncDirty = true;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(function(){ syncNow(false); }, 1200);
  }

  function localTopics(){
    var p = loadQ(), tm = qtime(), out = {};
    DATA.topics.forEach(function(t, ti){
      var map = {};
      t.items.forEach(function(it){
        if (!it.p || !it.q) return;
        var v = clamp(Math.round(Number(p[it.p]) || 0), 0, it.q);
        if (v > 0) map[it.p] = v;
      });
      out[ti] = { t: Number(tm[ti]) || 0, q: map };
    });
    return out;
  }
  function buildDoc(){ return { app: 'maa-tracker', schema: 1, updated: Date.now(), topics: localTopics() }; }

  /* per-topic last-write-wins, so two devices that studied different topics keep both */
  function mergeDoc(doc){
    if (!doc || !doc.topics) return false;
    var p = loadQ(), tm = qtime(), changed = false;
    DATA.topics.forEach(function(t, ti){
      var r = doc.topics[String(ti)];
      if (!r) return;
      var rt = Number(r.t) || 0, lt = Number(tm[ti]) || 0;
      var rq = r.q || {}, rn = 0, ln = 0;
      Object.keys(rq).forEach(function(f){ if ((Number(rq[f]) || 0) > 0) rn++; });
      t.items.forEach(function(it){ if (it.p && it.q && (Number(p[it.p]) || 0) > 0) ln++; });
      // newer timestamp wins; on a tie (digits typed before sync existed have no
      // timestamp) the side that actually has numbers wins, so a freshly seeded
      // gist still reaches a second, empty device
      var take = rt > lt || (rt === lt && rn > 0 && ln === 0);
      if (!take) return;
      t.items.forEach(function(it){ if (it.p && it.q) delete p[it.p]; });
      var q = rq;
      Object.keys(q).forEach(function(f){
        for (var i = 0; i < t.items.length; i++) {
          var it = t.items[i];
          if (it.p === f && it.q) { p[f] = clamp(Math.round(Number(q[f]) || 0), 0, it.q); return; }
        }
      });
      tm[ti] = rt;
      changed = true;
    });
    if (changed) { writeJSON(LS_QT, tm); saveQ(); paintQ(); }
    return changed;
  }

  function syncApi(path, opts){
    var s = loadSync() || {};
    var o = opts || {};
    var headers = { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + (o.token || s.token || '') };
    if (o.body) headers['Content-Type'] = 'application/json';
    return fetch('https://api.github.com' + path, {
      method: o.method || 'GET', headers: headers, cache: 'no-store',
      body: o.body ? JSON.stringify(o.body) : undefined
    }).then(function(r){
      return r.text().then(function(txt){
        var j = null;
        try { j = JSON.parse(txt); } catch (e) { j = null; }
        if (!r.ok) {
          var err = new Error((j && j.message) || ('HTTP ' + r.status));
          err.status = r.status;
          throw err;
        }
        return j;
      });
    });
  }

  function ensureGist(){
    var s = loadSync();
    if (!s || !s.token) return Promise.reject(new Error('未连接'));
    if (s.gist) return Promise.resolve(s.gist);
    return syncApi('/gists?per_page=100').then(function(list){
      var found = null;
      (list || []).forEach(function(g){
        if (found) return;
        if (g && g.files && g.files[GIST_FILE]) found = g.id;
      });
      if (found) { s.gist = found; saveSync(s); return found; }
      var files = {};
      files[GIST_FILE] = { content: JSON.stringify(buildDoc()) };
      return syncApi('/gists', { method: 'POST', body: { description: 'Math AA tracker — 小题进度', public: false, files: files } })
        .then(function(g){ if (g && g.id) { s.gist = g.id; saveSync(s); } return s.gist; });
    });
  }

  function readRemote(){
    return ensureGist().then(function(id){ return syncApi('/gists/' + id); }).then(function(g){
      var f = g && g.files && g.files[GIST_FILE];
      if (!f || !f.content) return null;
      try { return JSON.parse(f.content); } catch (e) { return null; }
    });
  }

  function syncNow(manual){
    if (!syncOn() || syncBusy) return Promise.resolve(false);
    if (manual) syncStatus('同步中…');
    syncBusy = true;
    syncBtnState('busy');
    var pushed = false;
    return readRemote().then(function(doc){
      var changed = doc ? mergeDoc(doc) : false;
      if (!doc || syncDirty) {
        return ensureGist().then(function(id){
          var files = {};
          files[GIST_FILE] = { content: JSON.stringify(buildDoc()) };
          return syncApi('/gists/' + id, { method: 'PATCH', body: { files: files } });
        }).then(function(){ syncDirty = false; pushed = true; return changed; });
      }
      return changed;
    }).then(function(changed){
      var s = loadSync() || {};
      s.last = Date.now();
      saveSync(s);
      syncStatus((changed ? '已从其它设备同步' : (pushed ? '已保存到云端' : '已是最新')) + ' · ' + fmtTime(s.last), 'ok');
      syncBtnState('on');
      return changed;
    }).catch(function(e){
      syncErr(e);
      return false;
    }).then(function(v){ syncBusy = false; return v; });
  }

  function syncErr(e){
    var msg = (e && e.message) ? e.message : String(e);
    if (e && e.status === 404) {
      // the gist was deleted or its id is stale: forget it and rediscover / recreate
      var st = loadSync();
      if (st && st.gist) {
        st.gist = '';
        saveSync(st);
        syncStatus('gist 不见了，正在自动重新连接…');
        setTimeout(function(){ syncNow(false); }, 700);
        return;
      }
      msg = 'gist 不存在';
    } else if (e && e.status === 401) msg = 'token 无效或已过期';
    else if (e && e.status === 403) msg = 'GitHub 拒绝（限流或权限不足）';
    else if (e && e.name === 'TypeError') msg = '网络不通';
    syncStatus('同步失败：' + msg, 'err');
    syncBtnState('err');
  }

  /* digits typed before sync existed carry no timestamp; stamp them at connect time so
     the gist they seed is "newer" than a second, still-empty device */
  function stampLocalUntimed(){
    var p = loadQ(), tm = qtime(), changed = false;
    DATA.topics.forEach(function(t, ti){
      if (Number(tm[ti]) || 0) return;
      var has = 0;
      t.items.forEach(function(it){ if (it.p && it.q && (Number(p[it.p]) || 0) > 0) has++; });
      if (has) { tm[ti] = Date.now() - (DATA.topics.length - ti) * 50; changed = true; }
    });
    if (changed) writeJSON(LS_QT, tm);
  }

  function connectSync(token){
    token = String(token || '').trim();
    if (!token) { syncStatus('先粘贴 token', 'err'); return Promise.resolve(false); }
    syncStatus('正在验证 token…');
    syncBtnState('busy');
    return syncApi('/user', { token: token }).then(function(u){
      saveSync({ token: token, login: (u && u.login) || '', gist: null, last: 0 });
      stampLocalUntimed();
      syncDirty = true;
      return ensureGist().then(function(){ return syncNow(false); });
    }).then(function(){
      renderSyncPanel();
      var s = loadSync() || {};
      syncStatus('已连接 @' + (s.login || '') + ' · 进度已同步', 'ok');
      syncBtnState('on');
      return true;
    }).catch(function(e){
      if (e && e.status === 401) syncStatus('token 无效 · 记得勾选 gist 权限', 'err');
      else syncErr(e);
      if (e && !e.status) syncBtnState('err');
      return false;
    });
  }

  function exportBackup(){
    var doc = buildDoc();
    doc.exported = new Date().toISOString();
    var blob = new Blob([JSON.stringify(doc, null, 1)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'maa-progress-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 5000);
    syncStatus('已导出备份文件', 'ok');
  }

  function importBackup(file){
    var fr = new FileReader();
    fr.onload = function(){
      var doc = null;
      try { doc = JSON.parse(String(fr.result)); } catch (e) { doc = null; }
      if (!doc || !doc.topics) { syncStatus('这个文件不是进度备份', 'err'); return; }
      var now = Date.now(), n = 0;
      Object.keys(doc.topics).forEach(function(k){
        var r = doc.topics[k];
        if (!r) return;
        r.t = now + (n++);       // an import means "this file wins", but keeps local clock sane
      });
      var changed = mergeDoc(doc);
      syncDirty = true;
      if (syncOn()) syncNow(false);
      syncStatus(changed ? '已导入备份' : '备份和现在的数字一样', 'ok');
    };
    fr.readAsText(file);
  }

  function renderSyncPanel(){
    var body = document.getElementById('syncBody');
    if (!body) return;
    var s = loadSync();
    if (!s || !s.token) {
      body.innerHTML =
        '<p>数字现在只存在这台设备。填一个 GitHub token，进度会自动存进你账号里的<b>私有 gist</b>；其它设备填同一个 token，就看到同一份进度。</p>' +
        '<input id="syncToken" type="password" placeholder="ghp_… / github_pat_…" autocomplete="off" spellcheck="false">' +
        '<div class="sp-actions"><button class="btn primary" id="syncConnect" type="button">连接</button></div>' +
        '<details class="sync-help"><summary>怎么拿 token（只要一次）</summary><ol>' +
          '<li>打开 <a href="https://github.com/settings/tokens/new?scopes=gist&amp;description=Math%20AA%20tracker" target="_blank" rel="noopener">github.com/settings/tokens/new</a>（已预选 gist）</li>' +
          '<li>Expiration 选 <b>No expiration</b></li>' +
          '<li>确认 <b>gist</b> 勾上 → Generate token</li>' +
          '<li>复制 <code>ghp_…</code> 粘到上面，点连接</li>' +
        '</ol><p>token 只存在这台设备的浏览器里，不会进网站代码。</p></details>';
      document.getElementById('syncConnect').addEventListener('click', function(){
        connectSync(document.getElementById('syncToken').value);
      });
      document.getElementById('syncToken').addEventListener('keydown', function(e){
        if (e.key === 'Enter') connectSync(e.target.value);
      });
      return;
    }
    body.innerHTML =
      '<p>已连接 <b>@' + esc(s.login || '?') + '</b> · gist <code>' + esc(String(s.gist || '').slice(0, 8)) + '…</code><br>' +
      '改动会自动保存；其它设备填同一个 token 即可。</p>' +
      '<div class="sp-actions">' +
        '<button class="btn primary" id="syncNowBtn" type="button">立即同步</button>' +
        '<button class="btn" id="syncExport" type="button">导出备份</button>' +
        '<button class="btn" id="syncImport" type="button">导入备份</button>' +
        '<button class="btn danger" id="syncOff" type="button">断开同步</button>' +
      '</div><input type="file" id="syncFile" accept=".json,application/json" hidden>';
    document.getElementById('syncNowBtn').addEventListener('click', function(){ syncNow(true); });
    document.getElementById('syncOff').addEventListener('click', function(){
      if (!confirm('断开后这台设备不再同步（本地数字保留），其它设备不受影响。')) return;
      writeJSON(LS_SYNC, null);
      sync = null;
      syncDirty = false;
      renderSyncPanel();
      syncStatus('已断开 · 数字只保存在这台设备', '');
      syncBtnState('');
    });
    document.getElementById('syncExport').addEventListener('click', exportBackup);
    document.getElementById('syncImport').addEventListener('click', function(){ document.getElementById('syncFile').click(); });
    document.getElementById('syncFile').addEventListener('change', function(e){
      var f = e.target.files && e.target.files[0];
      if (f) importBackup(f);
      e.target.value = '';
    });
  }

  function initSync(){
    renderSyncPanel();
    syncBtnState(syncOn() ? 'on' : '');
    var b = document.getElementById('syncBtn');
    if (b) b.addEventListener('click', function(){ document.getElementById('syncPanel').classList.toggle('open'); });
    var c = document.getElementById('syncClose');
    if (c) c.addEventListener('click', function(){ document.getElementById('syncPanel').classList.remove('open'); });
    if (!syncOn()) return;
    var s = loadSync() || {};
    syncDirty = true;                       // reconcile once after every page load
    syncStatus('云同步已开启' + (s.login ? ' · @' + s.login : ''), 'ok');
    setTimeout(function(){ syncNow(false); }, 600);
    window.addEventListener('focus', function(){
      var st = loadSync() || {};
      if (Date.now() - (st.last || 0) > 20000) syncNow(false);
    });
    document.addEventListener('visibilitychange', function(){ if (!document.hidden) syncNow(false); });
    syncPoll = setInterval(function(){ if (!document.hidden) syncNow(false); }, 60000);
  }

  /* small harness used by the offline test scripts (harmless in production) */
  window.__maa = {
    sync: {
      state: function(){
        var s = loadSync() || {};
        return { on: !!s.token, login: s.login || '', gist: s.gist || '', last: s.last || 0, busy: syncBusy, dirty: syncDirty };
      },
      connect: function(token){ return connectSync(token); },
      now: function(){ return syncNow(true); },
      push: function(){ syncDirty = true; return syncNow(false); },
      counts: function(){ var out = {}, p = loadQ(); Object.keys(p).forEach(function(k){ out[k] = p[k]; }); return out; },
      done: function(){ return Object.keys(QCARD).map(function(k){ return [Number(k), topicDone(Number(k))]; }); },
      sets: function(){ return SETS.map(function(x){ return { f: x.f, total: x.total, ti: x.ti }; }); },
      setCount: function(f, n){ for (var i = 0; i < SETS.length; i++) { if (SETS[i].f === f) { setQ(SETS[i], n); return true; } } return false; },
      clearTopic: function(ti){ clearTopic(ti); },
      forget: function(){ writeJSON(LS_SYNC, null); sync = null; },
      resetLocal: function(){ qset = null; writeJSON(LS_QSET, {}); writeJSON(LS_QT, {}); paintQ(); }
    }
  };

  function init(){
    stats();
    renderTopics();
    renderTests();
    buildSetTracker();
    bindPersist();
    restoreOpen();
    bindScroll();
    restoreScroll();
    initSync();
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
