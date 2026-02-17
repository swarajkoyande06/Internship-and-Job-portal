function switchUser(type) {
    const studentSection = document.getElementById('student-fields');
    const companySection = document.getElementById('company-fields');
    const sBtn = document.getElementById('btnStudent');
    const cBtn = document.getElementById('btnCompany');

    // Fields that are mandatory for students
    const studentReqFields = [
        'stdPhone', 'stdBirthDate'
    ];

    if (type === 'student') {
        studentSection.style.display = 'block';
        companySection.style.display = 'none';
        sBtn.classList.add('active');
        cBtn.classList.remove('active');
        
        // Set student fields back to required
        studentReqFields.forEach(id => {
            const field = document.getElementById(id);
            if (field) field.required = true;
        });
    } else {
        studentSection.style.display = 'none';
        companySection.style.display = 'block';
        cBtn.classList.add('active');
        sBtn.classList.remove('active');
        
        // Disable student required fields so Company can submit
        studentReqFields.forEach(id => {
            const field = document.getElementById(id);
            if (field) field.required = false;
        });
    }
}

// Calculate age from birth date
function calculateAge(birthDate) {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    
    return age;
}

// Handle birth date change
document.addEventListener('DOMContentLoaded', function() {
    const birthDateInput = document.getElementById('stdBirthDate');
    const ageInput = document.getElementById('stdAge');

    if (birthDateInput) {
        birthDateInput.addEventListener('change', function() {
            if (this.value) {
                const birthDate = new Date(this.value);
                const age = calculateAge(birthDate);
                ageInput.value = age;
            }
        });
    }

    // Handle registration form submit
    const registrationForm = document.getElementById('registrationForm');
    if (registrationForm) {
        registrationForm.addEventListener('submit', handleRegistration);
    }
});

async function handleRegistration(e) {
    e.preventDefault();
    
    const email = document.getElementById('userEmail').value.trim();
    const password = document.getElementById('password').value;
    const passwordRepeat = document.getElementById('passwordRepeat').value;
    const companyFields = document.getElementById('company-fields');
    const role = (companyFields.style.display !== 'none') ? 'company' : 'student';

    if (!email || !password) { 
        alert('Please provide email and password'); 
        return; 
    }
    if (password !== passwordRepeat) { 
        alert('Passwords do not match'); 
        return; 
    }

    // Build registration data
    const registrationData = {
        email: email,
        password: password,
        role: role
    };

    // Add student fields if registering as student
    if (role === 'student') {
        registrationData.name = document.getElementById('fullName').value || null;
        registrationData.phone = document.getElementById('stdPhone').value || null;
        registrationData.birth_date = document.getElementById('stdBirthDate').value || null;
        registrationData.age = document.getElementById('stdAge').value || null;
        registrationData.gender = document.getElementById('genderSelect').value || null;
        registrationData.qualification = document.getElementById('qualificationInput').value || null;
    }

    // Add company fields if registering as company
    if (role === 'company') {
        registrationData.company_name = document.getElementById('companyName').value || null;
        registrationData.contact_person = document.getElementById('companyContact').value || null;
        registrationData.website = document.getElementById('companyWebsite').value || null;
        registrationData.company_location = document.getElementById('companyLocation').value || null;
    }

    try {
        const response = await fetch('http://localhost:3000/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(registrationData)
        });

        const data = await response.json();

        if (!response.ok) {
            alert('Registration failed: ' + (data.error || 'Unknown error'));
            return;
        }

        alert('Registration successful! Redirecting...');
        
        // Store user data and redirect based on role
        localStorage.setItem('userProfile', JSON.stringify(data));

        // For company, also store the company-specific profile info
        // so the dashboard can personalise it immediately
        if (role === 'company') {
            const companyProfile = {
                company_name:     document.getElementById('companyName').value    || 'My Company',
                contact_person:   document.getElementById('companyContact').value || '',
                website:          document.getElementById('companyWebsite').value || '',
                company_location: document.getElementById('companyLocation').value|| '',
                email:            email,
                role:             'company'
            };
            localStorage.setItem('companyProfile', JSON.stringify(companyProfile));
            window.location.href = '../company 1/index.html';
        } else {
            const studentProfile = {
                name:          document.getElementById('fullName').value           || '',
                email:         email,
                phone:         document.getElementById('stdPhone').value          || '',
                birth_date:    document.getElementById('stdBirthDate').value      || '',
                age:           document.getElementById('stdAge').value            || '',
                gender:        document.getElementById('genderSelect').value      || '',
                qualification: document.getElementById('qualificationInput').value || '',
                role:          'student'
            };
            localStorage.setItem('studentProfile', JSON.stringify(studentProfile));
            window.location.href = '../student/index.html';
        }
    } catch (error) {
        console.error('Registration error:', error);
        alert('Registration failed: ' + error.message);
    }
}