import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, CalendarDays, Headphones, MessageCircle, MessagesSquare, Mic, Pause, PhoneCall, Play, RotateCcw, X } from 'lucide-react';
import { guidedReply } from './guidedReply.js';
import './katie.css';

const voiceWidgetId = '6976c17e639c142ec5a07dbc';
const shortcuts = ['Answer a call for my business', 'Show me a Google review text', 'How do you book jobs?'];
const avatar = '/img/katie.png';

function Portrait() {
  const [failed,fail] = useState(false);
  return <span className="kat-photo" aria-hidden="true">{failed ? <Headphones size={25}/> :
    <img src={avatar} referrerPolicy="no-referrer" alt="" width="56" height="56" onError={()=>fail(true)}/>}</span>;
}

function Voice({start,status,toChat}) {
  const audio=useRef(null);
  const [playing,play]=useState(false);
  const [broken,fail]=useState(false);
  const [time,tick]=useState(0);
  useEffect(()=>{
    const player=audio.current;
    return ()=>player.pause();
  },[]);
  const blocked=status==='error';
  const waiting=status==='loading';
  return <div className="kat-voice">
    {blocked ? <p className="kat-alert" role="alert">The browser call couldn’t connect. Call Katie directly or <button onClick={toChat}>try text chat</button>.</p> :
      <p>Try being the customer. Tell Katie what you need and hear how she handles the call.</p>}
    <blockquote>“My AC stopped working. How would you answer that call for my company?”</blockquote>
    <a className="action gold" href="tel:+14142614582" onClick={()=>audio.current.pause()}><PhoneCall size={18}/> Call (414) 261-4582</a>
    <button className="action ink" onClick={()=>{audio.current.pause();start()}} disabled={waiting}><Mic size={19}/>{waiting?'Opening voice chat…':blocked?'Retry browser call':'Start voice chat'}</button>
    <p className="kat-micro" role="status">{waiting?'Loading the voice agent. You can also call the number above.':'For browser calls, tap “Talk to Katie” and allow microphone access.'}</p>
    <audio ref={audio} src="/audio/sample-call.mp3" preload="none" onError={()=>fail(true)} onTimeUpdate={e=>tick(e.currentTarget.currentTime)} onPlay={()=>play(true)} onPause={()=>play(false)} onEnded={()=>{play(false);tick(0)}}/>
    {!broken && <button className="kat-preview" onClick={()=>playing ? audio.current.pause() : audio.current.play().catch(()=>fail(true))}>
      {playing?<Pause size={16}/>:<Play size={16}/>}
      <span>{playing?'Pause':'Hear'} a sample call</span><span>0:{String(Math.max(0,19-Math.floor(time))).padStart(2,'0')}</span>
    </button>}
  </div>;
}

function Chat({onTopic}) {
  const [thread,setThread]=useState([]);
  const [text,write]=useState('');
  const [mode,setMode]=useState('idle');
  const [suggestions,suggest]=useState(shortcuts);
  const chat=useRef(null),input=useRef(null),task=useRef(null);
  const busy=mode==='waiting';
  useEffect(()=>()=>task.current?.abort(),[]);
  useEffect(()=>{
    const log=chat.current;
    const last=log.querySelector('p:last-of-type');
    log.scrollTop=last && thread.length ? Math.min(log.scrollHeight-log.clientHeight,last.getBoundingClientRect().top-log.getBoundingClientRect().top+log.scrollTop-10) : 0;
  },[thread,mode]);
  function reset(){
    task.current?.abort();
    setThread([]); suggest(shortcuts); setMode('idle'); write(''); onTopic('calls');
  }
  async function send(message) {
    const content=message.trim();
    if(!content || busy || content.length>360) return;
    const messages=[...thread.slice(-38),{role:'user',content}];
    const topic=guidedReply(messages);
    onTopic(topic.focus);
    setThread(messages);
    setMode('waiting');
    write('');
    const controller=new AbortController();
    task.current=controller;
    const timeout=setTimeout(()=>controller.abort('timeout'),11500);
    let reply;
    try {
      if(location.protocol==='file:')throw new Error('Local demo');
      const result=await fetch('/api/katie',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:messages.slice(-9).map(({role,content})=>({role,content}))}),signal:controller.signal});
      if(result.ok && result.headers.get('content-type')?.includes('application/json')) {
        const json=await result.json();
        if(typeof json.reply==='string' && json.reply.trim()) reply=json.reply;
      }
    } catch { /* Offer a labeled example from the site when live AI isn't available. */ }
    finally {clearTimeout(timeout)}
    if(controller.signal.aborted && controller.signal.reason!=='timeout')return;
    setThread([...messages,{role:'assistant',content:reply || topic.answer,example:!reply}]);
    setMode(reply?'connected':'guided');
    suggest(reply?[]:topic.options);
  }
  return <>
    <div className="kat-log" ref={chat} role="log" aria-label="Conversation with Katie" aria-live="polite">
      <p className="kat-answer">Hi, I’m Katie, RevolutionAI’s AI assistant. Tell me your trade and I’ll show you how I’d answer your next call.</p>
      {thread.map(({role,content,example},idx)=><p key={idx} className={role==='user'?'kat-request':'kat-answer'}>
        {example && <small>Guided demo · on this device</small>}{content}
      </p>)}
      {busy ? <p className="kat-wait" role="status">Getting a reply…</p> :
        <div className="kat-choices">{suggestions.map(q=><button key={q} onClick={()=>send(q)}>{q}</button>)}</div>}
    </div>
    <form className="kat-compose" onSubmit={e=>{e.preventDefault();send(text);input.current.focus()}}>
      <div className="kat-input">
        <input ref={input} maxLength={360} value={text} onChange={e=>write(e.target.value)} autoComplete="off" aria-label="Message Katie" placeholder="Ask Katie a question…" />
        <button disabled={busy||!text.trim()} aria-label="Send message"><ArrowUp size={20}/></button>
      </div>
      <div className="kat-micro"><span>AI chat · Skip personal info. <a href="/privacy">Privacy</a></span>
        {thread.length>0 && <button type="button" onClick={reset} aria-label="Clear conversation"><RotateCcw size={14}/> Reset</button>}
      </div>
    </form>
  </>;
}

// Only load the established voice-only widget. The shared HighLevel chat route
// belongs to another business. Text never passes through that route.
function usePhone(showFailure,hidePanel) {
  const [status,setStatus]=useState('idle');
  const timer=useRef();
  function stop() {
    clearInterval(timer.current);
    document.body.classList.remove('kat-native');
    setStatus('idle');
  }
  useEffect(()=>()=>clearInterval(timer.current),[]);
  function start() {
    clearInterval(timer.current);
    setStatus('loading');
    let script=document.getElementById('revolution-voice');
    if(!script) {
      script=document.createElement('script');
      script.id='revolution-voice';
      script.src='https://widgets.leadconnectorhq.com/loader.js';
      script.dataset.resourcesUrl='https://widgets.leadconnectorhq.com/chat-widget/loader.js';
      script.dataset.widgetId=voiceWidgetId;
      script.onerror=()=>{script.remove();clearInterval(timer.current);setStatus('error')};
      document.body.appendChild(script);
    }
    const began=Date.now();
    let opened=0,visible=false;
    function fail() {
      stop();
      window.leadConnector?.chatWidget?.closeWidget?.();
      setStatus('error');
      showFailure();
    }
    timer.current=setInterval(()=>{
      const widget=window.leadConnector?.chatWidget;
      const root=document.querySelector('chat-widget')?.shadowRoot;
      if(!opened && root && widget?.openWidget) {
        try {
          document.body.classList.add('kat-native');
          widget.openWidget();
          opened=Date.now();
        } catch { /* The native element is still initializing. */ }
      }
      if(opened){
        const toggle=root?.getElementById('lc_text-widget--btn');
        const active=toggle?.getAttribute('aria-label')?.includes('close');
        if(active && !visible){
          visible=true;
          hidePanel();
          setStatus('active');
        }
        // Only read widget state and the error notice, never conversation text.
        const notice=root?.querySelector('voice-call-error-banner')?.shadowRoot?.textContent||'';
        if(/unable to take voice calls|microphone access (?:is |was )?denied|unable to access your microphone/i.test(notice)) return fail();
        if(visible && !active) return stop();
      }
      if(!visible && Date.now()-began>60000) fail();
    },250);
  }
  return {start,stop,status};
}

const Katie=forwardRef(function Katie({path},ref) {
  const modal=useRef(null),anchor=useRef(null);
  const [view,choose]=useState('chat');
  const [focus,topic]=useState('calls');
  const [compact,shrink]=useState(false);
  const onForm=path==='/book'||path==='/quote';
  const {start,stop,status}=usePhone(()=>open('voice'),()=>modal.current.close());
  function open(next) {
    document.querySelector('.sample audio')?.pause();
    choose(next);
    if(status==='active' && next==='voice' && !modal.current.open && document.body.classList.contains('kat-native'))return;
    if(!modal.current.open)modal.current.showModal();
  }
  useImperativeHandle(ref,()=>({openVoice:()=>open('voice')}));
  useEffect(()=>{
    const bubble=anchor.current;
    let frame;
    function position() {
      frame=0;
      shrink(window.scrollY>90);
      if(onForm) return;
      // Keep the floating control off the video controls, selectors and CTAs.
      const {height,width}=bubble.getBoundingClientRect();
      if(!width) return;
      const right=window.innerWidth-parseFloat(getComputedStyle(bubble).right);
      const bottom=window.innerHeight-parseFloat(getComputedStyle(bubble).bottom);
      const boxes=Array.from(document.querySelectorAll('main button:not(.cover), main .watch, main a, main input, main select, main summary, footer a'))
        .map(el=>el.getBoundingClientRect()).filter(r=>r.right>right-width-9 && r.top<bottom+8 && r.bottom>bottom-245)
        .sort((a,b)=>b.bottom-a.bottom);
      let edge=bottom;
      for(const r of boxes) if(r.bottom>edge-height-8 && r.top<edge+8) edge=r.top-10;
      bubble.style.setProperty('--lift',Math.min(bottom-edge,Math.max(0,bottom-height-78),215)+'px');
    }
    const update=()=>{if(!frame)frame=requestAnimationFrame(position)};
    const resize=new ResizeObserver(update);
    resize.observe(bubble);
    resize.observe(document.body);
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',update);
    update();
    return ()=>{
      resize.disconnect(); cancelAnimationFrame(frame);
      window.removeEventListener('scroll',update);
      window.removeEventListener('resize',update);
    };
  },[onForm]);
  function switchView(next) {
    if(status==='loading')stop();
    choose(next);
  }
  const dismiss=()=>{
    if(status==='loading')stop();
    modal.current.close();
  };
  const isVoice=view==='voice';
  const goBook=path==='/book';
  return <>
    <button ref={anchor} className={'kat-launch'+(compact || onForm?' kat-small':'')+(onForm?' kat-form':'')} aria-haspopup="dialog" aria-label="Try Katie, AI receptionist and text chat" onClick={()=>open('chat')}>
      <span className="kat-tag"><strong>Try Katie</strong><span>Voice + chat</span></span>
      <Portrait/><span className="kat-badge"><MessageCircle size={16} fill="currentColor"/></span>
    </button>
    <dialog ref={modal} className="kat-panel" onClose={()=>modal.current?.querySelector('audio')?.pause()} aria-label="Katie, RevolutionAI assistant" onCancel={()=>{if(status==='loading')stop()}} onClick={e=>{if(e.target===modal.current)dismiss()}}>
      <div className="kat-inner">
        <div className="kat-head">
          <Portrait/><div><strong>Katie</strong><span>RevolutionAI assistant</span></div>
          <button className="kat-close" onClick={dismiss} aria-label="Close Katie"><X size={20}/></button>
        </div>
        <div className="kat-tabs" role="group" aria-label="Try Katie">
          <button aria-pressed={!isVoice} onClick={()=>switchView('chat')}><MessagesSquare size={17}/>AI chat</button>
          <button aria-pressed={isVoice} onClick={()=>switchView('voice')}><Mic size={17}/>AI receptionist</button>
        </div>
        <div className="kat-chat" hidden={isVoice}><Chat onTopic={topic}/></div>
        {isVoice && <Voice start={start} status={status} toChat={()=>switchView('chat')}/>}
        {goBook ? <button className="kat-book" onClick={dismiss}><CalendarDays size={17}/>Back to booking</button> :
          <a className="kat-book" href={'/book?focus='+(isVoice?'calls':focus)}><CalendarDays size={17}/>Book a free demo <ArrowUpRight size={16}/></a>}
      </div>
    </dialog>
  </>;
});
export default Katie;
