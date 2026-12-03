const $=s=>document.querySelector(s);

const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let PJ=[],areas=['All'],cur='All';
function draw(){$('#fl').innerHTML=areas.map(a=>`<button class="chip ${a==cur?'on':''}" data-a="${esc(a)}">${esc(a)}</button>`).join('');
$('#gr').innerHTML=PJ.map((p,i)=>({p,i})).filter(x=>cur=='All'||x.p.a==cur).map(({p,i})=>`<button class="pj" data-i="${i}"><img loading="lazy" src="${p.i[0]}" alt="${esc(p.t)} project in ${esc(p.a)}">${p.i.length>1?`<span class="n">${p.i.length} photos</span>`:''}<div class="cap"><b>${esc(p.o)}</b><small>${esc(p.a)} · ${esc(p.t)}</small></div></button>`).join('')}
async function load(){for(const u of["api/projects","data/projects.json"]){try{const r=await fetch(u);if(r.ok){PJ=await r.json();break}}catch(e){}}areas=["All",...new Set(PJ.map(p=>p.a))];draw()}
load();
$('#fl').onclick=e=>{if(e.target.dataset.a){cur=e.target.dataset.a;draw()}};
let pi=0,k=0;
function show(){const p=PJ[pi];$('#li').src=p.i[k];$('#lc').textContent=p.o+' · '+p.a+' ('+(k+1)+'/'+p.i.length+')'+(p.n?' — '+p.n:'')}
$('#gr').onclick=e=>{const b=e.target.closest('.pj');if(b){pi=+b.dataset.i;k=0;show();$('#lb').classList.add('on')}};
$('#nx').onclick=()=>{k=(k+1)%PJ[pi].i.length;show()};$('#pv').onclick=()=>{k=(k-1+PJ[pi].i.length)%PJ[pi].i.length;show()};
$('#cl').onclick=()=>$('#lb').classList.remove('on');$('#lb').onclick=e=>{if(e.target.id=='lb')$('#lb').classList.remove('on')};
addEventListener('keydown',e=>{if(e.key=='Escape')$('#lb').classList.remove('on')});
$('#bg').onclick=()=>$('#lk').classList.toggle('open');$('#lk').onclick=()=>$('#lk').classList.remove('open');
addEventListener('scroll',()=>$('#nav').classList.toggle('sc',scrollY>40),{passive:true});
$('#f').onsubmit=e=>{e.preventDefault();const d=new FormData(e.target);
location.href='mailto:gnrswamy@gmail.com?subject='+encodeURIComponent('Enquiry from '+d.get('n'))+'&body='+encodeURIComponent(d.get('m')+'\n\nPhone: '+d.get('p'))};
const hideSp=()=>$('#splash').classList.add('out');addEventListener('load',()=>setTimeout(hideSp,1300));setTimeout(hideSp,5000);
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.12});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
