// Mock data for applications (Frontend only - no backend connection)
const mockApplications = [
    {
        id: 1,
        name: 'Swaraj Koyande',
        email: 'swaraj@example.com',
        phone: '9876543210',
        position: 'Java Backend',
        qualification: 'B.Tech Computer Science',
        skills: ['Java', 'Spring Boot', 'AWS'],
        status: 'new',
        appliedDate: '2 hours ago'
    },
    {
        id: 2,
        name: 'Karan Bhoir',
        email: 'karan@example.com',
        phone: '8765432109',
        position: 'UX Designer',
        qualification: 'B.Design',
        skills: ['Figma', 'CSS', 'Photoshop'],
        status: 'review',
        appliedDate: '4 hours ago'
    },
    {
        id: 3,
        name: 'Sarah Johnson',
        email: 'sarah@example.com',
        phone: '7654321098',
        position: 'Frontend Developer',
        qualification: 'B.Tech IT',
        skills: ['React', 'JavaScript', 'TypeScript'],
        status: 'shortlisted',
        appliedDate: '1 day ago'
    },
    {
        id: 4,
        name: 'Rajesh Patel',
        email: 'rajesh@example.com',
        phone: '6543210987',
        position: 'Data Scientist',
        qualification: 'M.Tech Data Science',
        skills: ['Python', 'ML', 'Statistics'],
        status: 'new',
        appliedDate: '6 hours ago'
    },
    {
        id: 5,
        name: 'Priya Singh',
        email: 'priya@example.com',
        phone: '5432109876',
        position: 'DevOps Engineer',
        qualification: 'B.Tech CSE',
        skills: ['Docker', 'Kubernetes', 'AWS'],
        status: 'rejected',
        appliedDate: '2 days ago'
    }
];

const mockJobs = [
    {
        id: 1,
        title: 'Senior Java Backend Developer',
        description: 'Looking for experienced Java developers with Spring Boot expertise',
        skills: ['Java', 'Spring Boot', 'MySQL', 'AWS'],
        location: 'Remote',
        applicants: 3
    },
    {
        id: 2,
        title: 'UI/UX Designer',
        description: 'Create amazing user experiences for our web and mobile platforms',
        skills: ['Figma', 'UI Design', 'Prototyping'],
        location: 'Mumbai',
        applicants: 2
    }
];

// Initialize applications on page load
document.addEventListener('DOMContentLoaded', () => {
    displayApplications(mockApplications);
    displayJobs(mockJobs);
    setupEventListeners();
});

// Tab switching
function switchTab(tabName, event) {
    event.preventDefault();
    
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Show selected tab
    const tabElement = document.getElementById(tabName + '-tab');
    if (tabElement) {
        tabElement.classList.add('active');
    }
    
    // Add active class to clicked nav item
    event.target.closest('.nav-item').classList.add('active');
    
    // Update page title
    const titles = {
        'dashboard': 'Dashboard Overview',
        'applicants': 'Applicants (ATS)',
        'jobs': 'Posted Jobs',
        'profile': 'Company Profile'
    };
    document.getElementById('page-title').textContent = titles[tabName];
}

// Display applications
function displayApplications(applications) {
    const grid = document.getElementById('applicantsGrid');
    grid.innerHTML = '';

    applications.forEach(app => {
        const card = document.createElement('div');
        card.className = 'application-card';
        
        const initials = app.name.split(' ').map(n => n[0]).join('');
        const statusClass = `status-${app.status}`;
        const statusText = {
            'new': 'New',
            'review': 'Under Review',
            'shortlisted': 'Shortlisted',
            'rejected': 'Rejected'
        };

        card.innerHTML = `
            <div class="card-header">
                <div style="display: flex; gap: 12px; align-items: start;">
                    <div class="card-avatar">${initials}</div>
                    <div class="card-info">
                        <h3>${app.name}</h3>
                        <p>${app.position}</p>
                    </div>
                </div>
                <div class="status-badge ${statusClass}">${statusText[app.status]}</div>
            </div>
            <div class="card-body">
                <div class="card-field">
                    <strong>Email:</strong> ${app.email}
                </div>
                <div class="card-field">
                    <strong>Phone:</strong> ${app.phone}
                </div>
                <div class="card-field">
                    <strong>Qualification:</strong> ${app.qualification}
                </div>
                <div class="card-field">
                    <strong>Skills:</strong>
                    <div class="card-skills">
                        ${app.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
                    </div>
                </div>
                <div class="card-field">
                    <strong>Applied:</strong> ${app.appliedDate}
                </div>
            </div>
            <div class="card-footer">
                <button class="btn-view" onclick="openApplicationDetail(${app.id})">View Details</button>
            </div>
        `;

        grid.appendChild(card);
    });
}

// Display jobs
function displayJobs(jobs) {
    const list = document.getElementById('jobsList');
    list.innerHTML = '';

    jobs.forEach(job => {
        const item = document.createElement('div');
        item.className = 'job-item';
        
        item.innerHTML = `
            <div class="job-title">${job.title}</div>
            <div class="job-details">
                <div style="margin: 8px 0;">
                    <strong>Location:</strong> ${job.location}
                </div>
                <div style="margin: 8px 0;">
                    <strong>Skills Required:</strong> ${job.skills.join(', ')}
                </div>
                <div style="margin: 8px 0;">
                    <strong>Applications:</strong> ${job.applicants}
                </div>
            </div>
        `;

        list.appendChild(item);
    });
}

// Setup search and filter
function setupEventListeners() {
    const searchBox = document.getElementById('searchBox');
    const statusFilter = document.getElementById('statusFilter');

    searchBox.addEventListener('input', () => {
        filterApplications();
    });

    statusFilter.addEventListener('change', () => {
        filterApplications();
    });
}

// Filter applications
function filterApplications() {
    const searchTerm = document.getElementById('searchBox').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;

    const filtered = mockApplications.filter(app => {
        const matchesSearch = 
            app.name.toLowerCase().includes(searchTerm) ||
            app.email.toLowerCase().includes(searchTerm) ||
            app.skills.some(skill => skill.toLowerCase().includes(searchTerm));
        
        const matchesStatus = !statusFilter || app.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    displayApplications(filtered);
}

// Open application detail modal
function openApplicationDetail(applicationId) {
    const app = mockApplications.find(a => a.id === applicationId);
    
    if (app) {
        // Populate modal
        const initials = app.name.split(' ').map(n => n[0]).join('');
        
        document.getElementById('detailAvatar').textContent = initials;
        document.getElementById('detailName').textContent = app.name;
        document.getElementById('detailPosition').textContent = app.position;
        document.getElementById('detailEmail').textContent = app.email;
        document.getElementById('detailPhone').textContent = app.phone;
        document.getElementById('detailQualification').textContent = app.qualification;
        document.getElementById('detailSkills').textContent = app.skills.join(', ');
        document.getElementById('statusSelect').value = app.status;
        
        // Store current app id for update
        document.getElementById('applicationModal').dataset.currentAppId = applicationId;
        
        // Show modal
        document.getElementById('applicationModal').classList.add('active');
    }
}

// Close modal
function closeModal() {
    document.getElementById('applicationModal').classList.remove('active');
}

// Update status
function updateStatus() {
    const appId = parseInt(document.getElementById('applicationModal').dataset.currentAppId);
    const newStatus = document.getElementById('statusSelect').value;
    
    // Find and update the application
    const app = mockApplications.find(a => a.id === appId);
    if (app) {
        app.status = newStatus;
        
        // Show success message
        alert(`Application status updated to: ${newStatus}`);
        
        // Refresh display
        filterApplications();
        
        // Close modal
        closeModal();
    }
}

// Close modal when clicking outside
document.addEventListener('click', (event) => {
    const modal = document.getElementById('applicationModal');
    if (event.target === modal) {
        closeModal();
    }
});

// Keyboard shortcut - Escape to close modal
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeModal();
    }
});

// Load company profile from registration
function loadCompanyProfile() {
    const companyData = localStorage.getItem('companyProfile');
    if (companyData) {
        try {
            const profile = JSON.parse(companyData);
            
            // Update profile form fields
            const companyNameField = document.getElementById('profileCompanyName');
            const emailField = document.getElementById('profileEmail');
            const contactField = document.getElementById('profileContactPerson');
            const locationField = document.getElementById('profileLocation');
            const websiteField = document.getElementById('profileWebsite');
            
            if (companyNameField) companyNameField.value = profile.companyName || 'TechNova Solutions';
            if (emailField) emailField.value = profile.email || 'hr@technova.com';
            if (contactField) contactField.value = profile.contactPerson || 'Ashish Sarkate';
            if (locationField) locationField.value = profile.location || 'Mumbai, India';
            if (websiteField) websiteField.value = profile.website || 'https://technova.com';
            
            // Update user profile in header
            const userNameHeader = document.querySelector('.user-name');
            if (userNameHeader) userNameHeader.textContent = profile.contactPerson || 'Ashish Sarkate';
        } catch(e) {
            console.log('Could not load company profile:', e);
        }
    }
}

// Load profile on page load
window.addEventListener('DOMContentLoaded', loadCompanyProfile);
// 1. When company posts job
function postJob() {
    // ... job creation ...
    saveGlobalJobs(allJobs);  // ← Auto-saves to DB
}

// 2. When company updates application status
function decide(appIndex, status, name) {
    // ... status update ...
    localStorage.setItem('globalApplications', JSON.stringify(allApps));  // ← Auto-saves
}

// 3. When company updates profile
function saveProfile() {
    // ... profile update ...
    localStorage.setItem(PROFILE_KEY, JSON.stringify(updated));  // ← Auto-saves
}
// BEFORE (localStorage):
localStorage.setItem('globalJobs', JSON.stringify(jobs));

// AFTER (Database):
async function saveJobsToDatabase(jobs) {
    try {
        const response = await fetch('/api/company/jobs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('userToken')}`
            },
            body: JSON.stringify(jobs)
        });
        
        if (!response.ok) throw new Error('Save failed');
        return await response.json();
    } catch(error) {
        console.error('Database save error:', error);
        alert('Failed to save to database');
    }
}

// Use it:
await saveJobsToDatabase(jobs);