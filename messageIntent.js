// A small nearest-neighbor classifier for the offline practice path. Word and
// character features allow short or misspelled questions without network calls.
const examples = {
  reviews:['ask for feedback','get more google reviews','help me improve our online reputation','collect customer feedback','request a review','show me the text you send after a job','what do you send when a job is done','how to get more ratings'],
  booking:['how do i sign up','let me schedule a meeting','i want to make an appointment','meet nate','can we set up a time','lets get started','reserve a time','book a demo','i want to see your demo'],
  leads:['what if i am too busy to pick up','customers call while we are working','can you take messages overnight','can you help with missed calls','what happens if we miss a lead','can you get back to customers right away','can you cover weekends','do you take calls at night','can you answer after hours','available 24 hours','can you schedule jobs'],
  pricing:['how expensive is this','what is the fee','what do you charge','monthly rate','what does your service cost','how much would i pay','price per month','what are your prices'],
  follow:['help following up on estimates','chase quotes','follow up with leads','remind homeowners about a bid','what happens after i send an estimate','automate unsold proposals'],
  systems:['can you integrate with my software','does this work with my crm','do i keep my current number','can you connect to my calendar','do you support jobber','can you use servicetitan','can it sync with housecall pro','compatible with highlevel'],
  humans:['i want to talk to a real person','reach support','speak to a human','i want to talk to nate','existing customer help','reach someone on the team'],
  overview:['what do you do','how does this work','tell me about revolution ai','what can you do for my business','how does your service help me','what is revolutionai','who are you','are you real']
};
const tokens=text=>text.toLowerCase().replace(/['’]/g,'').match(/[a-z0-9]+/g)?.filter(t=>!['a','an','i','my','our','your','you','can','the','do','to','me','it','is','we','for','and','are','of','with'].includes(t))||[];
function vector(text){
  const features=new Map();
  for(const word of tokens(text)) {
    features.set(word,1.4);
    const padded='^'+word+'$';
    for(let i=0;i+3<=padded.length;i++)features.set(':'+padded.slice(i,i+3),0.58);
  }
  const norm=Math.hypot(...features.values())||1;
  return new Map([...features].map(([key,v])=>[key,v/norm]));
}
const trained=Object.entries(examples).flatMap(([label,phrases])=>phrases.map(text=>[label,vector(text)]));
export function classify(text){
  const query=vector(text);
  let score=0.48,result=null;
  for(const [label,model] of trained) {
    let similarity=0;
    for(const [key,v] of model) similarity+=v*(query.get(key)||0);
    if(similarity>score) {score=similarity;result=label}
  }
  return result;
}
