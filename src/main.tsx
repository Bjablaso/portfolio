import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles.css';
import { App } from './App';

const root = document.getElementById('root')!;
const app = <StrictMode><App /></StrictMode>;
// The build writes the page's HTML into index.html, so there is text before there is JavaScript.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
