/* Interactive elements: scope matching, step ordering, intervention matching.
   Each widget only starts if its container exists on the current page. */

/* ---------- 1. Match each data source to its emission scope (ESG Dashboard) ---------- */
(function () {
  var root = document.getElementById('w-scope');
  if (!root) return;

  var ITEMS = [
    { n: 'Refrigerants', a: 1 },
    { n: 'Diesel', a: 1 },
    { n: 'Electricity', a: 2 }
  ];
  var DEFAULT_MSG = 'Match each data source to its emission scope. Drag a scope into a box (or tap a scope, then tap a box).';

  var cols = root.querySelector('.cols');
  var qEl = root.querySelector('.q');
  var tags = root.querySelectorAll('.tag');
  var val = [null, null, null];
  var sel = null;

  function setMsg(text, cls) {
    qEl.textContent = text || DEFAULT_MSG;
    qEl.className = 'q' + (text && cls ? ' ' + cls : '');
  }

  function clearSel() {
    tags.forEach(function (t) { t.classList.remove('sel'); t.setAttribute('aria-pressed', 'false'); });
  }

  function render() {
    cols.innerHTML = '';
    ITEMS.forEach(function (it, i) {
      var c = document.createElement('div');
      c.className = 'col';
      var v = val[i];
      c.innerHTML = '<div class="item">' + it.n + '</div>' +
        '<div class="slot' + (v ? ' s' + v : '') + '" data-i="' + i + '" tabindex="0" role="button" aria-label="' +
        it.n + ' answer: ' + (v ? 'Scope ' + v : 'empty') + '">' + (v ? 'Scope ' + v : 'Drop here') + '</div>';
      cols.appendChild(c);
    });
    cols.querySelectorAll('.slot').forEach(function (s) {
      var i = +s.dataset.i;
      function act() {
        if (sel) { val[i] = sel; sel = null; clearSel(); setMsg(''); render(); }
        else if (val[i]) { val[i] = null; setMsg(''); render(); }
      }
      s.onclick = act;
      s.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } };
    });
  }

  function slotAt(ev) {
    var el = document.elementFromPoint(ev.clientX, ev.clientY);
    return el && el.closest ? el.closest('#w-scope .slot') : null;
  }

  function pick(t) {
    var s = +t.dataset.s;
    clearSel();
    if (sel === s) { sel = null; }
    else { sel = s; t.classList.add('sel'); t.setAttribute('aria-pressed', 'true'); }
  }

  tags.forEach(function (t) {
    t.setAttribute('aria-pressed', 'false');
    t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(t); } };
    t.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      var sx = e.clientX, sy = e.clientY, g = null, moved = false;
      t.setPointerCapture(e.pointerId);

      function mv(ev) {
        if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
        moved = true;
        if (!g) { g = t.cloneNode(true); g.classList.add('ghost'); document.body.appendChild(g); }
        g.style.left = (ev.clientX - g.offsetWidth / 2) + 'px';
        g.style.top = (ev.clientY - g.offsetHeight / 2) + 'px';
        root.querySelectorAll('.slot').forEach(function (s) { s.classList.remove('hot'); });
        var el = slotAt(ev);
        if (el) el.classList.add('hot');
      }
      function up(ev) {
        t.removeEventListener('pointermove', mv);
        t.removeEventListener('pointerup', up);
        t.removeEventListener('pointercancel', up);
        if (g) g.remove();
        root.querySelectorAll('.slot').forEach(function (s) { s.classList.remove('hot'); });
        if (moved) {
          var el = slotAt(ev);
          if (el) { val[+el.dataset.i] = +t.dataset.s; sel = null; clearSel(); setMsg(''); render(); }
        } else {
          pick(t);
        }
      }
      t.addEventListener('pointermove', mv);
      t.addEventListener('pointerup', up);
      t.addEventListener('pointercancel', up);
    });
  });

  document.getElementById('scope-check').onclick = function () {
    if (val.some(function (v) { return !v; })) { setMsg('Fill all three boxes first.', 'warn'); return; }
    var right = 0;
    root.querySelectorAll('.slot').forEach(function (s, i) {
      var ok = val[i] === ITEMS[i].a;
      if (ok) right++;
      s.classList.remove('ok', 'bad');
      s.classList.add(ok ? 'ok' : 'bad');
    });
    if (right === 3) setMsg('All correct! Fuel and refrigerants are direct (Scope 1); purchased electricity is indirect (Scope 2).', 'good');
    else setMsg(right + ' of 3 correct. Try again!', 'warn');
  };
  document.getElementById('scope-reset').onclick = function () {
    val = [null, null, null]; sel = null; clearSel(); setMsg(''); render();
  };

  setMsg('');
  render();
})();

/* ---------- 2. Put the ECO-Checkup steps in order (Academic Case Study) ---------- */
(function () {
  var root = document.getElementById('w-order');
  if (!root) return;

  var STEPS = [
    { id: 0, t: 'An ER will audit a location eg. pharmacy for its green habits',
      svg: '<svg class="icon" viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="12" y="10" width="40" height="48" rx="5"/><path d="M24 6h16v8H24z"/><path d="M20 28l4 4 7-8M20 44l4 4 7-8M36 28h10M36 44h10"/></svg>' },
    { id: 1, t: 'Feedback will be given through the checklist',
      svg: '<svg class="icon" viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 12h34a4 4 0 014 4v16a4 4 0 01-4 4H22l-8 8v-8H8a4 4 0 01-4-4V16a4 4 0 014-4z"/><path d="M26 44v2a4 4 0 004 4h14l8 8v-8h2a4 4 0 004-4V30a4 4 0 00-4-4h-6"/><path d="M14 22h22M14 29h14"/></svg>' },
    { id: 2, t: 'Staff will incorporate feedback into daily practices',
      svg: '<svg class="icon" viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 30a20 20 0 0134-12"/><path d="M48 8v11H37"/><path d="M52 34a20 20 0 01-34 12"/><path d="M16 56V45h11"/></svg>' }
  ];

  var list = root.querySelector('.list');
  var msg = root.querySelector('.msg');
  var order = [];

  function shuffle() {
    do { order = STEPS.map(function (s) { return s.id; }).sort(function () { return Math.random() - 0.5; }); }
    while (order.every(function (v, i) { return v === i; }));
    msg.textContent = '';
    render();
  }

  function render() {
    list.innerHTML = '';
    order.forEach(function (id) {
      var s = STEPS[id];
      var c = document.createElement('div');
      c.className = 'card';
      c.dataset.id = id;
      c.setAttribute('role', 'listitem');
      c.innerHTML = '<div class="grip" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
        s.svg + '<div class="txt">' + s.t + '</div>' +
        '<div class="mv"><button type="button" aria-label="Move up" data-d="-1">&#9650;</button>' +
        '<button type="button" aria-label="Move down" data-d="1">&#9660;</button></div>';
      list.appendChild(c);
    });
    list.querySelectorAll('.mv button').forEach(function (b) {
      b.onclick = function () {
        var card = b.closest('.card');
        var i = Array.prototype.indexOf.call(list.children, card);
        var d = +b.dataset.d, j = i + d;
        if (j < 0 || j >= order.length) return;
        var tmp = order[i]; order[i] = order[j]; order[j] = tmp;
        msg.textContent = '';
        render();
        list.children[j].querySelector('button[data-d="' + d + '"]').focus();
      };
    });
    list.querySelectorAll('.grip').forEach(function (g) { g.addEventListener('pointerdown', startDrag); });
  }

  function startDrag(e) {
    e.preventDefault();
    var grip = e.currentTarget;
    var card = grip.closest('.card');
    card.classList.add('dragging');
    grip.setPointerCapture(e.pointerId);
    var grab = e.clientY - card.getBoundingClientRect().top; /* pointer offset inside the card */

    function move(ev) {
      var others = Array.prototype.filter.call(list.children, function (x) { return x !== card; });
      var target = null;
      for (var k = 0; k < others.length; k++) {
        var r = others[k].getBoundingClientRect();
        if (ev.clientY < r.top + r.height / 2) { target = others[k]; break; }
      }
      card.style.transform = 'none';
      if (target !== card.nextElementSibling) list.insertBefore(card, target);
      var natural = card.getBoundingClientRect().top;
      card.style.transform = 'translateY(' + (ev.clientY - grab - natural) + 'px)';
    }
    function up() {
      grip.removeEventListener('pointermove', move);
      grip.removeEventListener('pointerup', up);
      grip.removeEventListener('pointercancel', up);
      card.classList.remove('dragging');
      card.style.transform = '';
      order = Array.prototype.map.call(list.children, function (c) { return +c.dataset.id; });
      msg.textContent = '';
      render();
    }
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', up);
    grip.addEventListener('pointercancel', up);
  }

  document.getElementById('order-check').onclick = function () {
    var cards = Array.prototype.slice.call(list.children);
    var right = 0;
    cards.forEach(function (c, i) {
      var ok = +c.dataset.id === i;
      if (ok) right++;
      c.classList.remove('ok', 'bad');
      c.classList.add(ok ? 'ok' : 'bad');
      var old = c.querySelector('.num'); if (old) old.remove();
      var n = document.createElement('div');
      n.className = 'num'; n.textContent = i + 1;
      c.insertBefore(n, c.querySelector('.mv'));
    });
    msg.textContent = right === 3 ? 'Correct! Well done.' : right + ' of 3 in the right place. Try again.';
  };
  document.getElementById('order-shuffle').onclick = shuffle;
  shuffle();
})();

/* ---------- 3. Match each barrier to the best intervention (Academic Case Study) ---------- */
(function () {
  var root = document.getElementById('w-match');
  if (!root) return;

  var SOL = [
    'Clear labels and posters on every bin',
    'Bins placed beside desks with reminder stickers',
    'Recognition and rewards for green teams',
    'A feedback channel for staff ideas'
  ];
  var Q = [
    ['Staff are unsure what can be recycled', 0],
    ['Staff forget to separate their waste', 1],
    ['Staff feel their efforts go unnoticed', 2],
    ['Staff have no way to suggest improvements', 3]
  ];
  var order = [2, 0, 3, 1]; /* fixed, shuffled option order */

  var qs = root.querySelector('.qs');
  var chk = document.getElementById('match-check');
  var res = root.querySelector('.res');

  Q.forEach(function (row, i) {
    var d = document.createElement('div');
    d.className = 'q';
    d.innerHTML = '<label for="match-s' + i + '">' + row[0] + '</label>' +
      '<select id="match-s' + i + '"><option value="">Choose an intervention</option>' +
      order.map(function (o) { return '<option value="' + o + '">' + SOL[o] + '</option>'; }).join('') +
      '</select><div class="fb"></div>';
    qs.appendChild(d);
  });

  var sels = Array.prototype.slice.call(qs.querySelectorAll('select'));
  var boxes = Array.prototype.slice.call(qs.children);

  function update() {
    chk.disabled = sels.some(function (s) { return !s.value; });
    boxes.forEach(function (b) { b.className = 'q'; b.querySelector('.fb').textContent = ''; });
    res.textContent = '';
  }
  sels.forEach(function (s) { s.onchange = update; });

  chk.onclick = function () {
    var n = 0;
    sels.forEach(function (s, i) {
      var ok = +s.value === Q[i][1];
      if (ok) n++;
      boxes[i].className = 'q ' + (ok ? 'ok' : 'bad');
      boxes[i].querySelector('.fb').textContent = ok ? 'Great match!' : 'Not quite. Try another intervention.';
    });
    res.textContent = n === 4 ? 'All 4 matched. You’re an ECO-Checkup pro!' : n + ' of 4 matched. Adjust the red ones and check again.';
  };
  document.getElementById('match-reset').onclick = function () {
    sels.forEach(function (s) { s.value = ''; });
    update();
  };
  update();
})();
