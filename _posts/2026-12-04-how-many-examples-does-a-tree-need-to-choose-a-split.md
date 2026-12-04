---
layout: research-note
paper: MABSplit
title: "How many examples does a tree need to choose a split?"
description: "Inside MABSplit: which rows to read, which cuts to drop, and why sampling without replacement helps."
---
A decision tree spends a surprising amount of its training time answering the same question. At a node, which feature and threshold should split the data? Imagine trying three cuts on one feature: (x < 1.5), (x < 6.5), and (x < 11.5). A cut at 6.5 sends rows 1–6 left and rows 7–12 right. If one cut already looks much better, how many more rows would you pay to read?

For example, a child with five A labels and one B is less mixed than a child with three of each. In MABSplit, we sample batches of training rows and estimate split quality from their class counts. A good cut puts similar labels together. We score that using the drop in *Gini impurity*. Earlier batches may leave several plausible winners. Once a candidate’s best plausible gain falls below a competitor’s worst plausible gain, we can drop it. If one candidate survives, we can stop sampling this node.



<figure id="forest-lab">
<figcaption>Which split can still win?</figcaption>
<p class="ff-sub">Twelve rows, ordered by a feature whose value equals the row ID. Unread class labels show a question mark. Move forward two draws at a time.</p>
<div class="ff-controls">
<label>Draw rows<select id="forest-mode"><option value="unique">Without replacement</option><option value="repeat">With replacement</option></select></label>
<label>Draws: <output id="forest-n" for="forest-step">8</output><input id="forest-step" type="range" min="0" max="12" step="2" value="8"></label>
</div>
<div class="ff-rows" id="forest-rows"></div>
<p class="ff-sub"><strong>Row IDs drawn</strong> · <span id="forest-trace"></span><br><span id="forest-read"></span></p>
<p class="ff-sub"><strong>Possible Gini gain</strong> · 0 to 0.5 on a common scale. Longer bars mean more uncertainty.</p>
<div id="forest-bounds"></div>
<p class="ff-summary" aria-live="polite" id="forest-outcome"></p>
<noscript>The first ten draws without replacement identify the winning cut at 6.5. Two labels remain unread. With replacement, the displayed twelve draws reveal only seven distinct labels.</noscript>
</figure>

At ten draws without replacement, the middle cut has a gain of at least 0.222. Neither outer cut can exceed 0.062. An exhaustive evaluation uses all twelve labels; here, ten settle the choice. Switch to sampling with replacement and row 2 shows up twice in the first three draws. It costs another draw but reveals nothing new about this finite set of labels. The two fixed draw orders illustrate what can happen on an individual run.

**What the figure computes.** The example gives you every feature value up front. For each cut, it tries all possible *counts* of unread A and B labels on both sides, then takes the smallest and largest Gini gains. This gives exact bounds for the toy. Our research code uses histogram updates and estimated statistical confidence intervals so it can work at scale. Reading fewer rows can pay off immediately. Dropping the last cut on a feature also saves the cost of updating that feature’s histogram in later batches.

**Why without replacement?** One change I suggested was to draw rows without replacement at a node. The rows at that node form a finite pool. Our implementation keeps track of the row indices still available and removes each sampled index from that pool. We analysed sampling with replacement because it simplifies the theory; the experiments used sampling without replacement. This choice happens *within a node*. A forest can still bootstrap a separate training sample for each tree. [Paper, section 3.2](https://arxiv.org/pdf/2212.07473) · [FastForest implementation](https://github.com/ThrunGroup/FastForest)

### What I’d try next

I’d vary the fraction of rare-class examples and compare an exhaustive split search with both ways of sampling. At each node I’d log unique rows read, the chosen split and elapsed time. For the finished forest I’d plot rare-class recall against training time. Near-tied cuts and rare examples are where I’d expect early stopping to get harder; comparing split agreement and recall would tell us whether the extra work buys anything.

[MABSplit · NeurIPS 2022](https://arxiv.org/abs/2212.07473) · [FastForest code](https://github.com/ThrunGroup/FastForest)

<link rel="stylesheet" href="{{ '/paper-demos.css' | relative_url }}">
<script defer data-paper="fastforest" src="{{ '/paper-demos.js' | relative_url }}"></script>
