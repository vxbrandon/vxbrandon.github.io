if (document.currentScript.dataset.paper === "fastforest") {
(() => {
  const root = document.getElementById('forest-lab');
  if (!root) return;

  // A tiny fixed node lets the reader replay the same example.
  const labels = 'AAAAAABBBBBB';
  const orders = {
    unique: [2, 7, 4, 9, 6, 10, 1, 12, 3, 8, 5, 11],
    repeat: [2, 7, 2, 9, 6, 7, 1, 12, 6, 8, 9, 1]
  };
  const cuts = [1, 6, 11];
  const byId = id => root.querySelector('#' + id);
  const control = byId('forest-step');
  const mode = byId('forest-mode');

  function gini(numA, size) {
    const fraction = numA / size;
    return 2 * fraction * (1 - fraction);
  }
  function gain(leftA, rightA, k) {
    return gini(leftA + rightA, 12) -
      (k * gini(leftA, k) + (12 - k) * gini(rightA, 12 - k)) / 12;
  }
  function range(seen, k) {
    let seenLeft = 0, seenRight = 0, leftA = 0, rightA = 0;
    for (const id of seen) {
      if (id <= k) {
        seenLeft++;
        if (labels[id - 1] === 'A') leftA++;
      } else {
        seenRight++;
        if (labels[id - 1] === 'A') rightA++;
      }
    }
    // Each possible number of A labels among the unread children is feasible.
    let lo = Infinity, hi = -Infinity;
    for (let l = leftA; l <= leftA + k - seenLeft; l++) {
      for (let r = rightA; r <= rightA + 12 - k - seenRight; r++) {
        const score = gain(l, r, k);
        lo = Math.min(lo, score);
        hi = Math.max(hi, score);
      }
    }
    return [Math.max(0, lo), hi];
  }
  function render() {
    const trace = orders[mode.value].slice(0, Number(control.value));
    const seen = new Set(trace);
    const ranges = cuts.map(k => range(seen, k));
    const floor = Math.max(...ranges.map(bounds => bounds[0]));
    const active = ranges.map(bounds => bounds[1] + 1e-10 >= floor);
    byId('forest-n').textContent = trace.length;
    byId('forest-trace').textContent = trace.join(' → ') || 'No rows drawn yet';
    byId('forest-read').textContent = seen.size + ' distinct / ' + trace.length + ' drawn';
    byId('forest-rows').replaceChildren();
    Array.from(labels, (label, i) => {
      const id = i + 1;
      const count = trace.filter(x => x === id).length;
      const cell = document.createElement('span');
      cell.className = 'ff-card' + (count ? ' ff-' + label : '');
      const caption = document.createElement('small');
      caption.textContent = '#' + id;
      const value = document.createElement('strong');
      value.textContent = count ? label : '?';
      cell.setAttribute('aria-label', 'Row ' + id + (count ? ', class ' + label + ', sampled ' + count + ' times' : ', unread'));
      cell.append(caption, value);
      byId('forest-rows').append(cell);
    });
    byId('forest-bounds').replaceChildren();
    cuts.forEach((cut, i) => {
      const [lo, hi] = ranges[i];
      const row = document.createElement('div');
      row.className = 'ff-bound';
      const name = document.createElement('span');
      name.textContent = 'x < ' + (cut + 0.5);
      const bar = document.createElement('div');
      bar.className = 'ff-rail';
      const segment = document.createElement('span');
      segment.style.left = 200 * lo + '%';
      segment.style.width = 200 * (hi - lo) + '%';
      if (!active[i]) segment.className = 'ff-out';
      bar.append(segment);
      const number = document.createElement('span');
      number.textContent = lo.toFixed(3) + '–' + hi.toFixed(3) + (active[i] ? '' : ' · out');
      row.append(name, bar, number);
      byId('forest-bounds').append(row);
    });
    let message = 'Several splits could still win. Read another pair of rows.';
    if (active.filter(Boolean).length === 1) {
      message = 'Only x < ' + (cuts[active.indexOf(true)] + 0.5) + ' can win.';
      message += seen.size < 12 ? ' Stop here; ' + (12 - seen.size) + ' labels remain unread.' :
        ' All 12 labels are now visible. The winning split has gain 0.500.';
    } else if (trace.length === 12) {
      message = 'Twelve draws still leave unread labels. An exact pass over the remaining candidates would settle the split.';
    }
    byId('forest-outcome').textContent = message;
  }
  control.addEventListener('input', render);
  mode.addEventListener('change', render);
  render();
})();

}

if (document.currentScript.dataset.paper === "banditmips") {
(() => {
  const root = document.getElementById('bm-eliminate');
  if (!root) return;
  const el = id => document.getElementById('bm-' + id);
  function node(tag, className, content) {
    const result = document.createElement(tag);
    if (className) result.className = className;
    if (content !== undefined) result.textContent = content;
    return result;
  }
  function barRow(label, lo, hi, summary, stopped = false) {
    const row = node('div', 'bm-row' + (stopped ? ' bm-stopped' : ''));
    const track = node('span', 'bm-track');
    const bar = node('span', 'bm-bar');
    bar.style.left = (lo * 100) + '%';
    bar.style.width = ((hi - lo) * 100) + '%';
    track.append(bar);
    row.append(node('strong', '', label), track, node('span', '', summary));
    return row;
  }

  const patterns = [[0.8, 1], [0.3, 0.5], [0, 0.2]];
  const dimension = 256;
  const order = Array.from({length: dimension}, (_, j) => j);
  let seed = 3378;
  for (let end = dimension - 1; end > 0; end--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const pick = Math.floor((seed / 4294967296) * (end + 1));
    [order[end], order[pick]] = [order[pick], order[end]];
  }
  const checkpoints = [4, 24, 40, 64];
  function eliminationFrame(round) {
    const rows = patterns.map(() => ({lo: 0, hi: 1, sum: 0, count: 0, alive: true}));
    for (const t of checkpoints.slice(0, round)) {
      if (rows.filter(row => row.alive).length === 1) break;
      rows.forEach((row, i) => {
        if (!row.alive) return;
        for (let j = row.count; j < t; j++) row.sum += patterns[i][order[j] % 2];
        row.count = t;
        const mean = row.sum / t;
        const radius = t === dimension ? 0 : Math.sqrt(Math.log(2 * rows.length * checkpoints.length / 0.05) / (2 * t));
        row.lo = Math.max(0, mean - radius);
        row.hi = Math.min(1, mean + radius);
      });
      const best = Math.max(...rows.filter(row => row.alive).map(row => row.lo));
      rows.forEach(row => { if (row.hi < best) row.alive = false; });
    }
    return rows;
  }
  function showRound() {
    const round = Number(el('round').value);
    const rows = eliminationFrame(round);
    el('round-val').textContent = round;
    const preview = [0, 1, 2, 3, 4, 23, 24, 40];
    const table = el('dictionary');
    const heads = node('tr', '');
    heads.append(node('th', '', 'Vector'));
    preview.forEach(k => heads.append(node('th', '', 'j' + (order[k] + 1))));
    const header = node('thead', '');
    header.append(heads);
    const body = node('tbody', '');
    const query = node('tr', '');
    query.append(node('th', '', 'Query'));
    preview.forEach(() => query.append(node('td', 'bm-query', '1')));
    body.append(query);
    rows.forEach((r, i) => {
      const row = node('tr', '');
      row.append(node('th', '', 'ABC'[i]));
      preview.forEach(k => {
        const read = k < r.count;
        const cell = node('td', read ? 'bm-read' : 'bm-unread', patterns[i][order[k] % 2].toFixed(1));
        cell.title = read ? 'Sampled' : 'Unread by the algorithm';
        row.append(cell);
      });
      body.append(row);
    });
    table.replaceChildren(header, body);
    el('bounds').replaceChildren(...rows.map((r, i) => barRow('ABC'[i], r.lo, r.hi,
      'mean ' + (r.sum / r.count).toFixed(2) + ' · [' + r.lo.toFixed(2) + ', ' + r.hi.toFixed(2) + ']' + (r.alive ? '' : ' · out'), !r.alive)));
    const remaining = rows.map((r, i) => r.alive ? 'ABC'[i] : '').filter(Boolean);
    const reads = rows.reduce((s, r) => s + r.count, 0);
    el('reads').textContent = reads + ' coordinate products read, versus 768 for a full scan. ' +
      (remaining.length === 1 ? remaining[0] + ' wins. Sampling has stopped.' : 'Still in contention: ' + remaining.join(', ') + '.');
  }
  const buckets = [[[4, 0], [3.8, 0.6]], [[0, 2.5], [0.7, 2.2]], [[0.9, 0], [0.6, 0.4]]];
  function showBuckets() {
    const component = el('angle').value === '0' ? 0 : 1;
    let best = -Infinity;
    let winner;
    let evaluated = 0;
    const cards = buckets.map((bucket, index) => {
      const bound = Math.max(...bucket.map(v => Math.hypot(...v)));
      const skipped = bound < best;
      const card = node('div', 'bm-bucket' + (skipped ? ' bm-skip' : ''));
      card.append(node('strong', '', 'Bucket ' + (index + 1)), node('span', '', bucket.map(v => '(' + v.join(', ') + ')').join(' · ')), node('span', '', 'Score ceiling ' + bound.toFixed(1)));
      if (skipped) {
        card.append(node('span', '', 'Skip: below ' + best.toFixed(1)));
      } else {
        bucket.forEach(v => {
          evaluated++;
          if (v[component] > best) { best = v[component]; winner = v; }
        });
        card.append(node('span', '', 'Search · best so far ' + best.toFixed(1)));
      }
      return card;
    });
    el('bucket-cards').replaceChildren(...cards);
    el('bucket-report').textContent = 'Winner (' + winner.join(', ') + '), score ' + best.toFixed(1) + '. Evaluated ' + evaluated + ' of 6 vectors.';
  }
  function showWeights() {
    const q = [8, 1, 1, 1];
    const v = el('candidate').value === 'flat' ? [1, 1, 1, 1] : [0, 0, 0, 1];
    const beta = Number(el('weights').value);
    const raw = q.map(x => Math.pow(Math.abs(x), 2 * beta));
    const total = raw.reduce((s, x) => s + x, 0);
    const p = raw.map(x => x / total);
    const products = q.map((x, j) => x * v[j]);
    const score = products.reduce((s, x) => s + x, 0);
    const variance = p.reduce((s, w, j) => s + w * Math.pow(products[j] / w - score, 2), 0);
    el('probs').replaceChildren(...p.map((w, j) => barRow('j' + (j+1), 0, w, (100 * w).toFixed(1) + '% of draws')));
    el('var').textContent = 'Expected estimate = exact dot product = ' + score + '. Single-draw variance = ' + variance.toFixed(2) + '.';
  }
  el('round').addEventListener('input', showRound);
  el('angle').addEventListener('change', showBuckets);
  el('weights').addEventListener('change', showWeights);
  el('candidate').addEventListener('change', showWeights);
  showRound();
  showBuckets();
  showWeights();
})();

}

if (document.currentScript.dataset.paper === "cats") {
(() => {
  const diagram = document.querySelector('#cats-path');
  if (!diagram) return;

  const find = selector => diagram.querySelector(selector);
  const tabs = find('.cat-tabs');
  const controls = find('.cat-controls');
  const token = find('.cat-token');
  const threshold = find('.cat-thresh');
  const readout = find('.cat-result');
  const channels = find('.cat-channels');
  const matrices = find('.cat-matrices');
  // Integer hundredths avoid floating-point ambiguity at the cutoff.
  const examples = { A: [42, -4, 2, -18], B: [1, 35, -17, 5] };
  let view = 'decoder';

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function matrix(title, rows, cols, keep, caption) {
    const wrapper = element('div', '', 'cat-matrix');
    const grid = element('div', '', 'cat-grid');
    grid.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
    grid.setAttribute('aria-hidden', 'true');
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        grid.append(element('i', '', keep(row, col) ? 'cat-keep' : 'cat-skip'));
      }
    }
    wrapper.append(element('strong', title), grid, element('small', caption));
    return wrapper;
  }

  function render() {
    const gates = examples[token.value];
    const cutoff = Number(threshold.value);
    const mask = gates.map(value => Math.abs(value) >= cutoff);
    const active = mask.flatMap((keep, index) => keep ? [index + 1] : []);
    const names = active.length ? active.join(', ') : 'none';
    const tau = (cutoff / 100).toFixed(2);
    find('.cat-tau').textContent = tau;
    threshold.setAttribute('aria-valuetext', tau);
    channels.replaceChildren();
    for (const [i, value] of gates.entries()) {
      const card = element('span', '', mask[i] ? 'cat-keep' : 'cat-skip');
      card.append(element('small', 'Ch. ' + (i + 1)), element('b', (value / 100).toFixed(2)), element('small', mask[i] ? 'Keep' : 'Zero'));
      channels.append(card);
    }
    matrices.replaceChildren(
      matrix('Gate · 3 × 4', 3, 4, () => true, 'All 12 weights'),
      matrix('Up · 3 × 4', 3, 4, (_, col) => mask[col], 'Columns: ' + names),
      matrix('Down · 4 × 3', 4, 3, row => mask[row], 'Rows: ' + names)
    );
    readout.textContent = view === 'weights'
      ? (12 + 6 * active.length) + ' of 36 weights read: 12 gate + ' + 3 * active.length + ' up + ' + 3 * active.length + ' down.'
      : 'Token ' + token.value + ' keeps ' + active.length + ' of 4 channels.';
  }

  function select(next, focus) {
    view = next;
    for (const panel of diagram.querySelectorAll('[data-panel]')) panel.hidden = panel.dataset.panel !== view;
    for (const button of tabs.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button.dataset.view === view));
    controls.hidden = readout.hidden = view === 'decoder';
    render();
    if (focus) tabs.querySelector('[data-view="' + view + '"]').focus();
  }

  tabs.hidden = false;
  for (const button of diagram.querySelectorAll('[data-view], [data-go]')) {
    button.addEventListener('click', () => select(button.dataset.view || button.dataset.go, Boolean(button.dataset.go)));
  }
  token.addEventListener('change', render);
  threshold.addEventListener('input', render);
  select('decoder', false);
})();

}
