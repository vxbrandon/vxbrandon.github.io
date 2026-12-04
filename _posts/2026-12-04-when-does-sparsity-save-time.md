---
layout: research-note
paper: CATS
title: When does activation sparsity actually save time?
description: Follow one token through a decoder layer and see which weights CATS lets the GPU skip.
---
At 50% activation sparsity, our GPU kernel ran about 1.4× as fast as the dense feed-forward block. What made the difference was a decision about memory. Once we knew which gates were small for a particular token, we could skip reading the weights behind them.


<figure id="cats-path">
<figcaption>From a token to a weight read</figcaption>
<div class="cat-tabs" role="group" aria-label="Diagram scale" hidden>
<button type="button" data-view="decoder" aria-pressed="true">Decoder</button>
<button type="button" data-view="mlp" aria-pressed="false">Gated MLP</button>
<button type="button" data-view="weights" aria-pressed="false">Weight reads</button>
</div>
<div class="cat-controls" hidden>
<label>Example token <select class="cat-token"><option value="A">A</option><option value="B">B</option></select></label>
<label>Threshold <input class="cat-thresh" type="range" min="0" max="45" value="10" step="1"><output class="cat-tau">0.10</output></label>
</div>
<div class="cat-canvas">
<section data-panel="decoder">
<div class="cat-band">Token ID → embedding</div>
<div class="cat-arrow" aria-hidden="true">↓</div>
<div class="cat-layer"><strong>Decoder layer × 32 · Mistral-7B</strong>
<div class="cat-route"><span class="cat-node">RMSNorm</span> → <span class="cat-node">Causal attention</span> → <span class="cat-node">Add residual</span></div>
<div class="cat-route"><span class="cat-node">RMSNorm</span> → <button type="button" class="cat-zoom" data-go="mlp">Gated MLP ↗</button> → <span class="cat-node">Add residual</span></div>
</div>
<div class="cat-arrow" aria-hidden="true">↓</div><div class="cat-band">Final RMSNorm → vocabulary logits → next token</div>
<p>The attention step mixes information across token positions. CATS acts inside the feed-forward block, where the current token’s hidden vector passes through thousands of channels.</p>
</section>
<section data-panel="mlp" hidden>
<div class="cat-route"><span class="cat-node">Hidden vector <i>x</i></span> → <span class="cat-node">Dense gate projection</span> → <span class="cat-node">SiLU</span></div>
<p>Here are four example gate values after SiLU. A channel survives if its absolute gate value reaches the threshold.</p>
<div class="cat-channels"></div>
<p>Each surviving gate scales the output of its matching up-projection channel. The down projection adds those channel contributions to produce the MLP output.</p>
<button type="button" class="cat-zoom" data-go="weights">Inspect the weight reads ↗</button>
</section>
<section data-panel="weights" hidden>
<p>In this toy layer, the token has three hidden coordinates and four MLP channels. The gate matrix is read in full. The up and down projections use the mask computed from this token.</p>
<div class="cat-matrices"></div>
<p class="cat-key">Filled cells are read. Hatched cells are skipped. Each square represents a single weight; physical GPU transactions depend on memory layout.</p>
</section>
<p class="cat-result" role="status" aria-live="polite" hidden></p>
</div>
<noscript>For example, gates 0.42, −0.04, 0.02 and −0.18 at threshold 0.10 keep channels 1 and 4. In the paper’s row-vector notation this lets the kernel read only columns 1 and 4 of the up weights and rows 1 and 4 of the down weights.</noscript>
</figure>


### Why the whole model speeds up less

For a rough calculation, suppose generating one token takes 10 ms. If 5 ms goes to the MLP and we make that part 1.4× faster, the new total is

$$
5\,\mathrm{ms} + \frac{5\,\mathrm{ms}}{1.4} \approx 8.6\,\mathrm{ms}.
$$

<figure class="decode-timing">
<figcaption>Time to generate one token · illustrative</figcaption>
<div><b>Dense</b><span class="time-track"><span class="fixed">Other 5 ms</span><span class="dense-mlp">MLP 5 ms</span></span></div>
<div><b>Sparse</b><span class="time-track"><span class="fixed">Other 5 ms</span><span class="sparse-mlp">3.6 ms</span></span></div>
</figure>

That would be a 1.17× speedup for the whole token. The 10 ms and 5 ms are illustrative. The matrix diagram counts weights. Predicting elapsed time also requires knowing how efficiently the GPU can fetch them.

### What I’d try next

I’d sweep thresholds at two context lengths on the same GPU, with one sequence decoding at a time. For each setting I’d plot held-out next-token loss against milliseconds per token, with dense inference as the baseline. I want to know which settings sit on the Pareto frontier, and whether the frontier moves when a longer context makes attention more expensive.

[Paper, method and timing experiments](https://arxiv.org/html/2404.08763v3#S4) · [Code](https://github.com/ScalingIntelligence/CATS)

<link rel="stylesheet" href="{{ '/paper-demos.css' | relative_url }}">
<script defer data-paper="cats" src="{{ '/paper-demos.js' | relative_url }}"></script>
