---
layout: page
title: About
permalink: /about/
---
At the Stanford AI Lab I worked with Azalia Mirhoseini on activation sparsity. A question I still think about is why a language model uses different neurons for different tokens. In CATS we used that variation to speed up inference. I’d like to understand how it arises during training.

I took time out of my Oxford MMath to co-found The Beautiful Game. As CTO, I built the engine that priced combinations of players, actions and locations on a football pitch. I play too, usually in central midfield.

## Questions I keep coming back to

**What drives human curiosity?** A song can get more interesting the second time through. You start to hear a pattern you missed. By the twentieth listen you can anticipate every phrase, and some of the pull is gone. Jürgen Schmidhuber proposes an explanation for that middle stretch: discovering a pattern lets you describe the same experience more compactly. The proposed reward is the improvement in your ability to compress it. I wonder how far that idea goes. Is compression enough for intelligence? What else do you need to turn a pattern you’ve found into a good decision? [Driven by Compression Progress](https://arxiv.org/abs/0812.4360)

**Which improvements are worth the compute?** I’m interested in the Pareto frontier across training cost, held-out loss, and the time and money it takes to generate a token. A more expensive training run might earn its cost back every time the model is used. A sparse model might decode faster but assign worse probabilities to the next token. I’d like to measure which trade-offs survive on real hardware, and how the answer changes with the number of requests.
