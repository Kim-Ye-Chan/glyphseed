// 파이썬(Pyodide)을 띄우고 src/app.py의 기능을 그대로 부른다. 파일은 모두 같은 사이트에서 받고, 작업은 이 브라우저(IndexedDB)에 저장한다.
import{loadPyodide}from'./vendor/pyodide.mjs';
const READ=new Set(['structure','share','kit','order','order_sound','order_world','draft_from','picks','hear','list','library','state','glyph','ideas','seeds','dict','signs','feels','polish','text','font','preview','left','save','compose','uses','@font','sounds','sound_hear','sound_read','sound_find','sound_fill','sound_rule','sound_ideas','world','draft']),AI=new Set(['draft','ideas','polish','refine','words']);let py,run,got=false,more=null;const SIDE=location.hash=='#side';      // 거드는 일꾼: 설계안 그림만 만든다. 저장된 문자는 읽지도 쓰지도 않는다
const zip=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.arrayBuffer()}),core=zip('app.zip');core.catch(()=>{});      // 파이썬을 받는 동안 함께 받는다
const models=()=>more??=zip('models.zip').catch(e=>{more=null;throw e}),need=async()=>{if(got)return;const t=setTimeout(()=>postMessage(['note','AI를 내려받는 중입니다. 처음 한 번만 걸립니다.']),400);try{py.unpackArchive(await models(),'zip',{extractDir:'/app'});got=true;more=null}catch(e){throw Error('AI를 내려받지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.')}finally{clearTimeout(t)}};
const sync=v=>new Promise((f,g)=>py.FS.syncfs(v,e=>e?g(e):f())),step=t=>postMessage(['step',t]);
const boot=(async()=>{step('편집기를 준비하는 중입니다. 처음에는 조금 걸립니다.');py=await loadPyodide({indexURL:new URL('./vendor/',import.meta.url).href});await py.loadPackage(['numpy','shapely','fonttools'],{messageCallback(){}});
step('글자 도구를 여는 중입니다.');py.unpackArchive(await core,'zip',{extractDir:'/app'});py.FS.mkdirTree('/work');if(!SIDE){py.FS.mount(py.FS.filesystems.IDBFS,{},'/work');await sync(true)}
let gemm=null;try{gemm=(await WebAssembly.instantiate(await(await fetch('gemm.wasm')).arrayBuffer(),{env:{memory:py._module.memory}})).instance.exports.gemm}catch(e){console.warn('느린 계산을 씁니다: '+e)}py.globals.set('_gemm',gemm);
py.runPython(`import os, sys, json
os.environ["EDITOR_WORK"] = "/work"; os.environ["EDITOR_MODEL"] = open("/app/model.txt").read().strip(); os.makedirs("/app/out", exist_ok=True); sys.path.insert(0, "/app/src")
import app, lite
if _gemm: lite.FAST = _gemm
def _run(op, q):
    try: return json.dumps([True, app.api(op, json.loads(q))], ensure_ascii=False)
    except (app.DesignError, KeyError, TypeError, ValueError, AttributeError, IndexError) as e: return json.dumps([False, dict(error=str(e))], ensure_ascii=False)`);run=py.globals.get('_run');postMessage(['ready']);models().catch(()=>{}).then(()=>postMessage(['idle']))})();
boot.catch(e=>postMessage(['fail',String(e.message||e).slice(-300)]));let line=boot;
onmessage=e=>{const[i,op,q]=e.data;line=line.then(async()=>{if(op==='@font'){if(!/^\w+$/.test(q.name))return postMessage([i,false,{error:'없는 폰트'}]);const b=py.FS.readFile(`/app/out/${q.name}.ttf`);return postMessage([i,true,b])}
if((AI.has(op)||op=='structure'&&!q.only)&&q.plan?.kind!=='mean')await need();const go=()=>JSON.parse(run(op,JSON.stringify(q)));let ok,r;try{[ok,r]=go()}catch(x){if(!READ.has(op))throw x;console.warn('다시 계산: '+op);py.runPython('import pen; pen.DRAWN.clear()');[ok,r]=go()}      // 브라우저의 도형 계산은 드물게 헛나간다(src/pen.py의 steady). 읽기만 하는 일은 한 번 더 해 본다
if(ok&&!READ.has(op))await sync(false);postMessage([i,ok,r])}).catch(x=>{const m=String(x.message||x),py_=/Traceback|File "/.test(m);if(py_)console.error(m);postMessage([i,false,{error:py_?'계산이 잠깐 잘못되었습니다. 한 번 더 눌러 주세요.':m.slice(-300)}])})};
