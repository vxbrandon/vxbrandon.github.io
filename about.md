---
layout: page
title: About
permalink: /about/
---
At the Stanford AI Lab I worked with Azalia Mirhoseini on activation sparsity. A question I still think about is why a language model uses different neurons for different tokens. In CATS we used that variation to speed up inference. I’d like to understand how it arises during training.

I took time out of my Oxford MMath to co-found The Beautiful Game. As CTO, I built the engine that priced combinations of players, actions and locations on a football pitch. I play too, usually in central midfield.

## Questions I keep coming back to

**What drives human curiosity?** A proof can make sense line by line and still leave me wondering how anyone thought of it. With Cauchy–Schwarz, seeing the projection let me reconstruct the argument myself. I’d like to understand why finding that one idea feels so satisfying. Is intelligence a kind of compression? And how could we tell whether a short explanation will help us solve a new problem?

**Which improvements are worth the compute?** I’m interested in the Pareto frontier across training cost, held-out loss, and the time and money it takes to generate a token. A more expensive training run might earn its cost back every time the model is used. A sparse model might decode faster but assign worse probabilities to the next token. I’d like to measure which trade-offs survive on real hardware, and how the answer changes with the number of requests.
