import { classify } from './messageIntent.js';
// Offline examples are labeled separately from live AI responses.
const trades=[
  [/hvac|heat|furnace|air condition|\bac\b/i,'HVAC','AC repair','Is the unit blowing warm air or has it stopped running?','It’s blowing warm air'],
  [/plumb|drain|sink|pipe|toilet/i,'plumbing','drain cleaning','Is the drain slow in just one room or throughout the house?','Just the kitchen'],
  [/roof|gutter|shingle/i,'roofing','roof repair','Are you seeing water inside, or would you like an estimate?','I need an estimate'],
  [/electri|charger|panel/i,'electrical','EV charger installation','Are you adding a new charger or replacing an existing one?','Adding a new charger'],
  [/remodel|kitchen remodel|bath|shower/i,'remodeling','bathroom remodel','Are you looking to update the whole room or one fixture?','The whole bathroom'],
  [/landscap|lawn|tree|yard/i,'landscaping','yard cleanup','Is this a one-time cleanup or regular service?','A one-time cleanup'],
  [/window|siding|door/i,'exterior remodeling','window installation','Are you replacing one window or several?','Several windows'],
  [/cleaning|cleaner|maid/i,'cleaning','cleaning visit','Would you like recurring service or a one-time clean?','Recurring service']
];
const options=['Try a practice call','Show me a review text','Book a free demo'];
const industries=['HVAC','Plumbing','Roofing','Electrical','Remodeling','Landscaping'];
export function guidedReply(messages) {
  const history=messages.filter(m=>m.role==='user').map(m=>m.content.toLowerCase());
  const now=history.at(-1);
  const intent=classify(now);
  const last=messages.at(-2)?.content||'';
  const tradeFor=s=>trades.find(t=>t[0].test(s));
  const trade=history.slice().reverse().map(tradeFor).find(Boolean);
  const [,type,job,question,answer]=trade||[null,'service','service visit','What kind of work do you need?','An estimate'];
  const match=/review|google|rating|stars?\b/;
  const practice=/call|receptionist|practice|role.?play|answer|after.hours|phone|demo call/;
  const topic=history.slice().reverse().find(s=>match.test(s)||practice.test(s)||/estimate|quote/.test(s))||'';
  const focus=intent==='reviews'?'reviews':intent==='follow'?'estimates':match.test(topic)?'reviews':practice.test(topic)?'calls':topic?'estimates':'calls';
  const say=(answer,choices=options)=>({answer,options:choices,focus});
  if(/^(stop|no thanks|bye|goodbye)\b/.test(now))return say('Thanks for trying Katie. You can close this demo at any time.',[]);
  if(/gas leak|fire\b|immediate danger|emergency/.test(now))return say('This is a demo and can’t send help. If there is immediate danger, contact local emergency services directly.',[]);
  if(intent==='systems'||/integrat|crm|keep.*number|existing.*number|current.*number|sync.*calendar|existing software|jobber|servicetitan/.test(now))return say('We’ll check your phone provider, calendar and software with you before recommending a setup. Bring the names of the tools you use to the demo.',['Book a free demo']);
  if(intent==='humans'||/human|support|\bperson\b|contact|cancel|reschedule/.test(now))return say('You can reach our team at support@revolutionai.pro. To try Katie by phone, select AI receptionist above.',[]);
  if(intent==='pricing'||/price|cost|pricing|charge\b|how much/.test(now))return say('The 30-minute demo is free. A quote depends on your call volume, the software you use and which tasks you want to automate.',['Book a free demo']);
  if(intent==='booking'||/book.*demo|appointment with|calendar|schedule.*demo|book me|need a demo|want a demo|schedule an appointment|available times|meet with/.test(now))return say('Choose the booking button below to see Nate’s live calendar for a free 30-minute Google Meet. Pick a time and complete the form to confirm.',[]);
  if(intent==='reviews' || match.test(now) || (match.test(topic)&&tradeFor(now))) {
    if(/only|reward|5.star|five.star|bad review|negative|fake|incentiv/.test(now))return say('Invite every eligible customer to share honest feedback. Don’t screen by satisfaction, offer rewards or request a particular rating.',['Show me a review text']);
    return say('After the '+job+', each eligible customer who opted in could get this text.\n\n“Hi Sam, thanks for choosing us for your '+job+'! Would you share your experience in an honest Google review?”\n\nYour direct Google link goes underneath. Your crew can move on to the next job.',trade?['Book a reviews demo','Try a practice call']:['Roofing','Plumbing','HVAC']);
  }
  if(intent==='leads'||/how.*book|how.*schedul|missed call|weekend|at night|after.hours/.test(now))return say('While you’re on a job, the receptionist can ask what the caller needs, check your service area and offer openings from your calendar. You set the rules for urgent calls.', ['Try a practice call','Book a free demo']);
  if(intent==='follow'||/estimate.*follow|follow.up|open quote/.test(now))return say('For an open quote, a follow-up might say “Hi Sam, do you have any questions about the estimate?” Reminders can stop as soon as the customer replies or books.');
  if(intent==='overview')return say('I’m Katie, RevolutionAI’s AI assistant. I can show how a receptionist handles a new lead, how booking works and how a finished job turns into a Google review request.');
  if(last.startsWith('Practice call')&&!practice.test(now)){
    if(/water inside|emergency|gas leak|fire\b|danger/.test(now))return say('This is only a demo. For immediate danger contact local emergency services directly. An urgent request could be flagged for a person.',[]);
    return say('“Got it. Would you prefer a morning or afternoon visit?”\n\nIn a real call Katie would check your calendar before offering available times.',['Morning','Afternoon']);
  }
  if(/morning|afternoon/.test(now))return say('That’s the end of the practice call. No visit was booked. Want to see how it would work with your calendar?', ['Book a free demo','Show me a review text']);
  if(tradeFor(now)||practice.test(now)||/^(yes|sure|ok|okay|let.s try|show me)\b/.test(now)){
    if(!trade)return say('Choose a trade and I’ll play the receptionist. You can answer as a customer.',industries);
    return say('Practice call · '+type+'\n\n“Thanks for calling! This is Katie, your AI receptionist. '+question+'”',[answer,'Show me a review text']);
  }
  return say('Try a guided example. Pick a trade for a practice call, see a sample Google review request or tap AI receptionist to call Katie directly.', ['HVAC','Plumbing','Roofing','Show me a review text']);
}
