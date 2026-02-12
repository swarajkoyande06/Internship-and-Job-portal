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
        });