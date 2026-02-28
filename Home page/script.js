document.addEventListener('DOMContentLoaded', function () {
  const slides = document.querySelectorAll('.hero-slider .slide');
  const dots = document.querySelectorAll('.hero-dots .dot');
  const prevBtn = document.querySelector('.hero-arrow.prev');
  const nextBtn = document.querySelector('.hero-arrow.next');
  const loginBtn = document.querySelector('.btn.login');
  
  // Handle login button navigation
  if (loginBtn) {
    loginBtn.addEventListener('click', () => {
      window.location.href = '../Login page/index.html';
    });
  }
  
  // Handle CTA button scroll navigation
  const findInternshipsBtn = document.querySelector('#findInternshipsBtn');
  const exploreJobsBtn = document.querySelector('#exploreJobsBtn');
  
  if (findInternshipsBtn) {
    findInternshipsBtn.addEventListener('click', () => {
      document.getElementById('internships').scrollIntoView({ behavior: 'smooth' });
    });
  }
  
  if (exploreJobsBtn) {
    exploreJobsBtn.addEventListener('click', () => {
      document.getElementById('fresher-jobs').scrollIntoView({ behavior: 'smooth' });
    });
  }

  if (!slides || slides.length === 0) return;

  let idx = 0;
  const total = slides.length;
  const intervalMs = 2500; // 2.5 seconds

  function show(i) {
    idx = (i + total) % total;
    slides.forEach((s, j) => {
      s.classList.toggle('active', j === idx);
    });
    dots.forEach((d, j) => {
      d.classList.toggle('active', j === idx);
    });
  }

  // initial
  show(idx);

  // auto rotate
  let timer = setInterval(() => {
    show(idx + 1);
  }, intervalMs);

  // manual navigation
  if (nextBtn) nextBtn.addEventListener('click', () => {
    clearInterval(timer);
    show(idx + 1);
    timer = setInterval(() => show(idx + 1), intervalMs);
  });

  if (prevBtn) prevBtn.addEventListener('click', () => {
    clearInterval(timer);
    show(idx - 1);
    timer = setInterval(() => show(idx + 1), intervalMs);
  });

  // dot navigation
  dots.forEach((dot) => {
    dot.addEventListener('click', (e) => {
      const dotIdx = parseInt(e.target.dataset.index);
      clearInterval(timer);
      show(dotIdx);
      timer = setInterval(() => show(idx + 1), intervalMs);
    });
  });

  // pause rotation when hovering hero (optional)
  const hero = document.querySelector('.hero');
  if (hero) {
    hero.addEventListener('mouseenter', () => clearInterval(timer));
    hero.addEventListener('mouseleave', () => {
      timer = setInterval(() => {
        show(idx + 1);
      }, intervalMs);
    });
  }

  // subtle neon flicker for hero title + logo glow
  const heroTitle = document.querySelector('.hero-content h1');
  const logo = document.querySelector('.logo');

  function randomFlicker() {
    if (!heroTitle) return;
    heroTitle.classList.add('flicker');
    setTimeout(() => heroTitle.classList.remove('flicker'), 120 + Math.random() * 140);
    setTimeout(randomFlicker, 2000 + Math.random() * 4200);
  }

  setTimeout(randomFlicker, 1500);

  if (logo) {
    setInterval(() => {
      logo.style.transition = 'filter 600ms ease';
      logo.style.filter = 'drop-shadow(0 0 22px rgba(106,92,255,0.22)) drop-shadow(0 0 12px rgba(0,212,255,0.08))';
      setTimeout(() => (logo.style.filter = ''), 900 + Math.random() * 900);
    }, 4500 + Math.random() * 3000);
  }

  // Scroll Animation Observer
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (entry.target.classList.contains('course-card')) {
          entry.target.classList.add('fade-scale');
        }
        if (entry.target.classList.contains('fresher-jobs') || entry.target.classList.contains('placement-courses')) {
          entry.target.classList?.add('in-view');
          entry.target.querySelector('h2')?.classList.add('in-view');
        }
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, 50);
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.course-card').forEach((card, index) => {
    card.classList.add(`stagger-${(index % 4) + 1}`);
    observer.observe(card);
  });

  document.querySelectorAll('.fresher-jobs h2, .placement-courses h2').forEach(heading => {
    observer.observe(heading);
    heading.classList.add('slide-left');
  });

  document.querySelectorAll('.fresher-jobs, .placement-courses').forEach(section => {
    observer.observe(section);
    section.classList.add('section-gradient');
  });

  const searchCard = document.querySelector('.search-card');
  if (searchCard) {
    observer.observe(searchCard);
    searchCard.classList.add('fade-up');
  }

  document.addEventListener('mousemove', (e) => {
    const cards = document.querySelectorAll('.job-card, .course-card');
    cards.forEach(card => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      card.style.setProperty('--rotateX', ((y - 0.5) * 5) + 'deg');
      card.style.setProperty('--rotateY', ((x - 0.5) * 5) + 'deg');
    });
  });
});


const sections = document.querySelectorAll(".job-cards");

const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const cards = entry.target.querySelectorAll(".job-card");
            cards.forEach((card, index) => {
                setTimeout(() => {
                    card.classList.add("show");
                }, index * 120);
            });
            sectionObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.6
});

sections.forEach(section => {
    sectionObserver.observe(section);
});


// ═══════════════════════════════════════════
//  DYNAMIC JOB & INTERNSHIP LOADING
//  Reads from localStorage('globalJobs') — 
//  written by the Company dashboard when a job is posted.
// ═══════════════════════════════════════════

function loadJobsFromStorage() {
    try {
        return JSON.parse(localStorage.getItem('globalJobs') || '[]');
    } catch(e) {
        return [];
    }
}

function renderDynamicJobs() {
    const allJobs = loadJobsFromStorage();

    const jobs        = allJobs.filter(j => j.type !== 'Internship').reverse();
    const internships = allJobs.filter(j => j.type === 'Internship').reverse();

    const jobsContainer   = document.getElementById('jobCardsContainer');
    const internsContainer = document.getElementById('internshipsContainer');

    if (!jobsContainer || !internsContainer) return;

    // ── Jobs ──
    if (jobs.length === 0) {
        jobsContainer.innerHTML = '<p style="color:rgba(200,210,240,0.35);padding:40px 0;text-align:center;">No jobs posted yet. Check back soon!</p>';
    } else {
        jobsContainer.innerHTML = jobs.map((job, i) => {
            const salary = (job.salMin && job.salMax)
                ? `💰 ₹ ${job.salMin} - ${job.salMax} /year`
                : job.salMin ? `💰 ₹ ${job.salMin}+ /year` : '💰 Competitive salary';
            return `
            <div class="job-card" data-category="All ${job.type || ''}">
                <div class="hiring-badge">📈 Actively hiring</div>
                <div class="job-title">${job.title || 'Untitled Job'}</div>
                <div class="company-name">${job.company_name || ''}</div>
                <div class="job-location">📍 ${job.location || 'Location TBD'}</div>
                <div class="job-salary">${salary}</div>
                <div class="job-footer">
                    <span class="job-label">Job</span>
                    <a href="javascript:void(0)" class="view-details" onclick="openJobModal(${i},'job')">View details →</a>
                </div>
            </div>`;
        }).join('');
    }

    // ── Internships ──
    if (internships.length === 0) {
        internsContainer.innerHTML = '<p style="color:rgba(200,210,240,0.35);padding:40px 0;text-align:center;">No internships posted yet. Check back soon!</p>';
    } else {
        internsContainer.innerHTML = internships.map((job, i) => {
            const salary = (job.salMin && job.salMax)
                ? `💰 ₹ ${job.salMin} - ${job.salMax} /month`
                : job.salMin ? `💰 Stipend: ₹ ${job.salMin} /month` : '💰 Stipend available';
            return `
            <div class="job-card" data-category="All">
                <div class="hiring-badge">📈 Actively hiring</div>
                <div class="job-title">${job.title || 'Untitled Internship'}</div>
                <div class="company-name">${job.company_name || ''}</div>
                <div class="job-location">📍 ${job.location || 'Location TBD'}</div>
                <div class="job-salary">${salary}</div>
                <div class="job-footer">
                    <span class="job-label">Internship</span>
                    <a href="javascript:void(0)" class="view-details" onclick="openJobModal(${i},'internship')">View details →</a>
                </div>
            </div>`;
        }).join('');
    }

    // Re-bind filter pills after DOM update
    bindFilterPills();
}

function bindFilterPills() {
    const pills    = document.querySelectorAll('.filter-pills .pill');
    const allCards = document.querySelectorAll('#jobCardsContainer .job-card');
    pills.forEach(pill => {
        pill.onclick = function () {
            pills.forEach(p => p.classList.remove('active'));
            this.classList.add('active');
            const selected = this.textContent.trim();
            allCards.forEach(card => {
                const cats = (card.getAttribute('data-category') || '').split(' ');
                card.style.display = (selected === 'All' || cats.includes(selected)) ? '' : 'none';
            });
        };
    });
}

// ── Job Detail Modal ──
let _currentJob = null;

function openJobModal(index, type) {
    const allJobs = loadJobsFromStorage();
    const list = (type === 'job')
        ? allJobs.filter(j => j.type !== 'Internship').reverse()
        : allJobs.filter(j => j.type === 'Internship').reverse();
    const job = list[index];
    if (!job) return;
    _currentJob = job;

    document.getElementById('modalJobTitle').textContent  = job.title || 'Untitled';
    document.getElementById('modalCompany').textContent   = job.company_name || 'Company';
    document.getElementById('modalType').textContent      = job.type || 'Full Time';
    document.getElementById('modalLocation').textContent  = '📍 ' + (job.location || 'Location TBD');
    const sal = (job.salMin && job.salMax)
        ? `₹ ${job.salMin} - ${job.salMax}` + (type === 'internship' ? ' /month' : ' /year')
        : job.salMin ? `₹ ${job.salMin}+` : 'Competitive';
    document.getElementById('modalSalary').textContent    = '💰 ' + sal;
    document.getElementById('modalPosted').textContent    = '📅 ' + (job.posted_date || 'Recently');
    document.getElementById('modalDescription').textContent = job.desc || 'No description provided.';

    const skillsEl = document.getElementById('modalSkills');
    skillsEl.innerHTML = (job.skills && job.skills.length)
        ? job.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')
        : '<span style="color:rgba(200,210,240,0.4);font-size:0.85rem;font-style:italic;">No specific skills listed</span>';

    document.getElementById('jobDetailModal').classList.add('open');
}

function closeJobModal() {
    document.getElementById('jobDetailModal').classList.remove('open');
    _currentJob = null;
}

function applyFromModal() {
    if (!_currentJob) return;
    localStorage.setItem('pendingApplication', JSON.stringify(_currentJob));
    closeJobModal();
    window.location.href = '../Login page/index.html';
}

// ── Theme Switcher ──
document.addEventListener('DOMContentLoaded', () => {
    const switcher  = document.getElementById('themeSwitcher');
    const themeLink = document.getElementById('theme-style');
    const themes    = ['style.css', 'style2.css', 'style3.css', 'style4.css'];
    const savedIndex = parseInt(localStorage.getItem('globalThemeIndex') || '0');

    if (themeLink) {
        const isSubPage = window.location.pathname.includes('/internships/') ||
                          window.location.pathname.includes('/jobs/');
        const prefix = isSubPage ? '../Home page/' : '';
        themeLink.setAttribute('href', prefix + themes[savedIndex]);
    }

    if (switcher) {
        switcher.selectedIndex = savedIndex;
        switcher.addEventListener('change', function () {
            localStorage.setItem('globalThemeIndex', this.selectedIndex);
            location.reload();
        });
    }
});

// Run on load
document.addEventListener('DOMContentLoaded', renderDynamicJobs);