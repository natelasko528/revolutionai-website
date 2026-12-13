import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { americanVoice, callState, composer } from './katieWidget.js';

test('only the two explicit RevolutionAI widgets can load', () => {
  for (const [mode,id] of [['text','6b1f1a830101dca0e4f618bb'], ['voice','6976c17e639c142ec5a07dbc']]) {
    const html=readFileSync(new URL('./public/katie-'+mode+'.html',import.meta.url),'utf8');
    assert.deepEqual(Array.from(html.matchAll(/data-widget-id="([^"]+)"/g),m=>m[1]),[id]);
    assert.doesNotMatch(html,/data-location-id|data-chat-type/);
    assert.equal(html.match(/<script/g).length,1);
  }
  const app=readFileSync(new URL('./Katie.jsx',import.meta.url),'utf8');
  assert.doesNotMatch(app,/guidedReply|api\/katie|tel:|sample-call|<audio|Opening voice/);
});

test('a voice start screen or an error must never count as a connected call', () => {
  let up=false,failed=false;
  const button={getBoundingClientRect:()=>({height:up?0:36})};
  const root={querySelector:s=>{
    if(s==='voice-call-error-banner'&&failed) return {getBoundingClientRect:()=>({height:20})};
    if(s.includes('talk-button')) return {shadowRoot:{querySelector:()=>button}};
    if(s.includes('chat-container')) return {innerText:up?'Mute 00:04 End call':'Talk to Katie'};
  }};
  const frame={contentDocument:{querySelector:()=>({shadowRoot:root})}};
  assert.equal(callState(frame),'connecting');
  up=true;
  assert.equal(callState(frame),'active');
  failed=true;
  assert.equal(callState(frame),'error');
});

test('speech drafts need a visitor send and never replace unsent text', () => {
  let edits=0;
  const messages=[{textContent:'Greeting'}];
  const field={value:'my draft',isConnected:true,dispatchEvent:()=>edits++};
  const pane={querySelector:()=>({shadowRoot:{querySelector:()=>field}}),querySelectorAll:()=>messages};
  const root={querySelector:()=>({shadowRoot:pane}),querySelectorAll:()=>messages};
  const box=composer({contentDocument:{querySelector:()=>({shadowRoot:root})},contentWindow:{Event}});
  assert.equal(box.fill('speech'),false);
  assert.equal(field.value,'my draft');
  field.value='';
  assert.equal(box.fill('speech'),true);
  assert.equal(edits,1);
  assert.equal(box.sent(),false);
  field.value='';
  messages.push({textContent:'speech'});
  assert.equal(box.sent(),true);
  assert.equal(box.reply(),undefined);
  messages.push({textContent:'AI answer'});
  assert.equal(box.reply(),'AI answer');
});

test('device speech must not silently use a British voice', () => {
  const voices=[{name:'Samantha',lang:'en-GB'}];
  globalThis.window={speechSynthesis:{getVoices:()=>voices}};
  try {
    assert.equal(americanVoice(),undefined);
    voices.push({name:'Samantha',lang:'en-US'});
    assert.equal(americanVoice(),voices[1]);
  } finally {delete globalThis.window;}
});
