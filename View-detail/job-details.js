const job = JSON.parse(localStorage.getItem("selectedJob"));

document.getElementById("jobTitle").innerText = job.title;

// Show company name with verified badge if applicable
const companyNameEl = document.getElementById("companyName");
companyNameEl.innerText = job.company;

// Check if company is verified and show badge
const verifiedCompanies = JSON.parse(localStorage.getItem('verifiedCompanies') || '[]');
const allUsers = JSON.parse(localStorage.getItem('users') || '[]');
// Find company user by company_name matching job.company
const companyUser = allUsers.find(u => u.role === 'company' && (u.company_name === job.company || u.name === job.company));
if (companyUser && verifiedCompanies.includes(companyUser.email)) {
    const badge = document.createElement('span');
    badge.title = 'Verified Company';
    badge.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;background:#1DA1F2;color:#fff;border-radius:50%;width:22px;height:22px;font-size:13px;font-weight:bold;margin-left:8px;vertical-align:middle;';
    badge.textContent = '✓';
    companyNameEl.parentNode.insertBefore(badge, companyNameEl.nextSibling);
}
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