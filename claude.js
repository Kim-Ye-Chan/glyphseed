// Claude로 가는 문. 화면은 어디서나 같고, 이 문이 어디에 이어져 있는지만 다르다: PC의 글씨앗(src/desk.py)이면 그 컴퓨터의 Claude Code, claude.ai 안이면 claude.ai, 둘 다 아니면 닫혀 있다(기본 AI).
// 휴대폰은 Claude Code를 부를 수 없어, 거기서만 로그인 단추가 claude.ai 안의 같은 글씨앗(PAGE)을 연다.
// 쓰는 사람의 계정과 사용 한도를 쓴다. 단추를 누를 때만 부른다. 이야기를 잇는 대화는 talk()으로, 한 번 묻는 것은 send()로 한다.
const CLAUDE=(()=>{const hosted=!!window.HOSTED,mine=!!window.DESK,head={'Content-Type':'application/json','X-Glyphseed':'1'},PAGE=!hosted&&!mine&&matchMedia('(pointer:coarse) and (hover:none)').matches?'https://claude.ai/artifact/HekFAovrrPYoYrGR9CuBMZ':'';let door=null,over=false,why='';
// 진짜 연결 통로가 나타날 때까지 기다린다. 화면의 요소도 window.claude라는 이름을 가질 수 있으므로 use가 있는지 본다
window.CLUSE=async n=>{for(let i=0;typeof window.claude?.use!='function';i++){if(i>50)return null;await new Promise(f=>setTimeout(f,200))}try{return await window.claude.use(n)||null}catch(e){return null}};
const WHY={not_granted:'Claude를 써도 된다고 허락해야 합니다. 페이지를 새로 열면 다시 물어봅니다',sampling_disabled:'이 계정에서는 Claude를 부를 수 없습니다',session_expired:'claude.ai에 다시 로그인해 주세요',rate_limited:'요청이 몰렸습니다. 잠시 뒤 다시 누르세요',refused:'Claude가 이 부탁은 들어줄 수 없다고 했습니다. 다르게 적어 보세요',invalid_json:'답의 형식이 맞지 않습니다. 다시 누르세요',empty_completion:'Claude가 답을 쓰지 못했습니다. 다르게 적어 보세요',prompt_too_large:'문자가 너무 커서 보내지 못했습니다',busy:'Claude가 다른 일을 하는 중입니다. 잠시 뒤 다시 누르세요',limit:'내 Claude 사용 한도를 다 썼습니다. 한도가 다시 차면 누르세요'},NO='Claude가 답하지 못했습니다. 잠시 뒤 다시 누르세요';
const json=t=>{const m=[...t.matchAll(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/g)].pop();try{return JSON.parse(m?m[1]:t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))}catch(e){throw Error(WHY.invalid_json)}};
const shape=o=>o.schema?o.text+'\n\n답은 아래 JSON Schema에 맞는 JSON 하나만 적어라. 다른 글은 적지 마라.\n'+JSON.stringify(o.schema):o.text;
// 이 컴퓨터의 Claude Code
const desk={async say(id,o,{signal,on}={}){let r;try{r=await fetch('claude',{method:'POST',headers:head,signal,body:JSON.stringify({talk:id,system:o.system,text:shape(o),images:o.images})})}catch(e){throw Error(NO)}if(!r.ok)throw Error(WHY[(await r.json().catch(()=>({}))).err]||NO);
 const R=r.body.pipeThrough(new TextDecoderStream).getReader();let b='',all='';for(;;){const{value,done}=await R.read();if(done)throw Error(NO);b+=value;let i;while((i=b.indexOf('\n'))>=0){const j=JSON.parse(b.slice(0,i));b=b.slice(i+1);if(j.part){all+=j.part;on?.(all)}if(j.err)throw Error(WHY[j.err]||NO);if('done'in j)return j.done}}},
 end:id=>fetch('claude',{method:'POST',headers:head,body:JSON.stringify({talk:id,end:true})}).catch(()=>{})};
const link=(async()=>{if(hosted){const s=await CLUSE('sample');if(s)door={async once(o,x={}){try{return await s.json(o.system+'\n\n'+shape(o),{signal:x.signal,cache:false,onText:t=>x.on?.(t.text)})}catch(e){throw Error(e?.reason=='usage_limit'?WHY.limit:WHY[e?.code]||NO)}}}}
 else if(mine)try{const r=await fetch('claude',{headers:head});if(r.ok){const j=await r.json();why=j.why||'';if(j.able)door={talk:true,async once(o,x){const id=crypto.randomUUID();try{return json(await desk.say(id,o,x))}finally{desk.end(id)}}}}}catch(e){}
 over=true})();
return{hosted,PAGE,mine:mine&&!hosted,link,able:()=>!!door,done:()=>over,why:()=>why,talks:()=>!!door?.talk,json,send:async(o,x)=>({answer:await door.once(o,x)}),
 talk(system){const id=crypto.randomUUID();let first=true;return{async say(text,images=[],x={}){const t=await desk.say(id,{text,images,...(first?{system}:{})},x);first=false;return t},end:()=>desk.end(id)}}}})();
