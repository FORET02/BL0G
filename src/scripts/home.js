import { hydrate, h } from 'preact';
import { links } from '../lib/glide.js';
import { Home } from '../ui/Home.jsx';
hydrate(h(Home, JSON.parse(document.querySelector('script#data').textContent)), document.getElementById('app'));
links();
