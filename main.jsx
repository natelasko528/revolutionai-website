import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import './index.css';
import { Page, pages } from './Pages.jsx';

const root = document.getElementById('root');
const path = location.pathname.replace(/\.html$|\/$/, '') || '/';
const app = <><Page path={path}/><Analytics /></>;
if (root.hasChildNodes() && (root.dataset.path === path || !pages[path])) hydrateRoot(root, app);
else createRoot(root).render(app);
if (path === '/quote') {
  const embed = document.createElement('script');
  embed.src = 'https://link.msgsndr.com/js/form_embed.js';
  document.head.appendChild(embed);
}
