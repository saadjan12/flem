const API = '/api';
const token = () => localStorage.getItem('flemToken');
const user = () => JSON.parse(localStorage.getItem('flemUser') || 'null');
const headers = (auth = false) => ({ 'Content-Type': 'application/json', ...(auth && token() ? { Authorization: `Bearer ${token()}` } : {}) });

function setTheme(theme){ document.documentElement.dataset.theme = theme; localStorage.setItem('flemTheme', theme); }
function bootTheme(){ setTheme(localStorage.getItem('flemTheme') || user()?.theme_preference || 'dark'); }
function show(id, msg, ok=true){ const el=document.getElementById(id); if(!el)return; el.textContent=msg; el.className=`message show ${ok?'ok':'err'}`; }
function money(v){ return new Intl.NumberFormat('en-PK',{style:'currency',currency:'PKR',maximumFractionDigits:0}).format(v||0); }
function fmtDate(d){ return new Date(d).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'}); }
async function api(path, options={}){ const res = await fetch(API+path, options); const data = await res.json().catch(()=>({})); if(!res.ok) throw new Error(data.message || 'Request failed'); return data; }
function protect(role){ const u=user(); if(!u || !token()) location.href='signin.html'; if(role && u?.role!==role) location.href='profile.html'; }
function logout(){ localStorage.removeItem('flemToken'); localStorage.removeItem('flemUser'); location.href='index.html'; }
function initNav(){
  const u=user(); const authLinks=document.querySelectorAll('[data-auth]'); const guestLinks=document.querySelectorAll('[data-guest]');
  authLinks.forEach(x=>x.classList.toggle('hidden',!u)); guestLinks.forEach(x=>x.classList.toggle('hidden',!!u));
  document.querySelectorAll('[data-logout]').forEach(b=>b.onclick=logout);
  document.querySelectorAll('[data-theme-toggle]').forEach(b=>b.onclick=()=>{ const themes=['dark','light','neon','royal']; setTheme(themes[(themes.indexOf(document.documentElement.dataset.theme)+1)%themes.length]); });
  const menu=document.querySelector('.menu'), links=document.querySelector('.links'); if(menu&&links) menu.onclick=()=>links.classList.toggle('open');
  document.querySelectorAll('.links a').forEach(a=>{ if(a.href===location.href) a.classList.add('active'); });
}
function validateEmail(email){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }

async function loadPlayers(){
  const wrap=document.getElementById('playersGrid'); if(!wrap)return;
  const filters=await api('/filters'); ['game','rank','country'].forEach(k=>{ const s=document.getElementById(k+'Filter'); if(!s)return; filters[k==='game'?'games':k==='rank'?'ranks':'countries'].forEach(x=>s.innerHTML+=`<option value="${x.value}">${x.value}</option>`); });
  async function render(){
    wrap.innerHTML='<p class="loading">Loading players...</p>';
    const q=new URLSearchParams({search:searchPlayer.value,game:gameFilter.value,rank:rankFilter.value,country:countryFilter.value});
    const rows=await api('/players?'+q.toString());
    wrap.innerHTML=rows.map(p=>`<article class="card"><img class="avatar" src="${p.avatar_url}" alt="${p.player_name}"><h3>${p.player_name}</h3><p class="meta">${p.game_name} • ${p.rank_title}<br>${p.country}</p><span class="tag">Score ${p.score}</span></article>`).join('') || '<p>No players found.</p>';
  }
  ['searchPlayer','gameFilter','rankFilter','countryFilter'].forEach(id=>document.getElementById(id).addEventListener('input',render)); render();
}

async function loadTournaments(){
  const wrap=document.getElementById('tournamentGrid'); if(!wrap)return;
  const rows=await api('/tournaments');
  wrap.innerHTML=rows.map(t=>`<article class="card"><span class="tag">${t.status}</span><h3>${t.title}</h3><p class="meta">${t.game_name}<br>${fmtDate(t.tournament_date)}</p><p><b>${money(t.registration_fee)}</b> fee • Prize ${money(t.prize_pool)}</p><p class="small">Slots: ${t.available_slots}/${t.total_slots}</p><button class="btn" onclick="selectTournament(${t.id}, '${t.title.replace(/'/g,'')}')">Register</button></article>`).join('');
  const select=document.getElementById('tournament_id'); if(select) rows.forEach(t=>select.innerHTML+=`<option value="${t.id}">${t.title} — ${money(t.registration_fee)}</option>`);
}
function selectTournament(id,title){ document.getElementById('tournament_id').value=id; document.getElementById('registrationTitle').textContent='Register for '+title; document.getElementById('registrationPanel').scrollIntoView({behavior:'smooth'}); }
async function registerTournament(e){
  e.preventDefault(); if(!token()) return show('regMsg','Please sign in before registering.',false);
  const fd=Object.fromEntries(new FormData(e.target));
  if(!fd.player_name || !validateEmail(fd.email) || !fd.card_name || String(fd.card_number).replace(/\s/g,'').length<12) return show('regMsg','Please complete valid player, email, and demo payment fields.',false);
  try{ const data=await api('/registrations',{method:'POST',headers:headers(true),body:JSON.stringify(fd)}); show('regMsg',`${data.message} Transaction: ${data.transaction_id}`,true); e.target.reset(); loadTournaments(); }
  catch(err){ show('regMsg',err.message,false); }
}

async function loadLeaderboard(){
  const body=document.getElementById('leaderboardBody'); if(!body)return;
  const rows=await api('/leaderboard');
  body.innerHTML=rows.map(r=>`<tr><td>#${r.rank_no}</td><td>${r.player_name}</td><td>${r.game_name}</td><td>${r.wins}</td><td>${r.losses}</td><td><b>${r.score}</b></td></tr>`).join('');
}
async function contactSubmit(e){ e.preventDefault(); const fd=Object.fromEntries(new FormData(e.target)); if(!fd.name||!validateEmail(fd.email)||!fd.subject||fd.message.length<10) return show('contactMsg','Please enter valid contact details and a message of at least 10 characters.',false); try{ await api('/contact',{method:'POST',headers:headers(),body:JSON.stringify(fd)}); show('contactMsg','Your message has been saved. The FLEM team will contact you soon.',true); e.target.reset(); }catch(err){ show('contactMsg',err.message,false); } }
async function signup(e){ e.preventDefault(); const fd=Object.fromEntries(new FormData(e.target)); if(!fd.full_name||!fd.username||!validateEmail(fd.email)||fd.password.length<6||fd.password!==fd.confirm_password) return show('authMsg','Check all fields. Passwords must match and be at least 6 characters.',false); delete fd.confirm_password; try{ await api('/auth/signup',{method:'POST',headers:headers(),body:JSON.stringify(fd)}); show('authMsg','Account created. You can sign in now.',true); e.target.reset(); }catch(err){ show('authMsg',err.message,false); } }
async function signin(e){ e.preventDefault(); const fd=Object.fromEntries(new FormData(e.target)); try{ const data=await api('/auth/signin',{method:'POST',headers:headers(),body:JSON.stringify(fd)}); localStorage.setItem('flemToken',data.token); localStorage.setItem('flemUser',JSON.stringify(data.user)); setTheme(data.user.theme_preference||'dark'); location.href=data.user.role==='admin'?'admin.html':'profile.html'; }catch(err){ show('authMsg',err.message,false); } }
async function loadProfile(){
  const box=document.getElementById('profileBox'); if(!box)return; protect();
  try{ const u=await api('/auth/me',{headers:headers(true)}); localStorage.setItem('flemUser',JSON.stringify(u)); box.innerHTML=`<h2>${u.full_name}</h2><p class="meta">@${u.username}<br>${u.email}<br>Role: <b>${u.role}</b><br>Joined: ${fmtDate(u.created_at)}</p>`; document.getElementById('themeSelect').value=localStorage.getItem('flemTheme')||u.theme_preference; }catch{ logout(); }
}
async function saveProfileTheme(){ const theme=document.getElementById('themeSelect').value; setTheme(theme); try{ await api('/auth/theme',{method:'PUT',headers:headers(true),body:JSON.stringify({theme_preference:theme})}); show('profileMsg','Theme saved to localStorage and database.',true);}catch(err){show('profileMsg',err.message,false);} }

let currentResource='users';
const fields={users:['full_name','username','email','password','role','theme_preference'],players:['player_name','game_name','rank_title','country','score','avatar_url'],tournaments:['title','game_name','tournament_date','registration_fee','prize_pool','total_slots','available_slots','status'],leaderboard:['player_id','game_name','wins','losses','score']};
async function adminBoot(){ if(!document.getElementById('adminTable')) return; protect('admin'); await adminSummary(); await adminLoad('users'); }
async function adminSummary(){ const s=await api('/admin/summary',{headers:headers(true)}); document.getElementById('adminSummary').innerHTML=Object.entries(s).map(([k,v])=>`<div class="stat"><b>${v}</b><br>${k.replaceAll('_',' ')}</div>`).join(''); }
async function adminLoad(resource=currentResource){ currentResource=resource; document.getElementById('adminTitle').textContent=resource.replaceAll('_',' ').toUpperCase(); const search=document.getElementById('adminSearch').value||''; const rows=await api(`/admin/${resource}?search=${encodeURIComponent(search)}`,{headers:headers(true)}); renderAdminTable(rows); renderCrudForm(resource); }
function renderAdminTable(rows){ const table=document.getElementById('adminTable'); if(!rows.length){ table.innerHTML='<p>No records.</p>'; return; } const keys=Object.keys(rows[0]).filter(k=>k!=='password_hash'); table.innerHTML=`<table><thead><tr>${keys.map(k=>`<th>${k}</th>`).join('')}${fields[currentResource]?'<th>Actions</th>':''}</tr></thead><tbody>${rows.map(r=>`<tr>${keys.map(k=>`<td>${String(r[k]??'').slice(0,80)}</td>`).join('')}${fields[currentResource]?`<td><button class="btn secondary" onclick='fillCrud(${JSON.stringify(r).replace(/'/g,"&#39;")})'>Edit</button> <button class="btn danger" onclick="adminDelete(${r.id})">Delete</button></td>`:''}</tr>`).join('')}</tbody></table>`; }
function renderCrudForm(resource){ const form=document.getElementById('crudForm'); if(!fields[resource]){ form.innerHTML='<p class="small">This resource is read-only for safety in the demo.</p>'; return; } form.innerHTML=`<input type="hidden" name="id">${fields[resource].map(f=>`<input class="input" name="${f}" placeholder="${f}">`).join('')}<button class="btn">Save ${resource}</button><button type="button" class="btn secondary" onclick="crudForm.reset()">Clear</button>`; }
function fillCrud(row){ Object.entries(row).forEach(([k,v])=>{ const el=document.querySelector(`#crudForm [name="${k}"]`); if(el) el.value=v??''; }); scrollTo({top:document.getElementById('crudForm').offsetTop-90,behavior:'smooth'}); }
async function crudSubmit(e){ e.preventDefault(); const fd=Object.fromEntries(new FormData(e.target)); const id=fd.id; delete fd.id; try{ await api(`/admin/${currentResource}${id?'/'+id:''}`,{method:id?'PUT':'POST',headers:headers(true),body:JSON.stringify(fd)}); show('adminMsg','Record saved successfully.',true); e.target.reset(); await adminLoad(currentResource); await adminSummary(); }catch(err){ show('adminMsg',err.message,false); } }
async function adminDelete(id){ if(!confirm('Delete this record?')) return; try{ await api(`/admin/${currentResource}/${id}`,{method:'DELETE',headers:headers(true)}); await adminLoad(currentResource); await adminSummary(); }catch(err){ alert(err.message); } }

bootTheme(); document.addEventListener('DOMContentLoaded',()=>{ initNav(); loadPlayers(); loadTournaments(); loadLeaderboard(); loadProfile(); adminBoot(); document.getElementById('regForm')?.addEventListener('submit',registerTournament); document.getElementById('contactForm')?.addEventListener('submit',contactSubmit); document.getElementById('signupForm')?.addEventListener('submit',signup); document.getElementById('signinForm')?.addEventListener('submit',signin); document.getElementById('themeSelect')?.addEventListener('change',saveProfileTheme); document.getElementById('crudForm')?.addEventListener('submit',crudSubmit); document.getElementById('adminSearch')?.addEventListener('input',()=>adminLoad(currentResource)); });
