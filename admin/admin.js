const $=s=>document.querySelector(s);let list=[],cur=null,imgs=[];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const src=p=>p.startsWith('data:')?p:'../'+p;
async function api(u,m='GET',b){const r=await fetch(u,{method:m,headers:{'Content-Type':'application/json'},body:b?JSON.stringify(b):undefined});
  const d=await r.json().catch(()=>({}));if(r.status==401&&u!='/api/login'&&u!='/api/session')view(false);if(!r.ok)throw new Error(d.error||'Request failed');return d}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),2800)}
function view(ok){$('#login').hidden=ok;$('#app').hidden=!ok;if(ok)refresh()}
async function refresh(){list=await api('/api/projects');$('#cnt').textContent='('+list.length+')';
  $('#al').innerHTML=[...new Set(list.map(p=>p.a))].map(a=>`<option value="${esc(a)}">`).join('');
  $('#list').innerHTML=list.map(p=>`<div class="it"><img src="${esc(src(p.i[0]||''))}" alt=""><div><b>${esc(p.o)}</b><br><small>${esc(p.a)} · ${esc(p.t)} · ${p.i.length} photo(s)</small><div class="acts"><button class="btn g" data-e="${esc(p.id)}">Edit</button><button class="btn d" data-d="${esc(p.id)}">Delete</button></div></div></div>`).join('')||'<p>No projects yet — add your first one.</p>'}
function pv(){$('#pv').innerHTML=imgs.map((s,k)=>`<figure class="${k?'':'cv'}"><img src="${esc(src(s))}" alt=""><button type="button" class="x" data-x="${k}" aria-label="Remove">✕</button>${k?`<button type="button" class="c" data-c="${k}">Make cover</button>`:'<button type="button" class="c" disabled>Cover</button>'}</figure>`).join('')}
function openForm(p){cur=p;imgs=p?[...p.i]:[];$('#ttl').textContent=p?'Edit project':'Add new project';
  $('#fo').value=p?p.o:'';$('#fa').value=p?p.a:'';$('#ft').value=p?p.t:'Residential';$('#fn').value=p&&p.n||'';$('#fe').textContent='';pv();$('#dlg').showModal()}
async function shrink(f){const b=await createImageBitmap(f),k=Math.min(1,1400/Math.max(b.width,b.height)),c=document.createElement('canvas');
  c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82)}
$('#fi').onchange=async e=>{for(const f of e.target.files){if(imgs.length>=12){toast('Maximum 12 photos');break}try{imgs.push(await shrink(f))}catch{toast('Could not read '+f.name)}}e.target.value='';pv()};
$('#pv').onclick=e=>{const x=e.target.dataset.x,c=e.target.dataset.c;if(x!=null)imgs.splice(+x,1);if(c!=null)imgs.unshift(imgs.splice(+c,1)[0]);pv()};
$('#list').onclick=async e=>{const ed=e.target.dataset.e,dl=e.target.dataset.d;
  if(ed)openForm(list.find(p=>p.id==ed));
  if(dl&&confirm('Delete this project and its photos from the website?')){try{await api('/api/projects/'+dl,'DELETE');toast('Project deleted');refresh()}catch(x){toast(x.message)}}};
$('#add').onclick=()=>openForm(null);$('#cx').onclick=()=>$('#dlg').close();
$('#pf').onsubmit=async e=>{e.preventDefault();if(!imgs.length){$('#fe').textContent='Add at least one photo.';return}
  const b=$('#sv');b.disabled=true;b.textContent='Saving…';
  try{const body={o:$('#fo').value,a:$('#fa').value,t:$('#ft').value,n:$('#fn').value,i:imgs};
    await(cur?api('/api/projects/'+cur.id,'PUT',body):api('/api/projects','POST',body));
    $('#dlg').close();toast('Saved — live on the website');refresh()}
  catch(x){$('#fe').textContent=x.message}finally{b.disabled=false;b.textContent='Save project'}};
$('#lf').onsubmit=async e=>{e.preventDefault();try{await api('/api/login','POST',{password:$('#pw').value});$('#pw').value='';$('#pw').type='password';$('#eye').classList.remove('on');$('#le').textContent='';view(true)}catch(x){$('#le').textContent=x.message}};
$('#lo').onclick=async()=>{await api('/api/logout','POST');view(false)};
(async()=>{try{view((await api('/api/session')).ok)}catch{$('#le').textContent='Start the server first:  node server.js';view(false)}})();
$('#eye').onclick=()=>{const p=$('#pw'),s=p.type=='password';p.type=s?'text':'password';$('#eye').classList.toggle('on',s);$('#eye').setAttribute('aria-label',s?'Hide password':'Show password');p.focus()};
