import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Headphones, MessageCircle, MessagesSquare, Mic, MicOff, PhoneOff, X } from 'lucide-react';
import { americanVoice, callState, composer, prepare, talkButton } from './katieWidget.js';
import './katie.css';

const avatar = '/img/katie.png';

function Portrait() {
  const [failed,fail] = useState(false);
  return <span className="kat-photo" aria-hidden="true">{failed ? <Headphones size={25}/> :
    <img src={avatar} referrerPolicy="no-referrer" alt="" width="56" height="56" onError={()=>fail(true)}/>}</span>;
}

function useChannel(voice) {
  const frame = useRef(null);
  const [revision,reload] = useState(0);
  const [state,set] = useState('loading');
  function reset() { set('loading'); reload(n=>n+1); }
  useEffect(()=>{
    let timer;
    const expires = Date.now()+45000;
    function check() {
      if (prepare(frame.current,voice)) return set('ready');
      if (Date.now()>expires) return set('failed');
      timer=setTimeout(check,150);
    }
    check();
    return ()=>clearTimeout(timer);
  },[voice,revision]);
  return {frame,revision,state,reset};
}

const faults = {
  blocked:'Microphone access is off. Allow it in your browser’s site settings and try again.',
  missing:'No microphone is available. Check your device or switch to text chat.',
  error:'The voice connection didn’t go through.',
  timeout:'Katie couldn’t connect. Try again or use text chat.',
  unclear:'I couldn’t hear that. Check your microphone and try again.',
  draft:'Finish your message in text chat before using device voice.',
  reply:'Check text chat for the conversation before trying again.',
  ended:'Voice chat ended.'
};
const labels = {permission:'Allow microphone access to talk with Katie.', connecting:'Connecting to Katie…',
  listening:'Listening…',thinking:'Waiting for Katie’s reply…',speaking:'Katie is speaking'};

const Katie=forwardRef(function Katie({path},ref) {
  const modal=useRef(null),anchor=useRef(null),session=useRef(null);
  const text=useChannel(false), voice=useChannel(true);
  const [view,choose]=useState('text');
  const [status,setStatus]=useState('idle');
  const [compact,shrink]=useState(false);
  const [deviceVoice,allowDevice]=useState(false);
  const [transcript,show]=useState('');
  const [restore,keep]=useState('');
  const reviewing=status==='review';
  useEffect(()=>{
    if (text.state!=='ready' || !restore) return;
    if (composer(text.frame.current)?.fill(restore,modal.current.open && view==='text')) keep('');
  },[text.state,restore,view]);

  const onForm=path==='/book'||path==='/quote';
  const isVoice=view==='voice';
  const active=status==='active';

  useEffect(()=>{
    const available=()=>allowDevice(!!((window.SpeechRecognition||window.webkitSpeechRecognition) && americanVoice()));
    available();
    window.speechSynthesis?.addEventListener?.('voiceschanged',available);
    return ()=>{
      window.speechSynthesis?.removeEventListener?.('voiceschanged',available);
      session.current?.abort();
    };
  },[]);

  function stop(result='idle') {
    const current=session.current;
    session.current=null;
    current?.abort();
    // Destroy the browsing context on hangup, including a late provider response.
    if (current?.dialed) voice.reset();
    setStatus(result);
  }

  function start() {
    stop();
    show('');
    const control=new AbortController();
    session.current=control;
    if (!navigator.mediaDevices?.getUserMedia) return stop('missing');
    setStatus('permission');
    // Request permission from the originating tap even on a cold page load.
    // The provider owns the actual audio stream once the visitor grants access.
    const timeout=setTimeout(()=>stop('timeout'),25000);
    control.signal.addEventListener('abort',()=>clearTimeout(timeout));
    navigator.mediaDevices.getUserMedia({audio:true}).then(stream=>{
      stream.getTracks().forEach(track=>track.stop());
      if (!control.signal.aborted) {clearTimeout(timeout);setStatus('connecting');}
    },err=>{
      if (!control.signal.aborted) stop(err.name==='NotAllowedError'?'blocked':'missing');
    });
  }

  useEffect(()=>{
    const control=session.current;
    if (!control || !['connecting','active'].includes(status)) return;
    const expires=Date.now()+18000;
    let timer;
    function check() {
      if (control.signal.aborted) return;
      const frame=voice.frame.current;
      if (voice.state==='failed') return stop('error');
      if (voice.state==='ready' && !control.dialed) {
        const button=talkButton(frame);
        if (button && !button.disabled) { control.dialed=true;button.click(); }
      }
      const state=callState(frame);
      if (state==='error') return stop('error');
      if (state==='active' && !active) return setStatus('active');
      if (active && state!=='active' && talkButton(frame)?.getBoundingClientRect().height) return stop('ended');
      if (!active && Date.now()>expires) return stop('timeout');
      timer=setTimeout(check,160);
    }
    check();
    return ()=>clearTimeout(timer);
  },[status,voice.state]);

  function startDevice() {
    const speech=americanVoice(), box=composer(text.frame.current);
    if (!speech||!box) return stop('error');
    stop();show('');
    const control=new AbortController(), {signal}=control;
    session.current=control;
    const rec=new (window.SpeechRecognition||window.webkitSpeechRecognition)();
    rec.lang='en-US';
    let timer, heard=false;
    signal.addEventListener('abort',()=>{
      clearTimeout(timer);rec.abort();window.speechSynthesis.cancel();
    });
    setStatus('listening');
    rec.onerror=e=>{if(!signal.aborted)stop(e.error==='not-allowed'?'blocked':'unclear')};
    rec.onend=()=>{if(!heard&&!signal.aborted)stop('unclear')};
    rec.onresult=e=>{
      if (signal.aborted || heard) return;
      const question=e.results[0][0].transcript.trim();
      if(!question) return stop('unclear');
      heard=true;
      clearTimeout(timer);
      if(!box.fill(question)) return stop('draft');
      setStatus('review');
      let limit;
      function listenForReply() {
        if(signal.aborted) return;
        if (!limit && box.sent()) {
          limit=Date.now()+35000;
          setStatus('thinking');
        }
        const reply=box.reply();
        if(!reply) {
          if(limit && Date.now()>limit) return stop('reply');
          timer=setTimeout(listenForReply,250);
          return;
        }
        show(reply);setStatus('speaking');
        const line=new SpeechSynthesisUtterance(reply);
        line.lang='en-US';line.voice=speech;
        line.onend=()=>{if(!signal.aborted)stop('ended')};
        line.onerror=()=>{if(!signal.aborted)stop('reply')};
        window.speechSynthesis.speak(line);
        timer=setTimeout(()=>stop('ended'),60000);
      }
      listenForReply();
    };
    timer=setTimeout(()=>stop('unclear'),20000);
    try { rec.start(); } catch { stop('error'); }
  }
  function open(next) {
    document.querySelector('.sample audio')?.pause();
    if (!modal.current.open) modal.current.showModal();
    else if (next===view) return;
    choose(next);
    if (next==='voice') start(); else stop();
  }
  const dismiss=()=>{stop();modal.current.close()};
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
  const failed=faults[status];
  const deviceRetry=deviceVoice && text.state==='ready' && ['error','timeout','unclear','ended'].includes(status);
  return <>
    <button ref={anchor} className={'kat-launch'+(compact || onForm?' kat-small':'')+(onForm?' kat-form':'')} aria-haspopup="dialog" aria-label="Chat with Katie by text or voice" onClick={()=>open('text')}>
      <span className="kat-tag"><strong>Chat with Katie</strong><span>AI text &amp; voice</span></span>
      <Portrait/><span className="kat-badge"><MessageCircle size={16} fill="currentColor"/></span>
    </button>
    <dialog ref={modal} className="kat-panel" aria-label="Katie, RevolutionAI assistant" onCancel={()=>stop()} onClick={e=>{if(e.target===modal.current)dismiss()}}>
      <div className="kat-inner">
        <div className="kat-head">
          <Portrait/><div><strong>Katie</strong><span>RevolutionAI assistant</span></div>
          <button className="kat-close" onClick={dismiss} aria-label="Close Katie"><X size={21}/></button>
        </div>
        <div className="kat-tabs" role="group" aria-label="Chat mode">
          <button aria-pressed={!isVoice} onClick={()=>open('text')}><MessagesSquare size={18}/>Text chat</button>
          <button aria-pressed={isVoice} onClick={()=>open('voice')}><Mic size={18}/>Voice chat</button>
        </div>
        {reviewing && <p className="kat-hint" role="status">Check your words, then tap send. Katie will reply out loud.</p>}
        <div className="kat-body">
          <iframe key={'text'+text.revision} ref={text.frame} title="Katie text chat" src="/katie-text.html" allow="microphone 'none'; camera 'none'" aria-hidden={(isVoice && !reviewing) || text.state!=='ready'} />
          <iframe key={'voice'+voice.revision} ref={voice.frame} title="Katie voice chat" src="/katie-voice.html" allow="microphone 'self'; autoplay 'self'; camera 'none'" aria-hidden={!isVoice || !active} className={isVoice && status==='connecting'?'kat-dialing':''} />
          {!isVoice && text.state!=='ready' && <div className="kat-center" role="status">
            {text.state==='failed'?<><p>Text chat couldn’t connect.</p><button onClick={text.reset}>Retry text chat</button></>:<>
              <MessagesSquare size={32}/><p>What would you like to ask Katie?</p>
              <span>Start typing while chat connects.</span>
            </>}
            <input className="kat-draft" aria-label="Draft a message" placeholder="Type a message" maxLength={360} value={restore} onChange={e=>keep(e.target.value)}/>
          </div>}
          {isVoice && !active && !reviewing && <div className="kat-center" role="status">
            <div className={'kat-orb'+(!failed?' kat-live':'')}>{failed && status!=='ended'?<MicOff size={31}/>:<Mic size={32}/>}</div>
            <p>{failed||labels[status]}</p>
            {transcript && <span>{transcript}</span>}
            {failed ? <>
              {deviceRetry && <span>Your browser can use device speech with Katie’s text chat.</span>}
              <button onClick={deviceRetry?startDevice:()=>{if(voice.state==='failed')voice.reset();start()}}><Mic size={17}/>{deviceRetry?'Use device voice':status==='ended'?'Talk again':'Retry voice chat'}</button>
            </>:<button className="kat-hangup" onClick={()=>stop('ended')}><PhoneOff size={18}/>End voice chat</button>}
          </div>}
        </div>
      </div>
    </dialog>
  </>;
});
export default Katie;
