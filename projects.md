---
layout: page
title: Projects
permalink: /projects/
---
## CATS

*Contextually-Aware Thresholding for Sparsity in Large Language Models* · COLM 2024

Donghyun Lee and Je-Yong Lee (equal contribution), Genghan Zhang, Mo Tiwari and Azalia Mirhoseini.

We tried a small change to Mistral-7B and Llama 2-7B. For each token, we set small gate activations to zero. That gave us a list of weights the GPU could skip reading. We built a kernel around that idea and timed it against the dense feed-forward block.

[Paper](https://arxiv.org/abs/2404.08763) · [Code](https://github.com/ScalingIntelligence/CATS) · [My note on the timing]({{ '/writing/when-does-sparsity-save-time/' | relative_url }})
