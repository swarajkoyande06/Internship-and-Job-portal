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
