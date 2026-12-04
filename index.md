---
layout: default
title: Home
---
# Which computations does a language model need?

I’m Je-Yong Lee, a mathematics student at Oxford. I study when a model can skip work and how to turn that into faster inference.

## Selected project

**CATS** · COLM 2024  
A language model can use a different subset of its feed-forward network for each token. We studied how to choose that subset and built a GPU kernel to exploit it.

[Project and code]({{ '/projects/' | relative_url }}#cats)

## Latest writing

{% for post in site.posts limit:3 %}
[{{ post.title }}]({{ post.url | relative_url }})  
{{ post.description }}
{% endfor %}
