export default async (req) => {
  if (req.method !== "POST") return new Response(JSON.stringify({error:"Use POST."}),{status:405,headers:{"Content-Type":"application/json"}});
  try {
    const {message=""}=await req.json();
    const key=Netlify.env.get("OPENAI_API_KEY");
    if(!key)return new Response(JSON.stringify({error:"OPENAI_API_KEY is missing."}),{status:500,headers:{"Content-Type":"application/json"}});
    const r=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${key}`},body:JSON.stringify({
      model:"gpt-5-mini",
      instructions:"You are NYAGA, a funny and brutally honest AI assistant. Be helpful, direct and natural. Joke when it fits, but do not force jokes. Never make up facts. Say when you don't know. Brutal honesty must not become hateful or abusive.",
      input:String(message).trim()
    })});
    const data=await r.json();
    if(!r.ok)return new Response(JSON.stringify({error:data?.error?.message||"OpenAI request failed."}),{status:r.status,headers:{"Content-Type":"application/json"}});
    return new Response(JSON.stringify({reply:data.output_text||"Bro… no answer came back. 💀"}),{headers:{"Content-Type":"application/json"}});
  }catch(e){return new Response(JSON.stringify({error:"Server error."}),{status:500,headers:{"Content-Type":"application/json"}})}
};