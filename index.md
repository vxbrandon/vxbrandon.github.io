---
layout: default
title: Home
---
I’m a final-year maths student at Worcester College, Oxford. I’ve worked on efficient machine learning at the Stanford AI Lab and built a football pricing engine as co-founder and CTO of The Beautiful Game. This year my dissertation is on machine unlearning.

I’m interested in intelligence. What makes us curious about one question and indifferent to another? I keep coming back to compression: sometimes one idea makes a dozen facts fall into place. Is that what it means to understand something?

## Papers

- [CATS]({{ '/projects/' | relative_url }}#cats) · Sparse language model inference · COLM 2024
- [BanditMIPS]({{ '/projects/' | relative_url }}#banditmips) · Faster inner product search · ICML 2024
- [MABSplit]({{ '/projects/' | relative_url }}#mabsplit) · Faster random forest training · NeurIPS 2022

## Writing

{% for post in site.posts limit:3 %}
[{{ post.title }}]({{ post.url | relative_url }})
{% endfor %}
