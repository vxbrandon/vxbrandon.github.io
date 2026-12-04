(function () {
  const el = id => document.getElementById(id);
  const make = (tag, cls, text) => {
    const node = document.createElement(tag);
    node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  function bind(id, draw) {
    const slider = el(id);
    if (!slider) return;
    const render = () => draw(Number(slider.value));
    slider.addEventListener('input', render);
    render();
  }
  bind('threshold', value => {
    const threshold = value / 100;
    el('tau').textContent = threshold.toFixed(2);
    el('gate-rows').replaceChildren();
    let count = 0;
    [[0.42,-0.04,0.02,-0.18],[0.01,0.35,-0.17,0.05]].forEach((gates, i) => {
      const row = make('div','row');
      row.append(make('span','','Token ' + ['A','B'][i]));
      const cells = make('div','grid');
      gates.forEach((gate,j) => {
        const keep = Math.abs(gate) >= threshold;
        if (keep) count++;
        const cell = make('span','cell ' + (keep ? 'keep' : 'skip'),gate.toFixed(2));
        cell.setAttribute('aria-label','Channel ' + (j+1) + ', ' + gate + (keep ? ', kept' : ', zeroed'));
        cells.append(cell);
      });
      row.append(cells);
      el('gate-rows').append(row);
    });
    el('gate-count').textContent = count + ' of 8 gate values kept across the two tokens.';
  });
  const rounds = [
    [[0.34,0.95],[0.22,0.92],[0.08,0.81]],
    [[0.60,0.90],[0.50,0.80],[0.10,0.35]],
    [[0.72,0.78],[0.58,0.67],[0.10,0.35]]
  ];
  bind('round', n => {
    el('round-number').textContent = n;
    el('bounds').replaceChildren();
    const ranges = rounds[n-1];
    const bestLower = Math.max(...ranges.map(r => r[0]));
    ranges.forEach(([lo,hi],i) => {
      const row = make('div','interval-row');
      const track = make('span','track');
      const interval = make('span','interval' + (hi < bestLower ? ' out' : ''));
      interval.style.left = (100*lo) + '%';
      interval.style.width = (100*(hi-lo)) + '%';
      track.append(interval);
      row.append(make('strong','','ABC'[i]), track, make('span','',lo.toFixed(2)+'–'+hi.toFixed(2)));
      el('bounds').append(row);
    });
    el('mips-note').textContent = ['All three ranges overlap. Sample another batch of coordinates.','C can reach only 0.35. A is already at least 0.60. Drop C and keep sampling A and B.','B can reach only 0.67. A is at least 0.72, so A wins. C was dropped in round 2.'][n-1];
  });
  const labels = ['A','A','A','B','B','B'];
  const impurity = group => {
    const p = group.filter(c => c === 'A').length/group.length;
    return 2*p*(1-p);
  };
  bind('cut', k => {
    el('cut-number').textContent = k;
    el('samples').replaceChildren();
    labels.forEach((c,i) => {
      if (i === k) el('samples').append(make('span','cut'));
      el('samples').append(make('span','sample' + (c === 'B' ? ' class-b' : ''),c));
    });
    const weighted = (k*impurity(labels.slice(0,k))+(6-k)*impurity(labels.slice(k)))/6;
    el('gain').textContent = 'Weighted Gini impurity: 0.50 → ' + weighted.toFixed(2) + '. Gain: ' + (0.5-weighted).toFixed(2) + (k === 3 ? '. Each child now contains just one class.' : '.');
  });
})();
