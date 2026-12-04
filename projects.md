---
layout: page
title: Projects
permalink: /projects/
---
## CATS

*Contextually-Aware Thresholding for Sparsity in Large Language Models* · COLM 2024

Donghyun Lee and Je-Yong Lee (equal contribution), Genghan Zhang, Mo Tiwari and Azalia Mirhoseini.

We tried a small change to Mistral-7B and Llama 2-7B. For each token, we set small gate activations to zero. That gave us a way to decide which weights the GPU could skip reading. We built a kernel around that idea and timed it against the dense feed-forward block.

[Paper](https://arxiv.org/abs/2404.08763) · [Code](https://github.com/ScalingIntelligence/CATS) · [Interactive research note]({{ '/writing/when-does-sparsity-save-time/' | relative_url }})

## BanditMIPS

*Faster Maximum Inner Product Search in High Dimensions* · ICML 2024

Given a query vector and a collection of candidates, which candidate has the largest inner product with the query? We sampled coordinates to estimate the scores and dropped candidates once they were unlikely to win. The saving comes from spending fewer coordinate reads on poor matches.

[Paper and author list](https://proceedings.mlr.press/v235/tiwari24a.html) · [Interactive research note]({{ '/writing/when-can-you-stop-computing-a-dot-product/' | relative_url }})

## MABSplit

*Faster Forest Training Using Multi-Armed Bandits* · NeurIPS 2022

Training a decision tree means comparing many possible splits at each node. In MABSplit, we sampled training examples to rule out weak splits early. In some experiments this made forest training up to 100× faster while preserving test performance.

[Paper and author list](https://arxiv.org/abs/2212.07473) · [FastForest code](https://github.com/ThrunGroup/FastForest) · [Interactive research note]({{ '/writing/how-many-examples-does-a-tree-need-to-choose-a-split/' | relative_url }})
