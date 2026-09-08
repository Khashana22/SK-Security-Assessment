const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const ROOT = process.env.VERCEL ? process.cwd() : path.join(__dirname, '..');
const port = Number(process.env.PORT || 4173);
const secure = process.env.SECURITY_MODE === 'secure';
const projects = { 'p-acme-1': { id:'p-acme-1', org:'acme', name:'Website refresh', owner:'Alice', budget:18000 }, 'p-orbit-9': { id:'p-orbit-9', org:'orbit', name:'Merger workspace', owner:'Charlie', budget:72000 } };
const users = { alice:{id:'u-alice',org:'acme',role:'user',name:'Alice Analyst'}, bob:{id:'u-bob',org:'acme',role:'manager',name:'Bob Manager'}, admin:{id:'u-admin',org:'acme',role:'admin',name:'Admin A'}, charlie:{id:'u-charlie',org:'orbit',role:'user',name:'Charlie Customer'} };
const docs = [];
function actor(req){ return users[req.headers['x-lab-user'] || 'alice'] || users.alice; }
function json(res,status,data){ res.writeHead(status, {'content-type':'application/json; charset=utf-8','cache-control':'no-store'}); res.end(JSON.stringify(data,null,2)); }
function body(req){ return new Promise((ok,fail)=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>{try{ok(JSON.parse(d||'{}'))}catch(e){fail(e)}})}) }
function audit(action, req, outcome){ return { eventId:crypto.randomUUID(), action, actor:actor(req).id, outcome, securityMode:secure?'secure':'vulnerable', timestamp:new Date().toISOString() }; }
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,`http://${req.headers.host || 'localhost'}`); const method=req.method;
 if(url.pathname==='/health') return json(res,200,{status:'ok',mode:secure?'secure':'vulnerable',labOnly:true});
 if(url.pathname==='/api/auth/login'&&method==='POST') return json(res,200,{token:'lab-session-alice', user:users.alice, notice:'Local training account only'});
 if(url.pathname.startsWith('/api/projects/')&&method==='GET') { const p=projects[url.pathname.split('/').pop()]; if(!p)return json(res,404,{error:'not_found'}); if(secure&&p.org!==actor(req).org)return json(res,403,{error:'tenant_access_denied',audit:audit('project.read',req,'blocked')}); return json(res,200,{...p,audit:audit('project.read',req,secure?'allowed':'authorization_not_enforced')}); }
 if(url.pathname==='/api/admin/users/invite'&&method==='POST') { const b=await body(req); if(secure&&actor(req).role!=='admin') return json(res,403,{error:'admin_role_required',audit:audit('admin.invite',req,'blocked')}); return json(res,201,{invited:b.email,role:b.role||'admin',audit:audit('admin.invite',req,secure?'allowed':'function_authorization_missing')}); }
 if(url.pathname==='/api/invoices/i-acme-77/pay'&&method==='POST') { const b=await body(req); if(secure && (b.amount!==1200 || b.currency!=='USD')) return json(res,422,{error:'server_calculated_total_required',audit:audit('invoice.pay',req,'blocked')}); return json(res,200,{invoice:'i-acme-77',acceptedAmount:b.amount, status:'paid',audit:audit('invoice.pay',req,secure?'allowed':'client_amount_trusted')}); }
 if(url.pathname==='/api/documents'&&method==='POST') {const b=await body(req); const d={id:'d-'+(docs.length+1),title:String(b.title||''),org:actor(req).org}; docs.push(d); return json(res,201,{...d,rendering:secure?'encoded':'raw_html'});}
 if(url.pathname==='/api/documents'&&method==='GET') return json(res,200,{documents:docs});
 if(url.pathname==='/api/profile'&&method==='GET') {const u=actor(req); const profile={id:u.id,name:u.name,org:u.org,role:u.role,email:'alice@acmeflow.local'}; if(!secure) profile.passwordResetToken='lab-reset-token-not-a-secret'; return json(res,200,profile);}
 if(url.pathname==='/api/attack-surface')return json(res,200,{public:['/login','/register','/password-reset'],authenticated:['/dashboard','/projects','/documents','/profile'],privileged:['/admin/users/invite','/billing'],api:['/api/projects/:id','/api/invoices/:id/pay']});
 if(url.pathname==='/report/web-application-security-assessment.pdf') { const reportFile=path.join(ROOT,'public','report','web-application-security-assessment.pdf'); return fs.readFile(reportFile,(e,data)=>{if(e)return json(res,404,{error:'not_found'});res.writeHead(200,{'content-type':'application/pdf','content-disposition':'inline; filename="web-application-security-assessment.pdf"','cache-control':'public, max-age=0'});res.end(data)}); }
 let file=url.pathname==='/'?'app/index.html':'app'+url.pathname; file=path.normalize(path.join(ROOT,file)); if(!file.startsWith(path.join(ROOT,'app')))return json(res,403,{error:'forbidden'}); fs.readFile(file,(e,data)=>{if(e)return json(res,404,{error:'not_found'}); const ext=path.extname(file);res.writeHead(200,{'content-type':ext==='.css'?'text/css':ext==='.js'?'application/javascript':'text/html; charset=utf-8'});res.end(data)});
});
if (require.main === module) {
  server.listen(port, () => console.log(`AcmeFlow lab listening on http://localhost:${port} (${secure ? 'secure' : 'vulnerable'} mode)`));
}
const handler = (req, res) => server.emit('request', req, res);
handler.server = server;
module.exports = handler;
