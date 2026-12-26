// 편집기의 요청을 서버 대신 이 브라우저 안의 파이썬(worker.js)으로 보낸다.
(()=>{const w=new Worker('worker.js',{type:'module'}),wait=new Map();let n=0;
const ask=(op,q)=>new Promise(f=>{wait.set(++n,f);w.postMessage([n,op,q])}),box=()=>document.getElementById('boot');
w.onmessage=e=>{const[i,ok,r]=e.data;if(i==='step'){const b=box();if(b)b.querySelector('p').textContent=ok;return}if(i==='note'){say(ok);return}if(i==='ready'){box()?.remove();return}if(i==='idle'){if('serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('sw.js');return}if(i==='fail'){const b=box();if(b)b.className='fail',b.querySelector('p').textContent='시작하지 못했습니다: '+ok;return}wait.get(i)?.([ok,r]);wait.delete(i)};
window.LOCAL=(op,q)=>ask(op,q);LOCAL.font=async f=>{const[ok,b]=await ask('@font',{name:f});if(ok)give(new Blob([b],{type:'font/ttf'}),f+'.ttf')};
navigator.storage?.persist?.();
addEventListener('DOMContentLoaded',()=>{const d=document.getElementById('about');document.getElementById('info').onclick=()=>d.showModal()})})();
