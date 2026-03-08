/**
 * Switch between Student and Company login modes
 */
function switchUser(type) {
    const sBtn = document.getElementById('btnStudent');
    const cBtn = document.getElementById('btnCompany');

    if (type === 'student') {
        sBtn.classList.add('active');
        cBtn.classList.remove('active');
        // You can store the current role in a data attribute or global variable
        document.getElementById('loginForm').dataset.role = 'student';
    } else {
        cBtn.classList.add('active');
        sBtn.classList.remove('active');
        document.getElementById('loginForm').dataset.role = 'company';
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    
    // Set default role on load
    if (loginForm) {
        loginForm.dataset.role = 'student';
        loginForm.addEventListener('submit', handleLogin);
    }
});

/**
 * Handle Login Form Submission
 */
async function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('userEmail').value.trim();
    const password = document.getElementById('password').value;
    const role = e.target.dataset.role;

    if (!email || !password) {
        alert('Please provide both email and password');
        return;
    }

    // Build login data
    const loginData = {
        email: email,
        password: password,
        role: role
    };

    try {
        // Change the URL to your actual login endpoint
        const response = await fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(loginData)
        });

        const data = await response.json();

        if (!response.ok) {
            alert('Login failed: ' + (data.error || 'Invalid credentials'));
            return;
        }

        // 1. Success! Clear ALL previous user data to ensure a fresh page for the new user
        const pendingJob = localStorage.getItem('pendingApplication');
        const savedTheme = localStorage.getItem('dashboardTheme'); // preserve theme preference

        // Wipe every user-specific key so the next user gets a clean slate
        const keysToRemove = [
            'userProfile',
            'studentProfile', 'companyProfile',
            'studentResume', 'studentResumeFile',
            'studentApplications', 'globalApplications',
            'globalJobs', 'jobs'
        ];
        keysToRemove.forEach(k => localStorage.removeItem(k));

        // Restore theme if it existed
        if (savedTheme !== null) localStorage.setItem('dashboardTheme', savedTheme);

        if (pendingJob) {
            alert('Login successful! Redirecting you to apply for the job...');
        } else {
            alert('Login successful! Redirecting...');
        }
        // Server returns { user } with no token — use userProfile as the session marker
        localStorage.setItem('userProfile', JSON.stringify(data.user));

        // 2. If company, persist a companyProfile so the dashboard can personalise
        if (role === 'company') {
            const u = data.user || {};
            const companyProfile = {
                company_name:     u.company_name     || u.name || 'My Company',
                contact_person:   u.contact_person   || u.name || '',
                website:          u.website          || '',
                company_location: u.company_location || '',
                email:            email,
                role:             'company'
            };
            localStorage.setItem('companyProfile', JSON.stringify(companyProfile));
            window.location.href = '../company 1/index.html';
        } else {
            const u = data.user || {};
            const studentProfile = {
                name:          u.name          || '',
                email:         email,
                phone:         u.phone         || '',
                birth_date:    u.birth_date     || '',
                age:           u.age            || '',
                gender:        u.gender         || '',
                qualification: u.qualification  || '',
                role:          'student'
            };
            localStorage.setItem('studentProfile', JSON.stringify(studentProfile));
            window.location.href = '../student/index.html';
        }

    } catch (error) {
        console.error('Login error:', error);
        alert('An error occurred during login. Please try again later.');
    }
}