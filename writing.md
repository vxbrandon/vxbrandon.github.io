---
layout: page
title: Writing
permalink: /writing/
---
{% for post in site.posts %}
## [{{ post.title }}]({{ post.url | relative_url }})

{% if post.paper %}**{{ post.paper }}** · {% endif %}{{ post.description }}
{% endfor %}
