---
layout: research-note
paper: BanditMIPS
title: "When can you stop computing a dot product?"
description: "How many coordinates do you need to read to find the best match?"
---

Given a query vector and a dictionary of vectors, which entry has the largest dot product? BanditMIPS picks coordinates at random and uses the same coordinates to estimate each candidate’s score.

Suppose one candidate’s score has a confidence interval from 8 to 12, and another’s runs from 2 to 6. Even the second candidate’s upper bound falls below the first candidate’s lower bound. We stop reading it. If the intervals overlap, we keep sampling the contenders. Close matches cost more to tell apart.

**Bucket_AE** groups candidates by estimated vector length. A strong match can rule out a whole group if its members are too short to beat it. **BanditMIPS-α** changes which coordinates get read. It samples large-magnitude query entries more often and weights each observation by the inverse of its sampling probability.

I’d test both against a dense GPU search. How close can the top two scores get before a full matrix multiply wins on time?

[Paper · ICML 2024](https://proceedings.mlr.press/v235/tiwari24a.html) · [Code](https://github.com/ThrunGroup/BanditMIPS)
