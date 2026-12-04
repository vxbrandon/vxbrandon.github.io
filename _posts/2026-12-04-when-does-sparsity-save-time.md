---
layout: research-note
title: When does activation sparsity actually save time?
description: What we learned from deciding which MLP weights to load during decoding.
---
Suppose half the gates in a Transformer’s feed-forward layer are zero for the next token. How much faster can we generate it? Even an exact count of the zeros leaves out one crucial detail. Does the GPU still fetch the weights behind those gates?

### Follow one gate

In a gated MLP, a gate value multiplies a corresponding value from another projection. If we set the gate to zero, that channel contributes zero to the output. In CATS we set gates with small absolute activations to zero. The surviving channels can change with every token.

A dense implementation can still load every weight and then multiply by zeros. Our sparse kernel uses the gate mask when deciding which weights to load. This matters during single-token decoding, where moving weights from memory can take longer than the arithmetic itself.

### What the benchmark measured

At 50% sparsity, our kernel benchmark reported roughly a 1.4× speedup over the dense MLP. That measurement covers the MLP. Generating a whole token also takes time in attention and elsewhere in the model.

For an illustrative calculation, imagine a token takes 10 ms, including 5 ms in the MLP. Making that part 1.4× faster brings the total to about 8.6 ms, or a 1.17× end-to-end speedup. Those times are hypothetical. The useful measurement for a new GPU or workload is how much of the original latency the sparse kernel can actually affect.

[Benchmark and methods, section 5.2](https://arxiv.org/abs/2404.08763) · [Implementation](https://github.com/ScalingIntelligence/CATS)
