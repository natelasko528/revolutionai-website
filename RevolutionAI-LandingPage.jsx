import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight, ArrowLeft, Mic, ArrowUpRight, Check, X, Menu, Play, Pause, Plus,
  PhoneMissed, PhoneCall, CalendarCheck,  Star, BarChart3, MessagesSquare,
  Wind, Droplets, Zap, Home, Hammer, Trees, CheckCircle2, Clock3, RotateCcw, Mail, Headphones,
} from "lucide-react";

const FORM_ID = "2aMmnobuUyI2iG1fB1v9";
const formURL = "https://api.leadconnectorhq.com/widget/form/" + FORM_ID;
const email = "support@revolutionai.pro";
const nav = [["Google reviews", "reviews"], ["Call examples", "how"], ["Calculator", "calculator"], ["FAQ", "faq"]];
const trades = [[Wind, "HVAC"], [Droplets, "Plumbing"], [Home, "Roofing"], [Zap, "Electrical"], [Hammer, "Remodeling"], [Trees, "Landscaping"]];
const CUES = [{"who": "Caller", "text": "Hi, our AC just quit. Can somebody come out today?", "start": 0.22, "end": 3.26}, {"who": "Agent", "text": "Oh, I’m sorry. Let’s see what’s open. What’s the address?", "start": 3.58, "end": 7.14}, {"who": "Caller", "text": "Fourteen twenty Oak Street.", "start": 7.46, "end": 8.88}, {"who": "Agent", "text": "Thanks! I have two to four this afternoon. Would that work for you?", "start": 9.2, "end": 12.77}, {"who": "Caller", "text": "Yes, that would be great.", "start": 13.09, "end": 14.43}, {"who": "Agent", "text": "Perfect, you’re booked! I’ll text you a confirmation right away.", "start": 14.75, "end": 18.29}];
function Brand() {
  return <a className="brand" href="/" aria-label="RevolutionAI home">
    <img src="/img/emblem.webp" width="47" height="47" alt="" />
    <span>Revolution<b>AI</b></span>
  </a>;
}

function DemoLink({small=false,focus,trade,children}) {
  const search=new URLSearchParams();
  if(focus) search.set("focus",focus);
  if(trades[trade]) search.set("trade",trades[trade][1]);
  return <a className={'action gold' + (small ? ' compact' : '')} href={"/book"+(search.size?"?"+search:"")}>
    {children || (small ? "Free demo" : "Book a free demo")} <ArrowUpRight size={20} strokeWidth={2.3} />
  </a>;
}

export function Header({back = false,talk}) {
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
        <button className="bar-voice" aria-label="Talk to Katie, our AI voice agent" onClick={talk}><Mic size={18}/></button>
        <DemoLink small />
        <button ref={toggle} className="menu-control" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </>}
    </div></header>
  </>;
}

// Peak envelope of the sample call, measured once to avoid decoding audio on initial load.
const peaks = [7, 31, 24, 26, 23, 22, 14, 25, 22, 19, 23, 18, 28, 21, 27, 8, 26, 21, 17, 29, 11, 23, 26, 27, 7, 3, 32, 18, 27, 13, 15, 3, 27, 11, 14, 22, 17, 29, 21, 20, 31, 29, 32, 17, 5, 25, 18, 26, 20, 25, 3, 26, 15, 6, 32, 5, 24, 17, 20, 23, 30, 27, 23, 7, 3];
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
      <div className="spread"><strong>Hear a sample call</strong><small>{time > 0 ? clock(time) : "0:19"}</small></div>
      <div className="wave" aria-hidden="true">
        {peaks.map((height,i) => <i key={i} className={i/peaks.length < time/18.649 ? "played" : ""} style={{height}} />)}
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

const examples = [
  ["Lakeview Heating","AC repair"],["Clearwater Plumbing","drain cleaning"],["North Shore Roofing","roof repair"],
  ["Bright Electric","panel upgrade"],["Oak & Stone","bathroom remodel"],["Lakeside Lawn","spring cleanup"]
];
const phone = "tel:+14142614582";
const demoTopics = {reviews:"Google reviews", calls:"Calls & booking", estimates:"Estimate follow-up", all:"Full walkthrough"};

function Hero({watch,talk}) {
  return <section className="hero" aria-labelledby="hero-heading">
    <div className="shell hero-main">
      <div className="pitch">
        <p className="kicker">AI for home service businesses</p>
        <h1 id="hero-heading">Book more jobs.<br/>Earn more<br/><span>Google reviews.</span></h1>
        <p className="intro">RevolutionAI answers calls, schedules appointments and asks for an honest Google review when the job is done.</p>
        <div className="actions">
          <DemoLink />
          <button className="action secondary" onClick={talk}><Mic size={18}/> Talk to Katie</button>
        </div>
        <div className="assurances"><span><Check size={17}/> 30 minutes</span><span><Check size={17}/> No obligation</span></div>
      </div>
      <button className="cover" onClick={watch} aria-label="Play the 30-second Google reviews video">
        <img src="/img/owner.webp" alt="" width="1672" height="941" fetchpriority="high"/>
        <span className="watch"><span className="play"><Play fill="currentColor" size={22}/></span><span><small>Watch the walkthrough</small><strong>From job to Google review</strong></span><b>0:30</b></span>
      </button>
    </div>
  </section>;
}

function ReviewDemo({watch,trade,choose}) {
  const [company,setCompany] = useState("");
  const [step,setStep] = useState(0);
  useEffect(()=>setStep(0),[trade]);
  const [business,job]=examples[trade];
  const name=company.trim()||business;
  return <>
    <div id="reviews" className="trade-band"><div className="shell trades" role="group" aria-label="Choose your trade for both examples">
      {trades.map(([Icon,label],i) => <button key={label} aria-pressed={trade===i} onClick={()=>{choose(i);setStep(0);document.getElementById("review-preview").scrollIntoView({block:"center"})}}><Icon strokeWidth={1.8} />{label}</button>)}
    </div></div>
    <section className="shell section two review-section">
      <div>
        <p className="kicker">Google review automation</p>
        <h2>How many jobs did you finish last month?</h2>
        <p className="hook">How many turned into Google reviews?</p>
        <p className="intro">Your crew marks a job complete. We send each eligible customer a personal thank-you and a direct link to your Google review page. They decide what to write and whether to post.</p>
        <p className="intro">Your team spends less time chasing reviews. The next homeowner sees what it’s like to hire you.</p>
        <button className="text-link" onClick={watch}><Play fill="currentColor" size={16}/> See how it works in 30 seconds</button>
      </div>
      <div className="review-preview" id="review-preview">
        <div className="spread"><h3>Try it with your business</h3><Star size={22}/></div>
        <div className="demo-fields">
          <label>Business name<input autoComplete="off" placeholder={business} value={company} maxLength={44} onChange={e=>{setCompany(e.target.value);setStep(0)}}/></label>
          <label>Trade<select value={trade} onChange={e=>{choose(+e.target.value);setStep(0)}}>{trades.map(([,t],i)=><option key={t} value={i}>{t}</option>)}</select></label>
        </div>
        <div className="review-card" aria-live="polite">
          {step===0 ? <>
            <div className="job-title"><CheckCircle2 size={21}/> {job[0].toUpperCase()+job.slice(1)} · Complete</div>
            <p>Hi Sam, thanks for choosing {name} for your {job}! Would you share an honest review of your experience on Google?</p>
            <button className="review-next" onClick={()=>setStep(1)}>Preview the review link <ArrowRight size={17}/></button>
          </> : <>
            <div className="job-title"><Star size={20}/> {name}</div>
            <div className="star-row" aria-hidden="true">{[1,2,3,4,5].map(i=><Star key={i} size={24}/>)}</div>
            <p>On Google, Sam picks a rating, writes about the {job} and decides whether to post.</p>
            <button className="review-next" onClick={()=>setStep(0)}><ArrowLeft size={17}/> Back to the text</button>
          </>}
        </div>
        <p className="legend">Sample only · Nothing is sent or posted</p>
        <DemoLink focus="reviews" trade={trade}>Book a reviews demo</DemoLink>
      </div>
    </section>
  </>;
}

function Movie({modal}) {
  const player=useRef();
  const [failed,setFailed]=useState(false);
  return <dialog ref={modal} className="movie" aria-label="Google reviews video" onClose={()=>player.current.pause()} onClick={e=>{if(e.target===modal.current) modal.current.close()}}>
    <div className="spread movie-head"><b>From job to Google review</b><button className="close-btn" aria-label="Close video" onClick={()=>modal.current.close()}><X/></button></div>
    <video ref={player} src="/google-reviews.mp4" controls playsInline preload="none" poster="/img/owner.webp" onError={()=>setFailed(true)}>
      <track kind="captions" src="/google-reviews.vtt" label="English" srcLang="en" default/>
    </video>
    <div className="movie-foot">
      {failed && <a href="/google-reviews.mp4" className="text-link">Open video file <ArrowUpRight size={16}/></a>}
      <details><summary>Read transcript <Plus size={18}/></summary><p>How many jobs did you finish last month? How many turned into Google reviews? With RevolutionAI, your crew marks a job complete. Your customer gets a personal thank-you text with a direct link to leave an honest Google review. They tap the link, write about the job, and choose whether to post. You spend less time chasing reviews. And the next homeowner can see what it’s like to hire you. Want to see it for your business? Get a free demo at RevolutionAI.pro.</p></details>
      <DemoLink focus="reviews">Book a reviews demo</DemoLink>
    </div>
  </dialog>;
}

function Katie({modal}) {
  const [state,setState]=useState("idle");
  const timer=useRef();
  useEffect(()=>()=>clearInterval(timer.current),[]);
  function launch() {
    clearInterval(timer.current);
    setState("loading");
    let script=document.getElementById("revolution-voice");
    if(!script) {
      script=document.createElement("script");
      script.id="revolution-voice";
      script.src="https://widgets.leadconnectorhq.com/loader.js";
      script.dataset.resourcesUrl="https://widgets.leadconnectorhq.com/chat-widget/loader.js";
      script.dataset.widgetId="6976c17e639c142ec5a07dbc";
      script.onerror=()=>{script.remove(); clearInterval(timer.current); setState("error")};
      document.body.appendChild(script);
    }
    let tries=0;
    timer.current=setInterval(()=>{
      const w=window.leadConnector?.chatWidget;
      if(document.querySelector("chat-widget") && w?.openWidget) {
        try {
          w.openWidget();
          setState("ready");
          clearInterval(timer.current);
          modal.current.close();
          return;
        } catch { /* Wait for the native widget to finish initializing. */ }
      }
      if(++tries>240) {clearInterval(timer.current);setState("error")}
    },250);
  }
  return <>
    <button className="voice-launcher" onClick={()=>{document.querySelector(".sample audio")?.pause();modal.current.showModal()}} aria-haspopup="dialog"><Mic size={19}/> Talk to Katie</button>
    <dialog ref={modal} aria-labelledby="voice-title" onClose={()=>{clearInterval(timer.current);setState(s=>s==="loading"?"idle":s)}} onClick={e=>{if(e.target===modal.current) modal.current.close()}}>
      <div className="dialog-body assistant">
        <div className="spread"><p className="kicker">RevolutionAI voice agent</p><button aria-label="Close voice options" className="close-btn" onClick={()=>modal.current.close()}><X/></button></div>
        <h2 id="voice-title">Talk to Katie</h2>
        <p>Ask our AI assistant about your business. Try asking one of these questions.</p>
        <div className="prompts">
          <p>“How would you ask for a Google review after a job?”</p>
          <p>“Can you answer calls while I’m on a roof?”</p>
          <p>“Can you book a demo for me this week?”</p>
        </div>
        <button className="action gold" disabled={state==="loading"} onClick={launch}><Mic size={19}/>{state==="loading"?"Opening voice chat…":"Start voice chat"}</button>
        <p className="fine" role="status">{state==="error"?"Voice chat didn’t open. Try again or call below.":"Choose Talk to Katie in the voice window and allow microphone access when prompted."}</p>
        <a className="action ink" href={phone}><PhoneCall size={18}/> Call (414) 261-4582</a>
        <a className="text-link" href="/book">Book a free demo <ArrowRight size={16}/></a>
      </div>
    </dialog>
  </>;
}

function VoiceSample({talk}) {
  return <section className="audio-strip"><div className="shell">
    <div><p className="kicker">AI receptionist</p><h2>Hear how a call sounds.</h2>
    <button className="text-link" onClick={talk}><Mic size={18}/> Talk to Katie yourself <ArrowRight size={17}/></button></div>
    <SampleCall/>
  </div></section>;
}

const scenarios = [
  {name:"HVAC", icon:Wind, title:"AC repair", time:"7:42 PM", question:"Hi! Sorry we missed your call. What can we help with?", issue:"Our AC quit. Can you get someone here tomorrow?", answer:"We can come by 8–10 AM or 2–4 PM. Which works better?", reply:"8–10 AM works. Thanks!", result:"AC repair booked", detail:"Tomorrow, 8–10 AM · Reminder scheduled"},
  {name:"Roofing", icon:Home, title:"Roof leak", time:"6:15 AM", question:"Thanks for calling! Do you need a repair or an estimate?", issue:"Our roof is leaking after the storm.", answer:"Is water still coming in? I can alert the crew lead right away.", reply:"Yes, it’s still dripping.", result:"Urgent call sent to the crew lead", detail:"Roof leak · Customer requested a call back"},
  {name:"Plumbing", icon:Droplets, title:"Slow drain", time:"5:26 PM", question:"Hi! Sorry we missed you. What’s going on?", issue:"The kitchen sink drains really slowly.", answer:"We have an opening tomorrow from 1–3 PM. Would that work?", reply:"Yes, please book it.", result:"Drain service booked", detail:"Tomorrow, 1–3 PM · Reminder scheduled"},
  {name:"Electrical",icon:Zap,time:"4:10 PM",question:"Thanks for calling. What project are you planning?",issue:"Can you install an EV charger in my garage?",answer:"We can start with a panel check. Is the garage attached?",reply:"Yes. Could someone call about the estimate?",result:"Estimate call requested",detail:"EV charger · Attached garage · Assigned to estimator"},
  {name:"Remodeling",icon:Hammer,time:"8:06 PM",question:"Sorry we missed you. Are you calling about an existing quote?",issue:"Yes, can we change the shower door on our quote?",answer:"I can ask your designer to review it. When is a good time to call?",reply:"After 3 tomorrow would be great.",result:"Quote follow-up scheduled",detail:"Shower door options · Tomorrow after 3 PM"},
  {name:"Landscaping",icon:Trees,time:"9:20 AM",question:"Thanks for calling. What would you like done?",issue:"We need a spring cleanup before our open house.",answer:"Our estimator has an opening Friday at 9. Would that work?",reply:"Yes, see you Friday.",result:"Yard walkthrough booked",detail:"Friday at 9 AM · Estimator notified"}
];

function Walkthrough({trade,choose}) {
  const s = scenarios.find(row=>row.name===trades[trade][1]);
  return <section id="how" className="shell section two how">
    <div className="narrative">
      <p className="kicker">Six missed-call examples</p>
      <h2>What happens when you can’t pick up?</h2>
      <ol className="steps">
        {[
          ["Your customer gets a reply", "A text goes out from your business number in seconds. An AI receptionist can also answer after hours."],
          ["The right questions get asked", "You decide which details to collect, when to offer a time, and which urgent calls go straight to your team."],
          ["Your calendar stays up to date", "Customers get a confirmation and a reminder. Your crew gets the job details, ready for the visit."],
        ].map(([title,desc],i)=><li key={title}><span>0{i+1}</span><div><h3>{title}</h3><p>{desc}</p></div></li>)}
      </ol>
      <DemoLink focus="calls" trade={trade}>See it for my business</DemoLink>
    </div>
    <div className="simulation" id="pains">
      <div className="selector" role="group" aria-label="Choose a text conversation">
        {scenarios.map(({name,icon:Icon},i)=><button key={name} aria-pressed={name===s.name} onClick={()=>choose(trades.findIndex(t=>t[1]===name))}><Icon size={17}/>{name}</button>)}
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
  [Star, "Google reviews & repeat jobs", "Send a direct Google review link after each eligible job and reconnect when it’s time for seasonal service."],
  [BarChart3, "Lead tracking", "See who called, who got a reply, and who booked. Track open opportunities in one place."]
];

function Services() {
  return <section className="section services" id="solutions"><div className="shell">
    <div className="services-head"><div><p className="kicker">Our services</p><h2>From the first call to the review.</h2></div>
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
      <DemoLink focus="calls" />
    </div>
  </div></section>;
}

const faqs = [
  ["Can I start with just Google reviews?", "Yes. We can start with your completed jobs, a thank-you message you approve, and your Google review link. On the demo we’ll check how your team closes out jobs and who can receive a text."],
  ["Do you guarantee five-star reviews?", "No. Every eligible customer gets the same invitation to share an honest experience, without incentives or screening. Customers choose their own words and rating."],
  ["What will I see on my demo?", "Pick the part of the job you want to improve. We’ll walk through a customer example, check what works with your current tools and give you a custom quote. The call takes 30 minutes."],
  ["What does it cost?", "Pricing depends on your call volume, the tools you use, and the parts of the job you want automated. We review those with you on a free 30-minute call, then give you a custom quote before you commit."],
  ["Can I keep my current number and CRM?", "We check your phone provider, calendar, and CRM during the free review. We’ll explain which connections work with your current setup and outline any changes before you decide."],
  ["How quickly can we get started?", "Setup typically takes 5–7 business days once we have access to your tools and your scheduling rules. We test the system with you and walk your team through it before launch."],
  ["What happens when a customer needs a person?", "You tell us which requests need a human, who should get the alert, and what to do after hours. Your team gets the details so the customer doesn’t have to start over."],
  ["Can I decide what the AI says?", "Yes. We write the messages and call flow with you, including how the assistant introduces itself, the questions it asks, and the jobs it can book. You can listen to a scripted example in the AI receptionist section."],
  ["Do I have to sign a long-term contract?", "No. The service is month to month. You can cancel anytime."],
];
function Questions({talk}) {
  return <section className="shell section two faq" id="faq">
    <div>
      <p className="kicker">FAQ</p><h2>Questions before you get started?</h2>
      <button className="text-link" onClick={talk}><Mic size={18}/> Ask Katie, our AI voice agent</button>
      <a className="text-link" href="/quote">Get a custom quote <ArrowRight size={16}/></a>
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

function weekdays() {
  const parts=new Intl.DateTimeFormat("en-US",{timeZone:"America/Chicago",month:"numeric",day:"numeric",year:"numeric"}).formatToParts(new Date());
  const values=Object.fromEntries(parts.map(p=>[p.type,+p.value]));
  const date=new Date(Date.UTC(values.year,values.month-1,values.day,18));
  const days=[];
  while(days.length<7) {
    date.setUTCDate(date.getUTCDate()+1);
    if(date.getUTCDay()!==0 && date.getUTCDay()!==6) days.push(date.toLocaleDateString("en-US",{timeZone:"America/Chicago",weekday:"short",month:"short",day:"numeric",year:"numeric"}));
  }
  return days;
}

const bookingURL="https://api.leadconnectorhq.com/widget/booking/efidPOmUpF891R2GMQ7p";

function LiveCalendar({focus,trade,onRequest}) {
  const [ready,setReady]=useState(false);
  const summary={
    reviews:"See the text your customers would receive after a job and how it links to your Google review page.",
    calls:"Walk through a missed call, the questions your AI receptionist asks and how a visit gets booked.",
    estimates:"See how to follow up on open estimates without chasing customers who already replied.",
    all:"Walk through a customer’s first call, a booked appointment and the Google review request after the job."
  };
  return <div className="shell scheduler">
    <div className="schedule-top">
      <div>
        <p className="kicker">30 minutes · Google Meet · Free</p>
        <h1>Book a demo with Nate.</h1>
        <p className="intro">{summary[focus]}</p>
      </div>
      <div className="calendar-options">
        <a className="text-link" target="_blank" rel="noopener noreferrer" href={bookingURL}>Open calendar in a new tab <ArrowUpRight size={17}/></a>
        <button className="text-link" onClick={onRequest}>Need another time? Request a call <ArrowRight size={17}/></button>
      </div>
    </div>
    <section className="live-calendar" aria-label="Live availability">
      <div className="calendar-title">
        <span><CalendarCheck size={19}/> {demoTopics[focus]}{trade && " · "+trade}</span>
        <span>Choose a time, then confirm your details.</span>
      </div>
      <div className="slot-holder">
        {!ready && <span className="loading-calendar" role="status">Loading Nate’s availability…</span>}
        <iframe src={bookingURL} title="Book a free demo with Nate" onLoad={()=>setReady(true)}/>
      </div>
    </section>
    <div className="calendar-support">
      <p>Your invite will say “30 Minute Automation Assessment.”</p>
      <a href={phone} className="text-link"><PhoneCall size={16}/> (414) 261-4582</a>
    </div>
  </div>;
}

export function Book() {
  const [request,setRequest]=useState(false);
  const [focus,setFocus]=useState("all");
  const [trade,setTrade]=useState("");
  const [days,setDays]=useState([]);
  const [day,setDay]=useState("First available");
  const [time,setTime]=useState("Flexible");
  const [details,setDetails]=useState(false);
  const panel=useRef();
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    const q=new URLSearchParams(location.search);
    if(Object.hasOwn(demoTopics,q.get("focus")))setFocus(q.get("focus"));
    if(trades.some(([,label])=>label===q.get("trade")))setTrade(q.get("trade"));
    setDays(weekdays());
    setRequest(q.get("mode")==="request");
  },[]);
  const note="Free 30-minute demo request — "+demoTopics[focus]+(trade?" ("+trade+")":"")+". Preferred day — "+day+". Time — "+time+" (Central). Please contact me to confirm.";
  const url=formURL+"?"+new URLSearchParams({multi_line_22kx:note});
  function next(step) {
    setLoading(true);
    setDetails(step);
    requestAnimationFrame(()=>{panel.current.focus({preventScroll:true});panel.current.scrollIntoView({block:"start"})});
  }
  return <div className="revolution">
    <Header back/>
    <main id="main" className="quote-page demo-page">
      {!request ? <LiveCalendar focus={focus} trade={trade} onRequest={()=>{setRequest(true);window.scrollTo(0,0)}}/> : <>
      <div className="shell two">
        <div className="quote-intro">
          <p className="kicker">Free 30-minute demo</p>
          <h1>Request another time.</h1>
          <button className="text-link phone-direct" onClick={()=>{setRequest(false);setDetails(false);window.scrollTo(0,0)}}><ArrowLeft size={18}/> Back to calendar</button>
          <p className="intro">Choose what you want to see and when you’d like to talk. We’ll contact you to confirm a time.</p>
          <ul>
            <li><CheckCircle2/> Preview a review request in your company’s voice.</li>
            <li><CheckCircle2/> Walk through a call, a booking or an open estimate.</li>
            <li><CheckCircle2/> Get a custom quote with no obligation.</li>
          </ul>
          <a href={phone} className="text-link phone-direct"><PhoneCall size={17}/> (414) 261-4582</a>
        </div>
        <section ref={panel} tabIndex="-1" className={details?"form-wrap":"planner"} aria-label="Demo request">
          {!details ? <>
            <p className="kicker">Step 1 of 2</p>
            <fieldset><legend>What should we show you?</legend>
              <div className="topics">{Object.entries(demoTopics).map(([key,text],i)=>{
                const Icon=[Star,PhoneCall,Clock3,CalendarCheck][i];
                return <button key={key} aria-pressed={focus===key} onClick={()=>setFocus(key)}><Icon size={20}/>{text}</button>;
              })}</div>
            </fieldset>
            <label>Preferred day<select value={day} onChange={e=>setDay(e.target.value)}><option>First available</option>{days.map(d=><option key={d}>{d}</option>)}<option>Another day</option></select></label>
            <label>Preferred time (Central)<select value={time} onChange={e=>setTime(e.target.value)}>{["Flexible","Morning","Afternoon","Early evening"].map(t=><option key={t}>{t}</option>)}</select></label>
            <button className="action gold" onClick={()=>next(true)}>Continue to contact details <ArrowRight size={18}/></button>
            <p className="legend">Your preference is a request. No time is reserved yet.</p>
          </> : <>
            <div className="form-title">
              <div className="spread"><span>Step 2 of 2</span><button onClick={()=>next(false)}>Edit preferences</button></div>
              <h2>Your contact details</h2>
              <p>{demoTopics[focus]}{trade&&" · "+trade} · {day} · {time} (Central)</p>
              <p>Use the quote button below to request your free demo and pricing. Only email and phone are required. Text consent is optional.</p>
              <a href={url} rel="noopener noreferrer" target="_blank">Open form in a new tab <ArrowUpRight size={14}/></a>
            </div>
            {loading && <p className="form-loading" role="status">Loading contact form…</p>}
            <iframe title="Request a demo and quote" src={url} onLoad={()=>setLoading(false)}/>
            <p className="form-support">Having trouble? <a href={'mailto:'+email+'?subject=Free%20demo&body='+encodeURIComponent(note)}>Email {email}</a></p>
          </>}
        </section>
      </div>
      </>}
    </main>
    <Footer/>
  </div>;
}


export default function RevolutionAILanding() {
  const [trade,setTrade]=useState(0);
  const movie=useRef(), voice=useRef();
  const talk=()=>{document.querySelector(".sample audio")?.pause();voice.current.showModal()};
  const watch=()=>{
    document.querySelector(".sample audio")?.pause();
    movie.current.showModal();
    const v=movie.current.querySelector("video");
    v.play().catch(()=>{ /* Controls and transcript remain available. */ });
  };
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
    function attribute(e) {
      const a=e.target.closest?.('a[href^="/book"],a[href^="/quote"]');
      if(!a || !tags.size) return;
      const url=new URL(a.href);
      tags.forEach((v,k)=>url.searchParams.set(k,v));
      a.href=url.href;
    }
    document.addEventListener("click",attribute,true);
    window.addEventListener('hashchange',handleAnchor);
    return () => {document.removeEventListener("click",attribute,true);window.removeEventListener("hashchange",handleAnchor)};
  },[]);
  return <div className="revolution">
    <Header talk={talk}/>
    <main id="main">
      <div id="top"><Hero watch={watch} talk={talk}/></div>
      <ReviewDemo watch={watch} trade={trade} choose={setTrade}/>
      <VoiceSample talk={talk}/>
      <Walkthrough trade={trade} choose={setTrade}/>
      <Services/>
      <Calculator/>
      <Questions talk={talk}/>
      <section className="closing">
        <div className="shell"><div>
          <p className="kicker">Free 30-minute demo</p>
          <h2>Bring one job. We’ll show you the follow-up.</h2>
          <p>Walk through the first call, the booked visit and the Google review request with our Milwaukee team. Get a quote built around your business.</p>
        </div><DemoLink/></div>
      </section>
    </main>
    <Movie modal={movie}/>
    <Katie modal={voice}/>
    <Footer/>
  </div>;
}
