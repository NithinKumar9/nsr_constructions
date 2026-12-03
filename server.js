// NSR Constructions — zero-dependency server (Node 16+). Run: node server.js
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=__dirname,PORT=process.env.PORT||3000,PASS=process.env.ADMIN_PASSWORD||'nsr@admin123';
const DB=path.join(ROOT,'data','projects.json'),UP=path.join(ROOT,'assets','uploads');
fs.mkdirSync(UP,{recursive:true});
const sessions=new Set(),H=s=>crypto.createHash('sha256').update(String(s)).digest();
const read=()=>JSON.parse(fs.readFileSync(DB,'utf8')),write=d=>{fs.writeFileSync(DB+'.tmp',JSON.stringify(d,null,2));fs.renameSync(DB+'.tmp',DB)};
const MIME={'.html':'text/html;charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp'};
const send=(res,c,o,h={})=>{res.writeHead(c,{'Content-Type':'application/json',...h});res.end(JSON.stringify(o))};
const authed=r=>{const m=/(?:^|; )sid=([a-f0-9]+)/.exec(r.headers.cookie||'');return !!(m&&sessions.has(m[1]))};
const body=req=>new Promise((ok,no)=>{const b=[];let n=0;req.on('data',c=>{n+=c.length;if(n>40e6){no(new Error('Upload too large'));req.destroy()}else b.push(c)});req.on('end',()=>{try{ok(JSON.parse(Buffer.concat(b).toString()||'{}'))}catch(e){no(new Error('Bad request'))}})});
const clean=(s,n)=>String(s||'').trim().slice(0,n);
function saveImgs(list,id){return (Array.isArray(list)?list:[]).slice(0,12).map((s,k)=>{
  if(/^assets\/(projects|uploads)\/[\w.-]+$/.test(s))return s;
  const m=/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(s);if(!m)return null;
  const name=`${id}-${Date.now().toString(36)}${k}.${m[1]=='jpeg'?'jpg':m[1]}`;
  fs.writeFileSync(path.join(UP,name),Buffer.from(m[2],'base64'));return 'assets/uploads/'+name}).filter(Boolean)}
const dropFiles=(old,keep)=>old.filter(f=>f.startsWith('assets/uploads/')&&!keep.includes(f)).forEach(f=>fs.unlink(path.join(ROOT,f),()=>{}));
async function api(req,res,p){
  if(p=='/api/projects'&&req.method=='GET')return send(res,200,read());
  if(p=='/api/session')return send(res,200,{ok:authed(req)});
  if(p=='/api/login'&&req.method=='POST'){const{password}=await body(req);
    if(crypto.timingSafeEqual(H(password),H(PASS))){const t=crypto.randomBytes(24).toString('hex');sessions.add(t);
      return send(res,200,{ok:true},{'Set-Cookie':`sid=${t}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800`})}
    return setTimeout(()=>send(res,401,{error:'Wrong password'}),700)}
  if(p=='/api/logout'){const m=/sid=([a-f0-9]+)/.exec(req.headers.cookie||'');if(m)sessions.delete(m[1]);return send(res,200,{ok:true},{'Set-Cookie':'sid=; Path=/; Max-Age=0'})}
  if(!authed(req))return send(res,401,{error:'Please log in again'});
  const data=read(),id=(p.split('/')[3]||'');
  if(p=='/api/projects'&&req.method=='POST'){const b=await body(req),nid='p'+Date.now().toString(36);
    const i=saveImgs(b.i,nid);if(!clean(b.o,80)||!i.length)return send(res,400,{error:'Name and at least one photo are required'});
    const pr={id:nid,o:clean(b.o,80),a:clean(b.a,60)||'Bengaluru',t:clean(b.t,60)||'Residential',n:clean(b.n,400),i};data.unshift(pr);write(data);return send(res,200,pr)}
  const idx=data.findIndex(x=>x.id==id);if(idx<0)return send(res,404,{error:'Project not found'});
  if(req.method=='PUT'){const b=await body(req),old=data[idx],i=saveImgs(b.i,id);
    if(!clean(b.o,80)||!i.length)return send(res,400,{error:'Name and at least one photo are required'});
    dropFiles(old.i,i);data[idx]={id,o:clean(b.o,80),a:clean(b.a,60)||'Bengaluru',t:clean(b.t,60)||'Residential',n:clean(b.n,400),i};write(data);return send(res,200,data[idx])}
  if(req.method=='DELETE'){dropFiles(data[idx].i,[]);data.splice(idx,1);write(data);return send(res,200,{ok:true})}
  send(res,405,{error:'Method not allowed'})}
http.createServer(async(req,res)=>{try{
  const p=decodeURIComponent(new URL(req.url,'http://x').pathname);
  if(p.startsWith('/api/'))return await api(req,res,p);
  if(p=='/admin'){res.writeHead(302,{Location:'/admin/'});return res.end()}
  const rel=p.endsWith('/')?p+'index.html':p,f=path.join(ROOT,rel);
  const ok=/^\/(index\.html|style\.css|script\.js|data\/projects\.json|assets\/.+|admin\/.+)$/.test(rel===''?'/index.html':rel)&&f.startsWith(ROOT+path.sep);
  if(!ok||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end('Not found')}
  res.writeHead(200,{'Content-Type':MIME[path.extname(f).toLowerCase()]||'application/octet-stream','Cache-Control':rel.startsWith('/assets/')?'public,max-age=3600':'no-cache'});fs.createReadStream(f).pipe(res)
}catch(e){send(res,400,{error:e.message})}}).listen(PORT,()=>console.log(`NSR site:  http://localhost:${PORT}\nAdmin:     http://localhost:${PORT}/admin/  (password: ${process.env.ADMIN_PASSWORD?'from ADMIN_PASSWORD':PASS+'  ← change this!'})`));
