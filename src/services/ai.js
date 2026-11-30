export async function aiRequest(prompt, system='Ты помощник туриста. Ответ возвращай структурированно и на русском языке.') {
 const key=localStorage.getItem('trekplan_ai_key')||import.meta.env.VITE_AI_API_KEY
 const base=(localStorage.getItem('trekplan_ai_base')||import.meta.env.VITE_AI_BASE_URL||'https://openrouter.ai/api/v1').replace(/\/$/,'')
 const model=localStorage.getItem('trekplan_ai_model')||import.meta.env.VITE_AI_MODEL||'openai/gpt-4o-mini'
 if(!key) throw new Error('Сначала укажите API-токен в Настройках AI.')
 const response=await fetch(`${base}/chat/completions`,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},body:JSON.stringify({model,temperature:0.4,messages:[{role:'system',content:system},{role:'user',content:prompt}]})})
 if(!response.ok) throw new Error(`AI API: ${response.status} ${await response.text()}`)
 const data=await response.json()
 return data.choices?.[0]?.message?.content||''
}
export function extractJSON(text){
 const clean=String(text||'').replace(/```(?:json)?/gi,'').replace(/```/g,'').trim()
 // First try the whole response; then extract balanced JSON candidates so commentary after JSON is ignored.
 try{return JSON.parse(clean)}catch{}
 const candidates=[]
 for(let start=0;start<clean.length;start++){
  if(clean[start]!=='{'&&clean[start]!=='[')continue
  const opener=clean[start],closer=opener==='{'?'}':']';let depth=0,inString=false,escaped=false
  for(let i=start;i<clean.length;i++){
   const ch=clean[i]
   if(inString){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch==='"')inString=false;continue}
   if(ch==='"'){inString=true;continue}
   if(ch===opener)depth++
   if(ch===closer){depth--;if(depth===0){candidates.push(clean.slice(start,i+1));break}}
  }
 }
 for(const candidate of candidates){try{return JSON.parse(candidate)}catch{}}
 const preview=clean.slice(0,240).replace(/\s+/g,' ')
 throw new Error(`AI вернул некорректный JSON. Проверьте формат ответа или попробуйте ещё раз. Ответ: ${preview}`)
}
