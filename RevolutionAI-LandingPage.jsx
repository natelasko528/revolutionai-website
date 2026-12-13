import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight, ArrowLeft, ArrowDown, ArrowUpRight, Check, X, Menu, Play, Pause, Plus,
  PhoneMissed, PhoneCall, CalendarCheck, MessageSquare, Star, BarChart3, MessagesSquare,
  Wind, Droplets, Zap, Home, Hammer, Trees, CheckCircle2, Clock3, RotateCcw, Mail, Headphones,
} from "lucide-react";

const FORM_ID = "2aMmnobuUyI2iG1fB1v9";
const formURL = "https://api.leadconnectorhq.com/widget/form/" + FORM_ID;
const email = "support@revolutionai.pro";
const nav = [["How it works", "how"], ["Services", "solutions"], ["Calculator", "calculator"], ["FAQ", "faq"]];
const trades = [[Wind, "HVAC"], [Droplets, "Plumbing"], [Home, "Roofing"], [Zap, "Electrical"], [Hammer, "Remodeling"], [Trees, "Landscaping"]];
const CUES = [{"who": "Caller", "text": "Hi, um, my AC just quit and it's like ninety degrees in here.", "start": 0.3, "end": 5.38}, {"who": "Agent", "text": "Oh no, sorry about that. I can get a tech out to you today. What's the address?", "start": 5.7, "end": 10.58}, {"who": "Caller", "text": "It's 1420 Oak Street.", "start": 10.9, "end": 12.76}, {"who": "Agent", "text": "Got it, thanks. I have two to four this afternoon. Want me to book it?", "start": 13.08, "end": 16.42}, {"who": "Caller", "text": "Yes, please. That'd be great.", "start": 16.74, "end": 18.25}, {"who": "Agent", "text": "You're all set. You'll get a confirmation text in just a second.", "start": 18.57, "end": 21.49}];
function useChat() {
  const [state, setState] = useState("idle");
  useEffect(() => {
    if (state !== "loading") return;
    const id = setTimeout(() => setState("error"), 18000);
    return () => clearTimeout(id);
  }, [state]);
  const open = () => {
    if (state === "error") { window.location.href = "mailto:support@revolutionai.pro"; return; }
    const api = window.leadConnector && window.leadConnector.chatWidget;
    if (state === "ready") { try { api.openWidget(); } catch { setState("error"); } return; }
    if (state !== "idle") return;
    setState("loading");
    const sc = document.createElement("script");
    sc.src = "https://widgets.leadconnectorhq.com/loader.js";
    sc.setAttribute("data-resources-url", "https://widgets.leadconnectorhq.com/chat-widget/loader.js");
    sc.setAttribute("data-widget-id", "6976c17e639c142ec5a07dbc");
    sc.onerror = () => setState("error");
    sc.onload = () => {
      let n = 0;
      const timer = setInterval(() => {
        n += 1;
        const w = window.leadConnector && window.leadConnector.chatWidget;
        if (document.querySelector("chat-widget")) {
          try { if (w && w.openWidget) w.openWidget(); } catch (e) { /* widget opens on its own bubble */ }
          if (w && w.openWidget) { clearInterval(timer); setState("ready"); }
          else if (n > 60) { clearInterval(timer); setState("error"); }
        } else if (n > 60) { clearInterval(timer); setState("error"); }
      }, 250);
    };
    document.body.appendChild(sc);
  };
  return { state, open };
}

function Brand() {
  return <a className="brand" href="/" aria-label="RevolutionAI home">
    <img src="/img/emblem.webp" width="47" height="47" alt="" />
    <span>Revolution<b>AI</b></span>
  </a>;
}

function QuoteLink({ small = false }) {
  return <a className={'action gold' + (small ? ' compact' : '')} href="/quote">
    Get my free quote <ArrowUpRight size={20} strokeWidth={2.3} />
  </a>;
}

export function Header({back = false}) {
  const [open, setOpen] = useState(false);
  const toggle = useRef();
  useEffect(() => {
    if (!open) return;
    const escape = e => { if(e.key === 'Escape') { setOpen(false); toggle.current?.focus(); } };
    const outside = e => { if (!e.target.closest('.topbar')) setOpen(false); };
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="topbar"><div className="shell bar">
      <Brand />
      {back ? <a href="/" className="back"><ArrowLeft size={17}/> Back to home</a> : <>
        <nav id="menu" aria-label="Main" className={open ? 'shown' : ''}>
          {nav.map(([name, id]) => <a key={id} href={'#'+id} onClick={() => setOpen(false)}>{name}</a>)}
        </nav>
        <QuoteLink small />
        <button ref={toggle} className="menu-control" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </>}
    </div></header>
  </>;
}

// Peak envelope of the 22-second sample, measured once to avoid decoding audio on initial load.
const peaks = [5,20,3,23,27,3,26,26,27,22,4,9,19,23,21,7,22,19,20,26,17,3,30,29,23,20,4,3,22,27,3,19,3,27,24,20,6,18,18,14,13,29,30,21,18,21,32,24,19,22,4,20,18,20,26,3,27,27,28,22,20,13,3];
const clock = seconds => '0:' + String(Math.floor(seconds)).padStart(2, '0');
function SampleCall() {
  const audio = useRef();
  const transcript = useRef();
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  async function toggle() {
    if (!audio.current.paused) return audio.current.pause();
    try { await audio.current.play(); }
    catch(e) { if(e.name !== "AbortError") setError(true); }
  }
  return <div className="sample">
    <audio src="/audio/sample-call.mp3" ref={audio} preload="none"
      onPlaying={() => {setPlaying(true); setError(false);}} onPause={() => setPlaying(false)}
      onTimeUpdate={e => setTime(e.currentTarget.currentTime)} onEnded={() => setTime(0)} />
    <button className="play" type="button" onClick={toggle} aria-label={playing ? "Pause sample call" : "Play sample call"}>
      {playing ? <Pause fill="currentColor" size={20}/> : <Play fill="currentColor" size={20}/>}
    </button>
    <div className="sample-copy">
      <div className="spread"><strong>Hear a sample call</strong><small>{time > 0 ? clock(time) : "0:22"}</small></div>
      <div className="wave" aria-hidden="true">
        {peaks.map((height,i) => <i key={i} className={i/peaks.length < time/21.9167 ? "played" : ""} style={{height}} />)}
      </div>
      <div className="spread small"><span>{error ? "Audio unavailable" : "AI voice demo"}</span>
        <button onClick={() => transcript.current.showModal()}>Read transcript</button>
      </div>
    </div>
    <dialog ref={transcript} aria-labelledby="audio-title" onClick={e => {if(e.target === transcript.current) transcript.current.close()}}>
      <div className="dialog-body">
        <div className="spread"><p className="kicker">Sample call</p><button className="close-btn" aria-label="Close transcript" onClick={()=>transcript.current.close()}><X /></button></div>
        <h2 id="audio-title">An after-hours AC call</h2>
        <p className="sub">Scripted example using AI voices.</p>
        {CUES.map(line => <p key={line.start} className={'line' + (time >= line.start && time < line.end ? ' current' : '')}><strong>{line.who}</strong>{line.text}</p>)}
        <button onClick={toggle} className="action ink">{playing ? 'Pause' : 'Play sample call'} <Headphones size={18}/></button>
      </div>
    </dialog>
  </div>;
}

function Hero() {
  return <>
    <section className="hero" aria-labelledby="hero-heading">
      <picture className="hero-art" aria-hidden="true">
        <source media="(max-width: 740px)" srcSet="/img/technician-mobile.webp"/>
        <img src="/img/technician.webp" fetchpriority="high" alt="" width="1942" height="809" />
      </picture>
      <div className="shell hero-main">
        <div className="pitch">
          <p className="kicker">AI for home service businesses</p>
          <h1 id="hero-heading">Turn missed calls<br/>into <span>booked jobs.</span></h1>
          <p className="intro">While you’re on the job, RevolutionAI answers calls, follows up by text, and books appointments on your calendar.</p>
          <div className="actions">
            <QuoteLink />
            <a href="#how" className="action secondary">See how it works <ArrowDown size={18}/></a>
          </div>
          <div className="assurances"><span><Check size={17}/> No long-term contract</span><span><Check size={17}/> We set it up for you</span></div>
        </div>
        <SampleCall />
      </div>
    </section>
    <div className="trade-band"><div className="shell trades" role="group" aria-label="Industries we serve">
      {trades.map(([Icon,label]) => <span key={label}><Icon strokeWidth={1.8} />{label}</span>)}
    </div></div>
  </>;
}

const scenarios = [
  {name:"HVAC", icon:Wind, title:"AC repair", time:"7:42 PM", question:"Hi! Sorry we missed your call. What can we help with?", issue:"Our AC quit. Can you get someone here tomorrow?", answer:"We can come by 8–10 AM or 2–4 PM. Which works better?", reply:"8–10 AM works. Thanks!", result:"AC repair booked", detail:"Tomorrow, 8–10 AM · Reminder scheduled"},
  {name:"Roofing", icon:Home, title:"Roof leak", time:"6:15 AM", question:"Thanks for calling! Do you need a repair or an estimate?", issue:"Our roof is leaking after the storm.", answer:"Is water still coming in? I can alert the crew lead right away.", reply:"Yes, it’s still dripping.", result:"Urgent call sent to the crew lead", detail:"Roof leak · Customer requested a call back"},
  {name:"Plumbing", icon:Droplets, title:"Slow drain", time:"5:26 PM", question:"Hi! Sorry we missed you. What’s going on?", issue:"The kitchen sink drains really slowly.", answer:"We have an opening tomorrow from 1–3 PM. Would that work?", reply:"Yes, please book it.", result:"Drain service booked", detail:"Tomorrow, 1–3 PM · Reminder scheduled"}
];

function Walkthrough() {
  const [selected,setSelected] = useState(0);
  const s = scenarios[selected];
  return <section id="how" className="shell section two how">
    <div className="narrative">
      <p className="kicker">How it works</p>
      <h2>What happens when you can’t pick up?</h2>
      <ol className="steps">
        {[
          ["Your customer gets a reply", "A text goes out from your business number in seconds. An AI receptionist can also answer after hours."],
          ["The right questions get asked", "You decide which details to collect, when to offer a time, and which urgent calls go straight to your team."],
          ["Your calendar stays up to date", "Customers get a confirmation and a reminder. Your crew gets the job details, ready for the visit."],
        ].map(([title,desc],i)=><li key={title}><span>0{i+1}</span><div><h3>{title}</h3><p>{desc}</p></div></li>)}
      </ol>
      <a className="text-link" href="/quote">Get my free quote <ArrowRight size={18}/></a>
    </div>
    <div className="simulation" id="pains">
      <div className="selector" role="group" aria-label="Choose a text conversation">
        {scenarios.map(({name,icon:Icon},i)=><button key={name} aria-pressed={selected === i} onClick={()=>setSelected(i)}><Icon size={17}/>{name}</button>)}
      </div>
      <div className="thread" aria-live="polite" aria-atomic="true" key={s.name}>
        <div className="missed"><PhoneMissed size={16}/> Missed call · {s.time}</div>
        {[s.question,s.issue,s.answer,s.reply].map((message,i) => <p key={message} className={i%2 === 0 ? "sent" : "received"}><span className="sr-only">{i%2 === 0 ? "Business" : "Customer"} </span>{message}</p>)}
        <div className="booking"><CalendarCheck size={24}/><div><strong>{s.result}</strong><small>{s.detail}</small></div></div>
      </div>
      <p className="legend">Example conversation · Choose a trade to see another</p>
    </div>
  </section>;
}

const services = [
  [PhoneCall, "AI receptionist", "Answer overflow and after-hours calls. Collect the details your crew needs and flag urgent work."],
  [MessagesSquare, "Instant follow-up", "Text missed callers and respond to leads from your website, ads, and directories while they’re still looking."],
  [CalendarCheck, "Scheduling & reminders", "Offer open time slots, confirm the visit, and remind your customer before the crew heads out."],
  [Clock3, "Estimate follow-up", "Keep open estimates moving with timely check-ins. Stop the sequence when a lead books or opts out."],
  [Star, "Reviews & repeat jobs", "Ask for a review when a job is done and reconnect when it’s time for seasonal service."],
  [BarChart3, "Lead tracking", "See who called, who got a reply, and who booked. Track open opportunities in one place."]
];

function Services() {
  return <section className="section services" id="solutions"><div className="shell">
    <div className="services-head"><div><p className="kicker">Our services</p><h2>More than answering the phone.</h2></div>
      <p>Start with the work that’s falling through the cracks. We build, test, and manage the follow-up around your crew’s schedule.</p>
    </div>
    <div className="services-grid">
      {services.map(([Icon,title,desc])=><article key={title}><Icon size={29} strokeWidth={1.8}/><h3>{title}</h3><p>{desc}</p></article>)}
    </div>
  </div></section>;
}

const fields = [
  ["Missed sales calls per month", 20, 500, ""],
  ["Callers won back by a text", 20, 100, "%"],
  ["Recovered leads that become jobs", 25, 100, "%"],
  ["Average job value", 1200, 1000000, "$"]
];
const usd = new Intl.NumberFormat("en-US", {style:"currency",currency:"USD", maximumFractionDigits:0});

function Calculator() {
  const defaults = () => fields.map(([,v])=>String(v));
  const [inputs,setInputs] = useState(defaults);
  const [calls,reply,close,ticket] = inputs.map(Number);
  const jobs = calls * reply * close / 10000;
  const valid = inputs.every((v,i)=>v !== "" && +v >= 0 && +v <= fields[i][2] && (i!==0 || Number.isInteger(+v)));
  return <section id="calculator" className="section calculator"><div className="shell two">
    <div>
      <p className="kicker">Missed call calculator</p>
      <h2>What could those calls be worth?</h2>
      <p className="intro">Start with the calls you miss from people looking to hire. Estimate how many you’d win back with a text and how often those conversations turn into paid work.</p>
      <div className="calc-inputs">
        {fields.map(([label,_,max,unit],i)=><label key={label}>{label}
          <span className="field">{unit === "$" && unit}<input type="number" inputMode={i===0 ? "numeric" : "decimal"} min="0" max={max} step={i===0 ? "1" : "any"}
            aria-label={label + (unit ? ' ('+unit+')' : '')} value={inputs[i]} required
            onChange={e => setInputs(inputs.map((v,j)=> i===j ? e.target.value : v))}/>{unit === "%" && unit}</span>
        </label>)}
      </div>
      <button className="reset" onClick={()=>setInputs(defaults())}><RotateCcw size={14}/> Reset example</button>
    </div>
    <div className="projection">
      <p>Potential monthly revenue</p>
      <div aria-live="polite" aria-atomic="true">
        {valid ? <>
          <strong className={jobs*ticket >= 1000000 ? 'long-number' : ''}>{usd.format(jobs*ticket)}</strong>
          <p>{jobs.toLocaleString('en-US',{maximumFractionDigits:2})} additional {jobs === 1 ? 'job' : 'jobs'} per month on average</p>
        </> : <p className="warning">Enter all four values. Use 0–500 whole calls, 0–100% for each rate, and a job value up to $1,000,000.</p>}
      </div>
      <hr/>
      <p className="fine">Illustrative gross revenue before costs. The starting figures are examples. Your actual results will vary.</p>
      <QuoteLink />
    </div>
  </div></section>;
}

const faqs = [
  ["What does it cost?", "Pricing depends on your call volume, the tools you use, and the parts of the job you want automated. We review those with you on a free 30-minute call, then give you a custom quote before you commit."],
  ["Can I keep my current number and CRM?", "We check your phone provider, calendar, and CRM during the free review. We’ll explain which connections work with your current setup and outline any changes before you decide."],
  ["How quickly can we get started?", "Setup typically takes 5–7 business days once we have access to your tools and your scheduling rules. We test the system with you and walk your team through it before launch."],
  ["What happens when a customer needs a person?", "You tell us which requests need a human, who should get the alert, and what to do after hours. Your team gets the details so the customer doesn’t have to start over."],
  ["Can I decide what the AI says?", "Yes. We write the messages and call flow with you, including how the assistant introduces itself, the questions it asks, and the jobs it can book. You can listen to a scripted example at the top of this page."],
  ["Do I have to sign a long-term contract?", "No. The service is month to month. You can cancel anytime."],
];
function Questions() {
  const chat=useChat();
  return <section className="shell section two faq" id="faq">
    <div>
      <p className="kicker">FAQ</p><h2>Questions before you get started?</h2>
      <button className="text-link" disabled={chat.state==="loading"} onClick={chat.open}><MessageSquare size={18}/>{chat.state==="loading" ? "Opening chat…" : chat.state==="error" ? "Email us instead" : "Chat with us"}</button>
      {chat.state==="error" && <p role="status">Chat couldn’t load. Reach us at <a href={'mailto:'+email}>{email}</a>.</p>}
    </div>
    <div>{faqs.map(([question, answer]) => <details key={question}><summary>{question}<Plus size={20}/></summary><p>{answer}</p></details>)}</div>
  </section>;
}

export function Footer() {
  return <footer className="footer"><div className="shell">
    <div className="foot-top"><Brand/><a href={'mailto:'+email}>{email}</a></div>
    <div className="foot-base"><span>© {new Date().getFullYear()} RevolutionAI · Milwaukee, WI</span>
      <div><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Service</a></div>
    </div>
  </div></footer>;
}

export function Quote() {
  // LeadConnector can reparent its iframe while it loads. Keep a direct reference to our own label.
  const loadingLabel = useRef(null);
  return <div className="revolution">
    <Header back/>
    <main id="main" className="quote-page">
      <div className="shell two">
        <div className="quote-intro">
          <p className="kicker">Free 30-minute review</p>
          <h1>Get your free quote.</h1>
          <p className="intro">Tell us how to reach you. We’ll contact you to schedule a call and review how your team handles new leads.</p>
          <ul>
            <li><CheckCircle2/> Find out where calls and estimates go unanswered.</li>
            <li><CheckCircle2/> See how follow-up would work with your tools.</li>
            <li><CheckCircle2/> Get a revenue estimate and a price for your setup.</li>
          </ul>
          <p className="fine">No obligation. No long-term contract. You’ll work directly with our founder in Milwaukee, Wisconsin.</p>
          <a className="text-link" href={'mailto:'+email}><Mail size={18}/>{email}</a>
        </div>
        <section className="form-wrap" id="audit-form" aria-label="Quote request">
          <div className="form-title"><h2>Your contact details</h2>
            <p>Only email and phone are required. Both text consent boxes are optional.</p>
            <a href={formURL} rel="noopener noreferrer" target="_blank">Open form in a new tab <ArrowUpRight size={14}/></a>
          </div>
          <div className="form-slot">
          <div className="form-wait" aria-hidden="true" ref={loadingLabel}>Loading your form…</div>
          <iframe onLoad={() => loadingLabel.current?.setAttribute("hidden", "")} title="Request your free quote" src={formURL} id={'inline-'+FORM_ID}
            data-layout="{'id':'INLINE'}" data-trigger-type="alwaysShow" data-trigger-value=""
            data-activation-type="alwaysActivated" data-activation-value=""
            data-deactivation-type="neverDeactivate" data-deactivation-value=""
            data-form-name="Form 0" data-height="1280"
            data-layout-iframe-id={'inline-'+FORM_ID} data-form-id={FORM_ID} />
          </div>
          <p className="form-support">Having trouble? <a href={'mailto:'+email}>Email {email}</a></p>
        </section>
      </div>
    </main><Footer />
  </div>;
}

export default function RevolutionAILanding() {
  useEffect(()=>{
    function handleAnchor() {
      if (['#contact','#audit-form'].includes(location.hash)) location.replace('/quote' + location.search);
    }
    handleAnchor();
    // Carry only campaign tags between pages, without copying personal fields.
    const incoming = new URLSearchParams(location.search);
    const tags = new URLSearchParams();
    for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
      if (incoming.get(key)) tags.set(key, incoming.get(key).slice(0,200));
    }
    if (tags.size) document.querySelectorAll('a[href="/quote"]').forEach(a => { a.search = tags.toString(); });
    window.addEventListener('hashchange',handleAnchor);
    return () => window.removeEventListener('hashchange',handleAnchor);
  },[]);
  return <div className="revolution">
    <Header/>
    <main id="main">
      <div id="top"><Hero/></div>
      <Walkthrough/>
      <Services/>
      <Calculator/>
      <Questions/>
      <section className="closing">
        <div className="shell"><div>
          <p className="kicker">Free 30-minute review</p>
          <h2>Which calls are you missing?</h2>
          <p>On a free 30-minute call, we’ll review your lead flow, show you where a faster reply could help, and give you a custom quote.</p>
        </div><QuoteLink/></div>
      </section>
    </main>
    <Footer/>
  </div>;
}
