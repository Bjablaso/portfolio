import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles.css';
import { App } from './App';

// Always open on the first screen, where the labels are and the desk can be dragged. Jumps put the
// section in the address, and without this a refresh would reopen on that section instead.
if (location.hash) {
  history.scrollRestoration = 'manual';
  history.replaceState(null, '', location.pathname + location.search);
  // The browser may still restore the old position late, so hold the top until someone moves.
  const top = () => scrollTo(0, 0);
  const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
  const free = () => { removeEventListener('scroll', top); inputs.forEach((e) => removeEventListener(e, free, true)); };
  top();
  addEventListener('scroll', top);
  inputs.forEach((e) => addEventListener(e, free, { capture: true, passive: true }));
  addEventListener('load', () => setTimeout(free, 1000), { once: true });
}

const root = document.getElementById('root')!;
const app = <StrictMode><App /></StrictMode>;
// The build writes the page's HTML into index.html, so there is text before there is JavaScript.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
