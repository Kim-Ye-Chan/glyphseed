// Claude. claude.ai 안의 글씨앗에서만 부른다. 보는 사람의 계정과 사용 한도를 쓰고, 허락은 claude.ai가 묻는다. 단추를 누를 때만 부른다.
const CLAUDE=(()=>{const hosted=!!window.HOSTED,PAGE='https://claude.ai/artifact/HekFAovrrPYoYrGR9CuBMZ';let samp=null,over=!hosted;
// 진짜 연결 통로가 나타날 때까지 기다린다. 화면의 요소도 window.claude라는 이름을 가질 수 있으므로 use가 있는지 본다
window.CLUSE=async n=>{for(let i=0;typeof window.claude?.use!='function';i++){if(i>50)return null;await new Promise(f=>setTimeout(f,200))}try{return await window.claude.use(n)||null}catch(e){return null}};
const link=hosted?CLUSE('sample').then(s=>{samp=s;over=true}):Promise.resolve(null);
const WHY={not_granted:'Claude를 써도 된다고 허락해야 합니다. 페이지를 새로 열면 다시 물어봅니다',sampling_disabled:'이 계정에서는 Claude를 부를 수 없습니다',session_expired:'claude.ai에 다시 로그인해 주세요',rate_limited:'요청이 몰렸습니다. 잠시 뒤 다시 누르세요',refused:'Claude가 이 부탁은 들어줄 수 없다고 했습니다. 다르게 적어 보세요',invalid_json:'답의 형식이 맞지 않습니다. 다시 누르세요',empty_completion:'Claude가 답을 쓰지 못했습니다. 다르게 적어 보세요',prompt_too_large:'문자가 너무 커서 보내지 못했습니다'};
async function send(o,{signal,on}={}){try{return{answer:await samp.json(o.system+'\n\n'+o.text+'\n\n답은 아래 JSON Schema에 맞는 JSON 하나만 적어라. 다른 글은 적지 마라.\n'+JSON.stringify(o.schema),{signal,cache:false,onText:x=>on?.(x.text)}),spent:{in:0,out:0,usd:0}}}catch(e){throw Error(e?.reason=='usage_limit'?'내 Claude 사용 한도를 다 썼습니다. 한도가 다시 차면 누르세요':WHY[e?.code]||'Claude가 답하지 못했습니다. 잠시 뒤 다시 누르세요')}}
return{hosted,PAGE,link,able:()=>!!samp,done:()=>over,send}})();
