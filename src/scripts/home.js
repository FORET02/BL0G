import { hydrate, h } from 'preact';
import { Home } from '../ui/Home.jsx';
hydrate(h(Home, JSON.parse(document.querySelector('script#data').textContent)), document.getElementById('app'));
