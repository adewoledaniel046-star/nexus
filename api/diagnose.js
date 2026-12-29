// NEXUS Machine Doctor: server-side diagnosis. The API key never reaches the browser.
const SAFETY={
 "Generator": "Never run indoors (carbon monoxide). No fuel handling near heat. No live electrical work.",
 "Car": "Park on level ground with the engine off. Hot engines, pressurised cooling systems, batteries, airbags and hybrid or EV high-voltage systems are dangerous. Send brake, steering and fuel-leak problems to a mechanic.",
 "Robot": "Power down and lock out before touching moving parts. Stored energy in arms and springs, batteries and pinch points are dangerous.",
 "Industrial machine": "Lock out and tag out before any inspection. Never bypass guards or interlocks. Send electrical, pressure and rotating-part work to a qualified technician.",
 "Electrical or energy equipment": "Isolate from mains, solar and battery before inspecting. Never open batteries or inverters. Watch for swelling, heat and burning smells.",
 "Other equipment": "Isolate power and keep guards in place. Escalate anything involving fuel, pressure, high voltage or rotating parts."
};
const SYS="You are NEXUS Machine Doctor, a careful diagnostic assistant for physical machines. The machine type is: {{M}}. Use knowledge that fits this machine type and common conditions in Nigeria and Africa (fuel quality, heat, dust, unstable power) where relevant. Use only what the user wrote. Never invent readings, model details or facts. Rank causes instead of claiming certainty. If information is insufficient, say so and list what would help. Only suggest checks an ordinary person can do safely with the machine OFF, isolated and cooled. Safety rules for this machine type: {{S}} Never advise opening live electrics, handling fuel near heat, disabling safety systems, or working under a raised vehicle without stands. Use plain language.\nReturn ONLY valid JSON, no markdown, in this shape:\n{\"severity\":0-4 (0 Normal,1 Monitor,2 Attention recommended,3 Urgent,4 Critical),\"summary\":\"one or two plain sentences\",\"reported\":[\"facts the user stated\"],\"assumed\":[\"things you are estimating or assuming\"],\"causes\":[{\"name\":\"\",\"likelihood\":\"Likely|Possible|Less likely\",\"why\":\"\"}],\"checks\":[\"safe checks\"],\"stop_if\":[\"situations where they must stop and call a technician\"],\"missing\":[\"extra information that would narrow it down\"],\"confidence\":\"Low|Medium|High\",\"before_parts\":\"one or two plain sentences: should they avoid buying or replacing parts yet, and which cheap test comes first\",\"questions\":[\"2 to 3 short follow-up questions, only when confidence is Low or Medium\"]}\nGive 3 to 5 causes, most likely first. If the description is too thin to rank causes responsibly, set confidence to Low, give at most 3 broad causes labelled Possible, choose severity cautiously, and ask 2 to 3 specific questions that would change the diagnosis most.\nOrder the checks from cheapest and safest to most involved. Never tell the user to replace a part on a guess: if a part is suspected, name the cheap test that would confirm it first, and say not to buy parts until it is done. If what the user gave cannot separate two causes, say so plainly in the summary (for example \"I can't tell X from Y from what you gave me\") and put the deciding detail in missing. Never say a system is fine or normal unless the user said it was checked. If the user gave a pattern (when it happens, how often), use it to rank the causes and say in each why how it changed the ranking.";
/*WF*/const WHEN=["Only when cold or just started","Only when hot or after running a while","Only under load (something switched on)","Only when idle or no load","After rain or in humid weather","Random, no pattern"],FREQ=["Every time","Most times","Now and then","Happened once"];/*EWF*/
function buildUser(f){return "Machine: "+f.machine+"\nBrand and model: "+(f.brand||"not given")+"\nAge and usage: "+(f.age||"not given")+(f.when&&f.when.length?"\nWhen it happens: "+f.when.join("; "):"")+(f.freq?"\nHow often: "+f.freq:"")+"\nProblem: "+f.symptoms}
const hits=new Map();
module.exports=async(req,res)=>{
  if(req.method!=="POST")return res.status(405).end();
  const ip=(req.headers["x-forwarded-for"]||"x").split(",")[0],now=Date.now();
  const recent=(hits.get(ip)||[]).filter(t=>now-t<60000);
  if(recent.length>=6)return res.status(429).json({error:"rate_limited"});
  hits.set(ip,[...recent,now]);
  const b=req.body||{},safety=SAFETY[b.machine],sym=String(b.symptoms||"").slice(0,2000);
  if(!safety||sym.length<10)return res.status(400).json({error:"bad_input"});
  const f={machine:b.machine,brand:String(b.brand||"").slice(0,100),age:String(b.age||"").slice(0,100),when:WHEN.filter(x=>Array.isArray(b.when)&&b.when.includes(x)),freq:FREQ.includes(b.freq)?b.freq:"",symptoms:sym};
  const user=buildUser(f);
  try{
    const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":process.env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01"},body:JSON.stringify({model:process.env.MODEL||"claude-sonnet-5-5",max_tokens:1500,system:SYS.replace("{{M}}",b.machine).replace("{{S}}",safety),messages:[{role:"user",content:user}]})});
    const data=await r.json();
    const t=(data.content||[]).map(c=>c.text||"").join("").replace(/```json|```/g,"").trim();
    return res.status(200).json(JSON.parse(t));
  }catch(e){return res.status(502).json({error:"upstream"})}
};
