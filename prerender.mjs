// Ship indexable markup, page-specific metadata and working links even before hydration.
import { createServer } from 'vite';
import { readFile, writeFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

const vite = await createServer({ server:{ middlewareMode:true, hmr:false, watch:null }, appType:'custom' });
try {
  const { Page, pages } = await vite.ssrLoadModule('/Pages.jsx');
  const template = await readFile('dist/index.html', 'utf8');
  if (!template.includes('<div id="root"></div>')) throw new Error('Missing root');
  const escape = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
  for (const [path,[,name,description]] of Object.entries(pages)) {
    const title = escape(name);
    const desc = escape(description);
    const html = template
      .replace(/<title>[^<]*<\/title>/, '<title>'+title+'</title>')
      .replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*/g, (_,tag)=>tag+title)
      .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*/g, (_,tag)=>tag+desc)
      .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")[^"]*/g, (_,tag)=>tag+'https://revolutionai.pro'+path)
      .replace('<div id="root"></div>', () => '<div id="root" data-path="'+path+'">'+renderToString(createElement(Page,{path}))+'</div>');
    await writeFile('dist/'+(path==='/' ? 'index' : path.slice(1))+'.html',html);
  }
} finally {
  await vite.close();
}
