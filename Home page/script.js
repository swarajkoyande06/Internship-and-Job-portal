// ═══════════════════════════════════════════════════
//  InternSkill — Home Page Script
//  Themes · Particles · Counters · API · Cards · Modal
// ═══════════════════════════════════════════════════

const API_URL = 'http://localhost:3000';
let ALL_JOBS = [];

/* ── THEME ───────────────────────────────────────── */
let activeTheme = parseInt(localStorage.getItem('globalThemeIndex') || 0);

function setTheme(i, animate = true) {
  activeTheme = i;
  localStorage.setItem('globalThemeIndex', i);
  document.documentElement.setAttribute('data-theme', i);
  document.querySelectorAll('.tdot').forEach((d,j) => d.classList.toggle('on', j===i));

  if (animate) {
    const flash = document.getElementById('theme-flash');
    // Pick flash color per theme
    const colors = ['rgba(91,94,244,.18)', 'rgba(37,99,235,.12)', 'rgba(13,148,136,.18)', 'rgba(184,151,58,.18)'];
    flash.style.background = colors[i];
    flash.classList.remove('flash');
    void flash.offsetWidth; // reflow to restart animation
    flash.classList.add('flash');
  }
}
document.querySelectorAll('.tdot').forEach(d =>
  d.addEventListener('click', () => setTheme(+d.dataset.t))
);
setTheme(activeTheme, false); // apply on load without flash

/* ── NAVBAR SCROLL ───────────────────────────────── */
window.addEventListener('scroll', () =>
  document.getElementById('navbar').classList.toggle('stuck', scrollY > 30)
, {passive:true});

/* ── PARTICLE CANVAS ─────────────────────────────── */
(function() {
  const c = document.getElementById('heroBg');
  if (!c) return;
  const ctx = c.getContext('2d');
  let pts = [];
  const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
  resize(); window.addEventListener('resize', () => { resize(); build(); });
  const build = () => {
    pts = Array.from({length:55}, () => ({
      x: Math.random()*c.width, y: Math.random()*c.height,
      r: Math.random()*1.4+.4, vx:(Math.random()-.5)*.35, vy:(Math.random()-.5)*.35,
      o: Math.random()*.4+.1
    }));
  };
  build();
  const draw = () => {
    ctx.clearRect(0,0,c.width,c.height);
    pts.forEach(p => {
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.28);
      ctx.fillStyle = `rgba(160,170,255,${p.o})`; ctx.fill();
      p.x += p.vx; p.y += p.vy;
      if(p.x<0||p.x>c.width) p.vx*=-1;
      if(p.y<0||p.y>c.height) p.vy*=-1;
    });
    for(let i=0;i<pts.length;i++) for(let j=i+1;j<pts.length;j++){
      const d=Math.hypot(pts[i].x-pts[j].x,pts[i].y-pts[j].y);
      if(d<110){ctx.beginPath();ctx.moveTo(pts[i].x,pts[i].y);ctx.lineTo(pts[j].x,pts[j].y);
        ctx.strokeStyle=`rgba(160,170,255,${.07*(1-d/110)})`;ctx.lineWidth=.6;ctx.stroke();}
    }
    requestAnimationFrame(draw);
  };
  draw();
})();

/* ── COUNTERS ────────────────────────────────────── */
const counterObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.to, t0 = performance.now();
    const tick = now => {
      const p = Math.min((now-t0)/1800, 1);
      el.textContent = Math.floor((1-Math.pow(1-p,3))*to).toLocaleString();
      p < 1 ? requestAnimationFrame(tick) : (el.textContent = to.toLocaleString());
    };
    requestAnimationFrame(tick);
    counterObs.unobserve(el);
  });
}, {threshold:.5});
document.querySelectorAll('.hnum').forEach(el => counterObs.observe(el));

/* ── SCROLL REVEAL ───────────────────────────────── */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity = '1'; e.target.style.transform = 'none';
      revealObs.unobserve(e.target);
    }
  });
}, {threshold:.08, rootMargin:'0px 0px -50px 0px'});
document.querySelectorAll('.listing-section,.about-band').forEach(el => {
  el.style.cssText += 'opacity:0;transform:translateY(36px);transition:opacity .65s ease,transform .65s ease';
  revealObs.observe(el);
});

/* ── AUTH NAV ────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  const user  = JSON.parse(localStorage.getItem('currentUser') || 'null');
  const token = localStorage.getItem('authToken');
  const btn   = document.getElementById('navAuthBtn');
  if (user && token) {
    btn.textContent = 'My Dashboard';
    btn.onclick = () => { window.location.href = user.role==='company' ? '../company 1/ats-dashboard.html' : '../student/index.html'; };
  } else {
    btn.onclick = () => { window.location.href = '../Login page/index.html'; };
  }
  document.getElementById('heroInternBtn').onclick = () => document.getElementById('internships-section').scrollIntoView({behavior:'smooth'});
  document.getElementById('heroJobBtn').onclick    = () => document.getElementById('jobs-section').scrollIntoView({behavior:'smooth'});
  loadJobs();
  setupSearch();
  setupPills();
});

/* ── LOAD JOBS ───────────────────────────────────── */
async function loadJobs() {
  try {
    const res = await fetch(API_URL + '/api/jobs');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    ALL_JOBS = (await res.json()).jobs || [];
  } catch(e) {
    ALL_JOBS = [];
    const err = `<div class="empty-box"><div class="eico">⚠️</div><h3>Can't reach server</h3><p>Run <code>node server.js</code> then refresh</p></div>`;
    document.getElementById('jobCardsContainer').innerHTML = err;
    document.getElementById('internshipsContainer').innerHTML = err;
    return;
  }
  renderSection(ALL_JOBS.filter(j=>!isIntern(j)), 'jobCardsContainer');
  renderSection(ALL_JOBS.filter(j=>isIntern(j)),  'internshipsContainer', true);
  // Fill dropdowns
  const locs  = [...new Set(ALL_JOBS.map(j=>j.location).filter(Boolean))].sort();
  const types = [...new Set(ALL_JOBS.map(j=>j.type).filter(Boolean))].sort();
  const loc = document.getElementById('locationFilter'), rol = document.getElementById('roleFilter');
  locs.forEach(v  => { const o=new Option(v,v); loc.add(o); });
  types.forEach(v => { const o=new Option(v,v); rol.add(o); });
}

const isIntern = j => (j.type||'').toLowerCase().includes('intern');

function kickerClass(type) {
  const t=(type||'').toLowerCase();
  if(t.includes('intern'))   return 'kicker-intern';
  if(t.includes('part'))     return 'kicker-part';
  if(t.includes('remote'))   return 'kicker-remote';
  if(t.includes('contract')) return 'kicker-contract';
  return 'kicker-full';
}

function buildCard(job, delay) {
  const intern = isIntern(job);
  const sal = (job.sal_min && job.sal_max)
    ? `₹${(+job.sal_min).toLocaleString()} – ₹${(+job.sal_max).toLocaleString()}/${intern?'mo':'yr'}`
    : job.sal_min ? `₹${(+job.sal_min).toLocaleString()}+` : 'Competitive';
  const skills = Array.isArray(job.skills) ? job.skills : [];
  const vb = job.is_verified ? `<span class="vbadge">✓</span>` : '';
  return `<div class="job-card" style="animation-delay:${delay}ms" data-type="${job.type||''}">
    <span class="card-kicker ${kickerClass(job.type)}">${job.type||'Full Time'}</span>
    <div class="card-title">${job.title}</div>
    <div class="card-co">${vb}${job.company_name||'—'}</div>
    <div class="card-meta">
      <span class="cmeta">📍 ${job.location||'TBD'}</span>
      ${job.openings?`<span class="cmeta">👥 ${job.openings} open</span>`:''}
      ${job.experience?`<span class="cmeta">🎓 ${job.experience}</span>`:''}
    </div>
    ${skills.length?`<div class="card-skills">${skills.slice(0,4).map(s=>`<span class="stag">${s}</span>`).join('')}${skills.length>4?`<span class="stag">+${skills.length-4}</span>`:''}</div>`:''}
    <div class="card-bot">
      <span class="card-sal">${sal}</span>
      <button class="btn-view" onclick="openModal(${job.id})">View →</button>
    </div>
  </div>`;
}

function renderSection(jobs, containerId, intern=false) {
  const el = document.getElementById(containerId);
  if (!jobs.length) {
    el.innerHTML = `<div class="empty-box"><div class="eico">${intern?'🎓':'💼'}</div><h3>No ${intern?'internships':'jobs'} posted yet</h3><p>Check back soon!</p></div>`;
    return;
  }
  el.innerHTML = jobs.map((j,i) => buildCard(j, i*70)).join('');
}

/* ── PILLS ───────────────────────────────────────── */
function setupPills() {
  document.querySelectorAll('#jobPills .pill').forEach(p => {
    p.onclick = function() {
      document.querySelectorAll('#jobPills .pill').forEach(x=>x.classList.remove('active'));
      this.classList.add('active');
      const f = this.dataset.filter;
      const jobs = ALL_JOBS.filter(j => !isIntern(j) && (!f || (j.type||'').toLowerCase().includes(f.toLowerCase())));
      renderSection(jobs, 'jobCardsContainer');
    };
  });
}

/* ── SEARCH ──────────────────────────────────────── */
function setupSearch() {
  const inp=document.getElementById('searchInput'),
        loc=document.getElementById('locationFilter'),
        rol=document.getElementById('roleFilter'),
        clr=document.getElementById('clearSearchBtn'),
        bar=document.getElementById('searchResultsBanner'),
        txt=document.getElementById('searchResultsText');

  const run = () => {
    const q=inp.value.trim().toLowerCase(), l=loc.value.toLowerCase(), r=rol.value.toLowerCase();
    if(!q&&!l&&!r){clear();return;}
    const f=ALL_JOBS.filter(j=>{
      const mq=!q||(j.title||'').toLowerCase().includes(q)||(j.company_name||'').toLowerCase().includes(q)||(j.description||'').toLowerCase().includes(q);
      const ml=!l||(j.location||'').toLowerCase().includes(l);
      const mr=!r||(j.type||'').toLowerCase().includes(r);
      return mq&&ml&&mr;
    });
    renderSection(f.filter(j=>!isIntern(j)),'jobCardsContainer');
    renderSection(f.filter(j=>isIntern(j)), 'internshipsContainer',true);
    bar.style.display='flex';
    txt.textContent=`${f.length} result${f.length!==1?'s':''} found`;
    document.getElementById('jobs-section').scrollIntoView({behavior:'smooth'});
  };
  const clear = () => {
    inp.value=loc.value=rol.value=''; bar.style.display='none';
    renderSection(ALL_JOBS.filter(j=>!isIntern(j)),'jobCardsContainer');
    renderSection(ALL_JOBS.filter(j=>isIntern(j)), 'internshipsContainer',true);
  };
  document.getElementById('searchBtn').onclick = run;
  clr.onclick = clear;
  inp.addEventListener('keydown', e => e.key==='Enter' && run());
}

/* ── MODAL ───────────────────────────────────────── */
let _job = null;
function openModal(id) {
  _job = ALL_JOBS.find(j=>j.id===id); if(!_job) return;
  const intern=isIntern(_job);
  const sal=(+_job.sal_min&&+_job.sal_max)?`₹${(+_job.sal_min).toLocaleString()} – ₹${(+_job.sal_max).toLocaleString()} ${intern?'/mo':'/yr'}`:_job.sal_min?`₹${(+_job.sal_min).toLocaleString()}+`:'Competitive';
  document.getElementById('mBadge').textContent = _job.type||'Job';
  document.getElementById('mTitle').textContent = _job.title;
  document.getElementById('mCompany').innerHTML = (_job.company_name||'—') + (_job.is_verified?` <span class="vbadge">✓</span>`:'');
  document.getElementById('mLoc').textContent   = '📍 '+(_job.location||'TBD');
  document.getElementById('mSal').textContent   = '💰 '+sal;
  document.getElementById('mDate').textContent  = '📅 '+new Date(_job.posted_at||Date.now()).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
  document.getElementById('mDesc').textContent  = _job.description||'No description provided.';
  const sk=Array.isArray(_job.skills)?_job.skills:[];
  document.getElementById('mSkills').innerHTML  = sk.length ? sk.map(s=>`<span class="stag">${s}</span>`).join('') : '<span style="opacity:.4;font-size:.8rem">None listed</span>';
  document.getElementById('jobModal').classList.add('open');
  document.body.style.overflow='hidden';
}
function closeModal() {
  document.getElementById('jobModal').classList.remove('open');
  document.body.style.overflow='';
  _job=null;
}
function applyNow() {
  if(!_job) return;
  localStorage.setItem('pendingJobId', _job.id);
  closeModal();
  const user=JSON.parse(localStorage.getItem('currentUser')||'null'), tok=localStorage.getItem('authToken');
  window.location.href=(user&&tok&&user.role==='student') ? '../student/index.html#jobs' : '../Login page/index.html';
}
document.getElementById('jobModal')?.addEventListener('click', e => { if(e.target===e.currentTarget) closeModal(); });