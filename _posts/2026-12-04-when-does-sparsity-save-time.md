---
layout: research-note
paper: CATS
title: When does activation sparsity actually save time?
description: "Which weights can a GPU skip while generating one token?"
---

Inside a transformer’s feed-forward block, each channel has a gate. Suppose one token gives four gate values of `0.42, −0.04, 0.02, −0.18`. With a threshold of 0.10, CATS sets the middle two to zero. For this token, the GPU can skip columns 2 and 3 of the up-projection matrix and rows 2 and 3 of the down-projection matrix. The next token can use different channels.

Reading fewer weights saved decoding time. At 50% activation sparsity and a batch size of one, we measured about 18% more tokens per second on Llama 2-7B and 21% more on Mistral-7B.

I’d like to repeat that test at longer context lengths. How much time per token can we save before next-token loss starts to rise?

[Paper, §5.3](https://openreview.net/pdf?id=v3w2a7EInO) · [Code](https://github.com/ScalingIntelligence/CATS)
