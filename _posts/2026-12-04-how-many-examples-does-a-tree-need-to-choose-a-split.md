---
layout: research-note
paper: MABSplit
title: "How many examples does a tree need to choose a split?"
description: "How sampling fewer training rows can speed up a decision tree."
---

At each node, a decision tree needs a feature and a cutoff. For classification, a good split puts similar labels together. MABSplit reads a batch of rows, estimates the improvement from each split, and drops a split when its upper estimate falls below a competitor’s lower bound. If one split survives, we can move on to the next node.

One change I suggested was to draw rows **without replacement** within a node. Say the first three draws are rows 2, 9 and 2 again. We’ve paid for three draws and seen only two rows. Drawing without replacement gives us three distinct rows for the same budget. We used it in the implementation and analysed sampling with replacement in the paper.

I’d test what happens when one class is rare. How much training time do we save, and how often does the faster forest still catch those cases?

[Paper, §3.2](https://arxiv.org/pdf/2212.07473) · [FastForest code](https://github.com/ThrunGroup/FastForest)
