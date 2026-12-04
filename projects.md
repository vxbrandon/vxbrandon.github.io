---
layout: page
title: Projects
permalink: /projects/
---
<style>
.paper-demo { margin: 1.4rem 0; padding: clamp(1rem,3vw,1.6rem); border: 1px solid #bbc9c0; border-radius: 8px; background: #f4f5ed; color: #213d36; }
.paper-demo figcaption { font: 600 1.25rem/1.35 Georgia,serif; margin-bottom: .35rem; }
.paper-demo small { display:block; color:#4a5a50; }
.paper-demo label { display:block; margin-top:1rem; font-weight:600; }
.paper-demo input { display:block; width:min(100%,22rem); margin:.5rem 0 1rem; accent-color:#146552; }
.paper-demo .row {display:grid;grid-template-columns:4.4rem 1fr;align-items:center;gap:.65rem;margin:.55rem 0;}
.paper-demo .grid {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;}
.paper-demo .cell {text-align:center;padding:.45rem 0;font:600 clamp(.75rem,2.5vw,1rem)/1.25 monospace;border:1px solid #a5b5a9;border-radius:3px;}
.paper-demo .keep {color:white;background:#246452;}
.paper-demo .skip {color:#58635b;background:#e3e6da;text-decoration:line-through;}
.paper-demo .track {height:1.2rem;background:#e1e6db;position:relative;border-radius:.2rem;}
.paper-demo .interval {background:#246452;position:absolute;top:.28rem;height:.65rem;border-radius:4px;}
.paper-demo .out {background:repeating-linear-gradient(45deg,#8e9990,#8e9990 2px,transparent 2px,transparent 4px);border:1px solid #68776d;box-sizing:border-box;}
.paper-demo .interval-row {display:grid;grid-template-columns:1rem 1fr 5.6rem;align-items:center;gap:.5rem;margin:.6rem 0;font-variant-numeric:tabular-nums;}
.paper-demo .samples {display:flex;align-items:center;gap:3px;min-height:3rem;}
.paper-demo .sample {flex:1;text-align:center;padding:.35rem 0;background:#286452;color:white;font-weight:600;border-radius:3px;}
.paper-demo .class-b {background:#85481f;}
.paper-demo .cut {height:2.8rem;border-left:3px dashed #202e28;margin:0 3px;}
.paper-demo .readout {margin:.75rem 0 0;min-height:1.6em;}
</style>

## CATS

*Contextually-Aware Thresholding for Sparsity in Large Language Models* · COLM 2024

Donghyun Lee and Je-Yong Lee (equal contribution), Genghan Zhang, Mo Tiwari and Azalia Mirhoseini.

We tried a small change to Mistral-7B and Llama 2-7B. For each token, we set small gate activations to zero. That gave us a way to decide which weights the GPU could skip reading. We built a kernel around that idea and timed it against the dense feed-forward block.

<figure class="paper-demo" id="gate-demo">
<figcaption>Which channels survive for each token?</figcaption>
<small>Two illustrative tokens, four gate values each. Crossed-out values become zero.</small>
<label for="threshold">Gate threshold <output id="tau"></output></label>
<input id="threshold" type="range" min="0" max="45" value="10" step="1">
<div id="gate-rows"></div><p class="readout" id="gate-count" aria-live="polite"></p>
<noscript>At a threshold of 0.10, token A keeps channels 1 and 4. Token B keeps 2 and 3.</noscript>
</figure>

**An experiment I’d like to run.** Sweep the threshold at two context lengths on the same GPU. Plot held-out next-token loss against milliseconds per decoded token, including the dense baseline. Does the best threshold change as attention takes up more of the decoding time?

[Paper](https://arxiv.org/abs/2404.08763) · [Code](https://github.com/ScalingIntelligence/CATS) · [My note on the timing]({{ '/writing/when-does-sparsity-save-time/' | relative_url }})

## BanditMIPS

*Faster Maximum Inner Product Search in High Dimensions* · ICML 2024

Given a query vector and a collection of candidates, which candidate has the largest inner product with the query? We sampled coordinates to estimate the scores and dropped candidates once they were unlikely to win. The saving comes from spending fewer coordinate reads on poor matches.

<figure class="paper-demo" id="mips-demo">
<figcaption>Which vector could still win?</figcaption>
<small>Illustrative bounds on mean coordinate products for three candidate vectors. Higher scores win.</small>
<label for="round">Sampling round <output id="round-number"></output></label>
<input id="round" type="range" min="1" max="3" value="2" step="1">
<div id="bounds"></div><p class="readout" id="mips-note" aria-live="polite"></p>
<noscript>In round 2, C scores at most 0.35 while A scores at least 0.60. Only A and B need more samples.</noscript>
</figure>

**An experiment I’d like to run.** Move the top two candidates closer together and measure how many coordinates we need to tell them apart. Compare top-1 accuracy and query latency with an exact GPU search. At what point is reading every coordinate faster?

[Paper and author list](https://proceedings.mlr.press/v235/tiwari24a.html)

## MABSplit

*Faster Forest Training Using Multi-Armed Bandits* · NeurIPS 2022

Training a decision tree means comparing many possible splits at each node. In MABSplit, we sampled training examples to rule out weak splits early. In some experiments this made forest training up to 100× faster while preserving test performance.

<figure class="paper-demo" id="split-demo">
<figcaption>Where would you split these six examples?</figcaption>
<small>Examples are ordered by one feature. A and B are the two class labels.</small>
<label for="cut">Cut after example <output id="cut-number"></output></label>
<input id="cut" type="range" min="1" max="5" value="2" step="1">
<div id="samples" class="samples"></div><p class="readout" id="gain" aria-live="polite"></p>
<noscript>Cut after example 3 to separate A A A from B B B. The Gini impurity drops from 0.50 to zero.</noscript>
</figure>

The toy shows the quantity the tree tries to maximise. MABSplit estimates it from batches of examples, so a poor cut can be ruled out before we’ve evaluated it on every row.

**An experiment I’d like to run.** Make one class progressively rarer and compare MABSplit with exhaustive split selection. For the same training time, how often does each forest recognise examples of the rare class?

[Paper and author list](https://arxiv.org/abs/2212.07473) · [FastForest code](https://github.com/ThrunGroup/FastForest)

<script>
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
</script>
