---
layout: research-note
paper: BanditMIPS
title: "When can you stop computing a dot product?"
description: "Three ways to find a high-scoring vector with fewer coordinate reads."
---
Suppose you want the word with the highest score in a model’s output layer. You have the hidden state and one vector per vocabulary entry. Each dot product gives one score. If all you need is the winning word, how much work do you have to spend on words that finish far behind?

In our ICML paper we studied that question as **maximum inner product search**. The input is a query vector and a dictionary of candidate vectors. The output is the index of the candidate with the largest dot product. Three versions of the search save work in different places.



## BanditMIPS: stop sampling the obvious losers

Pick a coordinate uniformly at random. The product of the query and candidate entries there gives one observation. Average those observations and multiply by the dimension to estimate the full dot product. We use the same sampled coordinates for every surviving candidate. A candidate drops out when its upper confidence bound falls below the best lower bound.

<figure class="bm-figure" id="bm-eliminate">
<figcaption>Read a batch, then decide who needs another</figcaption>
<p>The query has 256 ones. Each candidate repeats a two-entry pattern 128 times. A repeats (0.8, 1), B repeats (0.3, 0.5), and C repeats (0, 0.2). The intervals below estimate the mean product on a 0–1 scale.</p>
<label for="bm-round">Batch <output id="bm-round-val">1</output> of 4</label>
<input type="range" min="1" max="4" value="1" step="1" id="bm-round">
<div class="bm-matrix-box" tabindex="0" role="region" aria-label="Query and candidate coordinate matrix"><table class="bm-matrix" id="bm-dictionary" aria-label="Eight selected coordinates in sampling order"></table></div>
<p class="bm-note">Columns show eight of the 256 coordinates, in sampling order. Each candidate occupies one row. Filled green cells have been read; outlined cells are still unread. Their values are visible here so you can inspect the dictionary.</p>
<p><strong>Estimated mean and confidence interval</strong></p>
<div id="bm-bounds"></div>
<p id="bm-reads" aria-live="polite"></p>
<p class="bm-note">A fixed shuffle makes the example repeatable. This toy uses bounded-data Hoeffding intervals and a 5% total error budget across candidates and checkpoints. A striped interval marks a candidate we stopped reading.</p>
<noscript>Three candidates cost 768 coordinate products to score exhaustively. Sampling allows us to stop reading candidates whose confidence intervals fall below a leader’s.</noscript>
</figure>

The hidden difficulty is a near tie. If two means are close relative to the variation between coordinates, their intervals can overlap for most of the search. Evaluating every remaining coordinate gives the exact score.

## Bucket action elimination: can we skip a whole group?

BanditMIPS still starts with every candidate. **Bucket_AE** first estimates candidate norms from a sample of coordinates, then groups candidates with similar estimated norms. During search, a strong candidate in one bucket can rule out a weaker bucket. An estimated norm has sampling error, so treating it as an exact upper bound would be unsafe.

<figure class="bm-figure" id="bm-bucket">
<figcaption>Turn the query and watch the bucket decisions change</figcaption>
<p>Each card holds two candidate vectors, grouped by norm. For this two-dimensional example, the norms and within-bucket scores are exact. The query has length one, so the largest norm in a bucket bounds every score inside it.</p>
<label for="bm-angle">Query direction</label>
<select id="bm-angle"><option value="0">Horizontal · q = (1, 0)</option><option value="90">Vertical · q = (0, 1)</option></select>
<div id="bm-bucket-cards" class="bm-buckets"></div>
<p id="bm-bucket-report" aria-live="polite"></p>
<noscript>For a horizontal query the first bucket produces score 4. The other buckets have maximum norms of 2.5 and 0.9, below 4.</noscript>
</figure>

The first bucket’s largest norm is the same for both queries. What changes is how well its vectors align with the query. A weak incumbent leaves more buckets to search. In a large dictionary I’d also count the cost of estimating norms and building the buckets, then spread that cost over the number of queries the index actually serves.

## BanditMIPS-α: choose which coordinate to read

The original method samples coordinates uniformly. The α variant gives more probability to coordinates where the query has large magnitude. Here β controls how strongly the sampler favours large entries of the query. Coordinate <i>j</i> is drawn with probability

$$
p_j = \frac{\lvert q_j\rvert^{2\beta}}{\sum_k \lvert q_k\rvert^{2\beta}}.
$$

For a sampled coordinate, divide its query–candidate product by its sampling probability. This makes the estimate of the full dot product unbiased. The sampling probabilities change the variance of that estimate.

<figure class="bm-figure" id="bm-alpha">
<figcaption>Spend the same one-coordinate budget differently</figcaption>
<p>The query is (8, 1, 1, 1). The bars show the probability of reading each coordinate. Change the candidate to see what happens when its signal lies elsewhere.</p>
<label for="bm-candidate">Candidate</label>
<select id="bm-candidate"><option value="flat">v = (1, 1, 1, 1)</option><option value="rare">v = (0, 0, 0, 1)</option></select>
<label for="bm-weights">Sampling rule</label>
<select id="bm-weights"><option value="0">Uniform · β = 0</option><option value="0.5">Query magnitude · β = ½</option><option value="1">Squared query · β = 1</option></select>
<div id="bm-probs"></div>
<p id="bm-var" aria-live="polite"></p>
<noscript>For v = (1, 1, 1, 1), sampling in proportion to |q| gives the exact score 11 on every draw. For v = (0, 0, 0, 1), the fourth coordinate carries the entire score.</noscript>
</figure>

For the all-ones candidate, sampling in proportion to the query magnitude makes every weighted observation equal to 11. For the other candidate, putting more probability on the first coordinate makes the useful fourth coordinate harder to find. The variance shown is for a single draw on one candidate, rather than a measured search time.

### What I’d try next

I’d compare all three methods against a dense GPU matrix multiply, varying the gap between the best two scores, the spread of candidate norms, and how uneven the query coordinates are. I’d plot top-1 agreement against latency at the same batch size. That would tell me when saving coordinate reads pays for the extra sampling and bookkeeping.

[Faster Maximum Inner Product Search in High Dimensions · ICML 2024](https://proceedings.mlr.press/v235/tiwari24a.html) · [Code and experiments](https://github.com/ThrunGroup/BanditMIPS)

<link rel="stylesheet" href="{{ '/paper-demos.css' | relative_url }}">
<script defer data-paper="banditmips" src="{{ '/paper-demos.js' | relative_url }}"></script>
