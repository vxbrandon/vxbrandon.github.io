---
layout: default
title: Home
---
# Hi, I’m Jeyong.

I study maths at Oxford. Most of my research has been about making machine learning algorithms faster. This is where I keep my papers and write about the questions I’m still working through.

## Research

In CATS, we looked at what happens when you set half the gates in a language model’s feed-forward layers to zero. The tricky part was getting the GPU to skip the corresponding memory reads. [Paper and code]({{ '/projects/' | relative_url }}#cats)

## Writing

{% for post in site.posts limit:3 %}
[{{ post.title }}]({{ post.url | relative_url }})
{% endfor %}
