---
layout: research-note
title: When does activation sparsity actually save time?
description: A timing result from CATS, and what it tells us about decoding.
---
One number from our CATS paper needs a little context. At 50% activation sparsity, our GPU kernel ran about 1.4× as fast as the dense MLP. We timed the feed-forward block. How much of that gain would you notice while generating a token?

First, where did the speedup come from? Each channel in a gated MLP has a number that scales its contribution to the output. In CATS we round the smallest gates in absolute value down to zero. A channel that drops out on one token can be active again on the next.

A dense kernel still reads the weights for those channels. During single-token decoding, fetching the weights can take longer than doing the multiplication. Our kernel uses the gates to decide which weights to fetch.

Here’s how I’d read the timing. Suppose a token takes 10 ms to generate and the MLP accounts for 5 ms. These are round numbers for illustration. With a 1.4× faster MLP, the new time per token would be

$$
5\,\mathrm{ms} + \frac{5\,\mathrm{ms}}{1.4} \approx 8.6\,\mathrm{ms}.
$$

That works out to about 1.17× for the whole token. On another GPU, the first number I’d want to know is the fraction of decoding time spent in the MLP. That tells me how much room there is for this particular optimisation.

[Paper, section 5.2](https://arxiv.org/abs/2404.08763) · [Code](https://github.com/ScalingIntelligence/CATS)
