---
layout: page
title: Projects
permalink: /projects/
---
## CATS

*Contextually-Aware Thresholding for Sparsity in Large Language Models* · COLM 2024

Donghyun Lee and Je-Yong Lee (equal contribution), Genghan Zhang, Mo Tiwari and Azalia Mirhoseini.

Small gate activations give us a way to choose which weights to load for each token. CATS uses that signal to reduce memory traffic during decoding. The experiments cover Mistral-7B and Llama 2-7B.

[Paper](https://arxiv.org/abs/2404.08763) · [Code and experiments](https://github.com/ScalingIntelligence/CATS) · [Research note]({{ '/writing/when-does-sparsity-save-time/' | relative_url }})
