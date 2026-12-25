import { hydrate, h } from 'preact';
import { links } from '../lib/glide.js';
import { Post } from '../ui/Post.jsx';
hydrate(h(Post, JSON.parse(document.querySelector('script#data').textContent)), document.getElementById('app'));
links();
