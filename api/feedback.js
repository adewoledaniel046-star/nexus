// Logs only anonymous ratings (no problem text). View them in Vercel > Logs, search "FEEDBACK".
module.exports=async(req,res)=>{
  if(req.method!=="POST")return res.status(405).end();
  const b=req.body||{},s=(v,n)=>String(v||"").slice(0,n);
  console.log("FEEDBACK",JSON.stringify({t:new Date().toISOString(),helpful:!!b.helpful,machine:s(b.machine,40),severity:s(b.severity,30),confidence:s(b.confidence,10)}));
  res.status(204).end();
};
