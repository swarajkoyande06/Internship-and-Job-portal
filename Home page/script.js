document.addEventListener('DOMContentLoaded', function () {
  const slides = document.querySelectorAll('.hero-slider .slide');
  const dots = document.querySelectorAll('.hero-dots .dot');
  const prevBtn = document.querySelector('.hero-arrow.prev');
  const nextBtn = document.querySelector('.hero-arrow.next');
  const loginBtn = document.querySelector('.btn.login');
  const filterPills = document.querySelectorAll('.filter-pills .pill');
  const jobCards = document.querySelectorAll('.job-cards .job-card');
  
  // Handle login button navigation
  if (loginBtn) {
    loginBtn.addEventListener('click', () => {
      window.location.href = '../registration/index.html';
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
  
  // Handle filter pill functionality
  filterPills.forEach(pill => {
    pill.addEventListener('click', function() {
      // Remove active class from all pills
      filterPills.forEach(p => p.classList.remove('active'));
      // Add active class to clicked pill
      this.classList.add('active');
      
      // Get the selected category
      const selectedCategory = this.textContent.trim();
      
      // Filter job cards based on selected category
      jobCards.forEach(card => {
        const cardCategories = card.getAttribute('data-category').split(' ');
        if (cardCategories.includes(selectedCategory)) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
  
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
        // Add scroll animation classes only for course cards
        if (entry.target.classList.contains('course-card')) {
          entry.target.classList.add('fade-scale');
        }
        if (entry.target.classList.contains('fresher-jobs') || entry.target.classList.contains('placement-courses')) {
          entry.target.classList?.add('in-view');
          entry.target.querySelector('h2')?.classList.add('in-view');
        }

        // Add visible class for animations
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, 50);

        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Observe all job cards without animation
  document.querySelectorAll('.job-card').forEach((card, index) => {
    observer.observe(card);
  });

  document.querySelectorAll('.course-card').forEach((card, index) => {
    card.classList.add(`stagger-${(index % 4) + 1}`);
    observer.observe(card);
  });

  // Observe section headings
  document.querySelectorAll('.fresher-jobs h2, .placement-courses h2').forEach(heading => {
    observer.observe(heading);
    heading.classList.add('slide-left');
  });

  // Observe sections
  document.querySelectorAll('.fresher-jobs, .placement-courses').forEach(section => {
    observer.observe(section);
    section.classList.add('section-gradient');
  });

  // Search card animation
  const searchCard = document.querySelector('.search-card');
  if (searchCard) {
    observer.observe(searchCard);
    searchCard.classList.add('fade-up');
  }

  // Add parallax effect on mouse move for enhanced visual
  document.addEventListener('mousemove', (e) => {
    const cards = document.querySelectorAll('.job-card, .course-card');
    cards.forEach(card => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      
      const rotateX = (y - 0.5) * 5;
      const rotateY = (x - 0.5) * 5;
      
      card.style.setProperty('--rotateX', rotateX + 'deg');
      card.style.setProperty('--rotateY', rotateY + 'deg');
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
const cards = document.querySelectorAll(".job-card");

cards.forEach(card => {

    // Desktop hover
    card.addEventListener("mouseenter", () => {
        card.classList.add("lift");
    });

    card.addEventListener("mouseleave", () => {
        card.classList.remove("lift");
    });

    // Mobile touch
    card.addEventListener("touchstart", () => {
        card.classList.add("lift");
    });

    card.addEventListener("touchend", () => {
        card.classList.remove("lift");
    });

});


document.addEventListener('DOMContentLoaded', () => {
    const switcher = document.getElementById('themeSwitcher');
    const themeLink = document.getElementById('theme-style');

    // 1. Get the saved theme index from browser memory
    const savedIndex = localStorage.getItem('globalThemeIndex') || 0;

    // 2. Apply the theme to the current page
    if (themeLink) {
        // If we are on a subpage (Internships/Jobs), we need the "../" path
        // We detect this by checking if the current URL contains those folders
        const isSubPage = window.location.pathname.includes('/internships/') || 
                         window.location.pathname.includes('/jobs/');
        
        const pathPrefix = isSubPage ? "../Home page/" : "";
        
        // Define our theme files
        const themes = ["style.css", "style2.css", "style3.css", "style4.css"];
        themeLink.setAttribute('href', pathPrefix + themes[savedIndex]);
    }

    // 3. Setup the Switcher (Only if it exists on this page)
    if (switcher) {
        switcher.selectedIndex = savedIndex;
        switcher.addEventListener('change', function() {
            localStorage.setItem('globalThemeIndex', this.selectedIndex);
            // Refresh the current page to apply changes
            location.reload(); 
        });
    }
});

const user = localStorage.getItem("user");

if(user){
    document.querySelector(".login-btn").style.display="none";
    document.getElementById("userMenu").style.display="block";
    document.getElementById("username").innerText = user;
}
function logout(){
    localStorage.removeItem("user");
    window.location.href="login.html";
}
const job = JSON.parse(localStorage.getItem("selectedJob"));

document.getElementById("jobTitle").innerText = job.title;
document.getElementById("companyName").innerText = job.company;
document.getElementById("jobType").innerText = job.type;
document.getElementById("location").innerText = job.location;
document.getElementById("salary").innerText = job.salary;
document.getElementById("about").innerText = job.about;

job.resp.forEach(r=>{
let li=document.createElement("li");
li.innerText=r;
document.getElementById("resp").appendChild(li);
});

job.qual.forEach(q=>{
let li=document.createElement("li");
li.innerText=q;
document.getElementById("qual").appendChild(li);
});

job.skills.forEach(s=>{
let li=document.createElement("li");
li.innerText=s;
document.getElementById("skills").appendChild(li);
});

document.getElementById("applyBtn").onclick=()=>{
const user=localStorage.getItem("user");

if(!user){
alert("Login first!");
window.location="../Login page/login.html";
}
else{
window.location="../Apply/apply.html";
}
}

document.getElementById("logoutBtn").onclick=()=>{
localStorage.removeItem("user");
window.location="../Login page/login.html";
}

// ═══════════════════════════════════════════
//  DYNAMIC JOB & INTERNSHIP LOADING
// ═══════════════════════════════════════════
function loadJobsFromLocalStorage() {
    try {
        const raw = localStorage.getItem('globalJobs');
        console.log('📦 Raw globalJobs from localStorage:', raw);
        
        if (!raw) {
            console.log('⚠️ No globalJobs found in localStorage');
            return [];
        }
        
        const jobs = JSON.parse(raw);
        console.log('✅ Parsed', jobs.length, 'jobs from localStorage');
        return jobs;
    } catch(e) {
        console.error('❌ Error loading jobs:', e);
        return [];
    }
}

function renderDynamicJobs() {
    const allJobs = loadJobsFromLocalStorage();
    console.log('🔍 Total jobs in globalJobs:', allJobs.length);
    console.log('📋 Jobs data:', allJobs);
    
    const jobs = allJobs.filter(j => j.type !== 'Internship').reverse();
    const internships = allJobs.filter(j => j.type === 'Internship').reverse();
    
    console.log('💼 Jobs (non-internship):', jobs.length);
    console.log('🎓 Internships:', internships.length);
    
    const jobsContainer = document.getElementById('jobCardsContainer');
    const internsContainer = document.getElementById('internshipsContainer');
    
    if (!jobsContainer) {
        console.error('❌ jobCardsContainer not found!');
        return;
    }
    if (!internsContainer) {
        console.error('❌ internshipsContainer not found!');
        return;
    }
    
    console.log('✅ Containers found, rendering...');
    
    // Render jobs
    if (jobs.length === 0) {
        jobsContainer.innerHTML = '<div class="empty-jobs-message"><span>📭</span>No jobs posted yet. Check back soon!</div>';
        console.log('ℹ️ No jobs to display - showing empty state');
    } else {
        jobsContainer.innerHTML = jobs.map((job, index) => {
            const salaryText = job.salMin && job.salMax 
                ? `💰 ₹${job.salMin} - ₹${job.salMax} /year`
                : job.salMin 
                ? `💰 ₹${job.salMin}+ /year`
                : '💰 Competitive salary';
            
            return `
            <div class="job-card" data-category="All" data-job-index="${index}">
                <div class="hiring-badge">📈 Actively hiring</div>
                <div class="job-title">${job.title || 'Untitled Job'}</div>
                <div class="company-name">${job.company_name || 'Company'}</div>
                <div class="job-location">📍 ${job.location || 'Location TBD'}</div>
                <div class="job-salary">${salaryText}</div>
                <div class="job-footer">
                    <span class="job-label">Job</span>
                    <a href="javascript:void(0)" class="view-details" onclick="openJobModal(${index}, 'job')">View details →</a>
                </div>
            </div>`;
        }).join('');
        console.log('✅ Rendered', jobs.length, 'job cards');
    }
    
    // Render internships
    if (internships.length === 0) {
        internsContainer.innerHTML = '<div class="empty-jobs-message"><span>📭</span>No internships posted yet. Check back soon!</div>';
        console.log('ℹ️ No internships to display - showing empty state');
    } else {
        internsContainer.innerHTML = internships.map((job, index) => {
            const salaryText = job.salMin && job.salMax 
                ? `💰 ₹${job.salMin} - ₹${job.salMax} /month`
                : job.salMin 
                ? `💰 Stipend: ₹${job.salMin} /month`
                : '💰 Stipend available';
            
            return `
            <div class="job-card" data-category="All" data-job-index="${index}">
                <div class="hiring-badge">📈 Actively hiring</div>
                <div class="job-title">${job.title || 'Untitled Internship'}</div>
                <div class="company-name">${job.company_name || 'Company'}</div>
                <div class="job-location">📍 ${job.location || 'Location TBD'}</div>
                <div class="job-salary">${salaryText}</div>
                <div class="job-footer">
                    <span class="job-label">Internship</span>
                    <a href="javascript:void(0)" class="view-details" onclick="openJobModal(${index}, 'internship')">View details →</a>
                </div>
            </div>`;
        }).join('');
        console.log('✅ Rendered', internships.length, 'internship cards');
    }
    
    console.log('🎉 renderDynamicJobs completed successfully');
}

// ═══════════════════════════════════════════
//  JOB DETAIL MODAL
// ═══════════════════════════════════════════
let currentJobData = null;

function openJobModal(index, type) {
    const allJobs = loadJobsFromLocalStorage();
    const jobs = type === 'job' 
        ? allJobs.filter(j => j.type === 'Full Time' || !j.type || j.type === 'Contract')
        : allJobs.filter(j => j.type === 'Internship');
    
    const job = jobs[index];
    if (!job) return;
    
    currentJobData = job;
    
    // Populate modal
    document.getElementById('modalJobTitle').textContent = job.title || 'Untitled';
    document.getElementById('modalCompany').textContent = job.company_name || 'Company';
    document.getElementById('modalType').textContent = job.type || 'Full Time';
    document.getElementById('modalLocation').textContent = '📍 ' + (job.location || 'Location TBD');
    
    const salaryText = job.salMin && job.salMax 
        ? `₹${job.salMin} - ₹${job.salMax}` + (type === 'internship' ? '/month' : '/year')
        : job.salMin 
        ? `₹${job.salMin}+` + (type === 'internship' ? '/month' : '/year')
        : 'Competitive';
    document.getElementById('modalSalary').textContent = '💰 ' + salaryText;
    
    document.getElementById('modalPosted').textContent = '📅 ' + (job.posted_date || 'Recently');
    document.getElementById('modalDescription').textContent = job.desc || 'No description provided.';
    
    // Skills
    const skillsContainer = document.getElementById('modalSkills');
    if (job.skills && job.skills.length > 0) {
        skillsContainer.innerHTML = job.skills.map(s => `<span class="skill-tag">${s}</span>`).join('');
    } else {
        skillsContainer.innerHTML = '<span style="color:rgba(200,210,240,0.4);font-size:0.85rem;font-style:italic;">No specific skills listed</span>';
    }
    
    // Show modal
    document.getElementById('jobDetailModal').classList.add('open');
}

function closeJobModal() {
    document.getElementById('jobDetailModal').classList.remove('open');
    currentJobData = null;
}

function applyFromModal() {
    if (!currentJobData) return;
    
    // Check if user is logged in
    const userProfile = localStorage.getItem('studentProfile');
    const userToken = localStorage.getItem('userToken');
    
    if (!userProfile && !userToken) {
        alert('Please login as a student to apply for jobs!');
        window.location.href = '../Login page/index.html';
        return;
    }
    
    // Redirect to student dashboard
    alert('Redirecting to your dashboard to complete the application...');
    window.location.href = '../student/index.html';
}

// Load jobs when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 DOMContentLoaded fired - initializing dynamic jobs...');
    renderDynamicJobs();
});

// Expose function globally for manual testing
window.renderDynamicJobs = renderDynamicJobs;
window.testGlobalJobs = function() {
    console.log('=== TESTING GLOBAL JOBS ===');
    const jobs = loadJobsFromLocalStorage();
    console.log('Total jobs:', jobs.length);
    console.table(jobs);
    renderDynamicJobs();
};

console.log('✅ Home page script loaded - dynamic jobs ready');