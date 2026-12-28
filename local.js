// 편집기의 요청을 서버 대신 이 브라우저 안의 파이썬(worker.js)으로 보낸다.
addEventListener('error',e=>{window.OOPS??=e.message});
(()=>{const w=new Worker('worker.js',{type:'module'}),wait=new Map();let n=0;
const ask=(op,q)=>new Promise(f=>{wait.set(++n,f);w.postMessage([n,op,q])}),box=()=>document.getElementById('boot');
w.onmessage=e=>{const[i,ok,r]=e.data;if(i==='step'){const b=box();if(b)b.querySelector('p').textContent=ok;return}if(i==='note'){say(ok);return}if(i==='ready'){const b=box();if(!window.UP&&b)b.className='fail',b.querySelector('p').textContent='화면을 열지 못했습니다. 페이지를 새로 열어 주세요.'+(window.OOPS?' ('+OOPS+')':'');else b?.remove();return}if(i==='idle'){if('serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('sw.js');return}if(i==='fail'){const b=box();if(b)b.className='fail',b.querySelector('p').textContent='시작하지 못했습니다: '+ok;return}wait.get(i)?.([ok,r]);wait.delete(i)};
window.LOCAL=(op,q)=>ask(op,q);LOCAL.font=async f=>{const[ok,b]=await ask('@font',{name:f});if(ok)give(new Blob([b],{type:'font/ttf'}),f+'.ttf')};
// 거드는 일꾼: 설계안의 그림을 나눠 만든다. 같은 seed면 어느 일꾼이 만들어도 같은 그림이다. 파이썬을 하나 더 띄워 메모리를 320MB쯤 더 쓰므로(500 -> 820MB) 넉넉하다고 알려진 기기에서만 쓰고, 다 쓰면 끈다
let side=null;const two=()=>(navigator.hardwareConcurrency||1)>=4&&(navigator.deviceMemory??(matchMedia('(pointer:coarse)').matches?0:8))>=8;
LOCAL.side={get on(){return!!side&&!side.dead},start(){if(side||!two())return;const v=new Worker('worker.js#side',{type:'module'}),s=side={v,wait:new Map,n:0,dead:false,ready:new Promise(f=>{v.addEventListener('message',e=>{if(e.data[0]=='ready')f(true);if(e.data[0]=='fail'){s.end();f(false)}});v.addEventListener('error',()=>{s.end();f(false)})}),end(){s.dead=true;for(const f of s.wait.values())f(null);s.wait.clear()}};v.addEventListener('message',e=>{const[i,ok,r]=e.data;s.wait.get(i)?.([ok,r]);s.wait.delete(i)})},
stop(){if(side){side.end();side.v.terminate();side=null}},get ready(){return side?.ready??Promise.resolve(false)},ask:(op,q)=>new Promise(f=>{if(!side||side.dead)return f(null);side.wait.set(++side.n,f);side.v.postMessage([side.n,op,q])})};
navigator.storage?.persist?.();
addEventListener('DOMContentLoaded',()=>{const d=document.getElementById('about');document.getElementById('info').onclick=()=>d.showModal()})})();
