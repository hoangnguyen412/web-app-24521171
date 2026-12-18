const el=id=>document.getElementById(id);
let current;
let patchVersion;
async function request(path,data) {
  const response=await fetch('/api/'+path,data===undefined ? {} : {
    method:'POST',headers:{'Content-Type':'application/json','x-review-token':current.token},
    body:JSON.stringify(data)
  });
  const result=await response.json();
  if (!response.ok) throw new Error(result.error ?? 'Request failed');
  return result;
}
function content(value) {
  if (Array.isArray(value)) return value.map(part=>part.text ?? JSON.stringify(part)).join('\n');
  if (value && typeof value==='object') return Object.entries(value).map(([key,item])=>key+'\n'+content(item)).join('\n\n');
  return String(value ?? '');
}
function action(button,path,data) {
  button.addEventListener('click',async ()=>{
    el('error').textContent='';
    button.disabled=true;
    try {await request(path,data);await refresh();}
    catch(error) {el('error').textContent=error.message;}
    finally {button.disabled=false;}
  });
}
action(el('run'),'run',{});
action(el('inspect'),'inspect',{});
function renderPatches() {
  const version=JSON.stringify(current.patches);
  if (version===patchVersion) return;
  patchVersion=version;
  const group=el('patches');
  group.replaceChildren();
  if (!current.patches.length) group.textContent='No patches proposed.';
  for (const patch of current.patches) {
    const item=document.createElement('article');
    const label=document.createElement('strong');
    label.textContent=patch.file+' · '+patch.status;
    const diff=document.createElement('pre');
    diff.textContent='− '+patch.before+'\n+ '+patch.after;
    item.append(label,diff);
    if (patch.status==='pending') {
      for (const decision of ['approve','reject']) {
        const button=document.createElement('button');
        button.textContent=decision==='approve' ? 'Approve patch' : 'Reject patch';
        action(button,'review',{id:patch.id,decision});
        item.append(button);
      }
    }
    group.append(item);
  }
}
async function refresh() {
  current=await request('state');
  el('mode').textContent=current.demo ? 'LOCAL DEMO' : 'GEMINI QA';
  el('status').textContent=current.status;
  el('steps').textContent=current.steps+' / '+current.maxSteps+' agent steps';
  el('findings').textContent=current.findings || 'Run QA to collect evidence.';
  el('output').textContent=current.output ? JSON.stringify(current.output.structuredContent ?? current.output.content,null,2) : 'No tool executed.';
  for (const key of ['accessibility','performance']) {
    const text=content(current.evidence[key]) || 'Waiting for a run.';
    if (el(key).textContent!==text) el(key).textContent=text;
  }
  if (!el('tools').children.length) {
    for (const entry of current.tools) {
      const item=document.createElement('li');
      item.textContent=entry.name+' — '+entry.description;
      el('tools').append(item);
    }
  }
  renderPatches();
}
refresh().catch(error=>{el('error').textContent=error.message;});
setInterval(()=>refresh().catch(error=>{el('error').textContent=error.message;}),1000);
