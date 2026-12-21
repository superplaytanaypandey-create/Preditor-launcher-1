const pages=[...document.querySelectorAll('.page')], nav=[...document.querySelectorAll('.nav')];
function showPage(id){pages.forEach(p=>p.classList.toggle('active',p.id===id));nav.forEach(n=>n.classList.toggle('active',n.dataset.page===id));window.scrollTo({top:0,behavior:'smooth'});}
nav.forEach(n=>n.addEventListener('click',()=>showPage(n.dataset.page)));
document.querySelectorAll('[data-goto]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();showPage(a.dataset.goto)}));
document.getElementById('year').textContent=new Date().getFullYear();
function tick(){const d=new Date();document.getElementById('clock').textContent=[d.getHours(),d.getMinutes(),d.getSeconds()].map(v=>String(v).padStart(2,'0')).join(':')}
tick();setInterval(tick,1000);
const projects=[
{name:'Personal Portfolio',year:'2026',status:'In progress',desc:"A personal corner of the internet to share what I build, what I like and what I'm exploring.",a:'HTML',b:'CSS',tags:['portfolio','web','design']},
{name:'Minecraft Experiments',year:'2026',status:'Exploring',desc:'Gaming experiments, client customisation ideas and small tools built around the games I enjoy.',a:'Minecraft',b:'Java',tags:['gaming','minecraft','experiments']},
{name:'Discord Tools',year:'2026',status:'Concept',desc:'Ideas for useful Discord utilities, community tools and simple automation projects.',a:'JavaScript',b:'Discord',tags:['discord','bots','tools']},
{name:'Digital Lab',year:'2026',status:'Learning',desc:'A collection of web experiments, interface concepts and creative technology tests.',a:'UI design',b:'JavaScript',tags:['creative','technology','learning']}
];let current=0;
function renderProject(){const p=projects[current];document.getElementById('projectName').textContent=p.name;document.getElementById('projectYear').textContent=p.year;document.getElementById('projectStatus').textContent=p.status;document.getElementById('projectDescription').textContent=p.desc;document.getElementById('techOne').textContent=p.a;document.getElementById('techTwo').textContent=p.b;document.getElementById('projectTags').innerHTML=p.tags.map(t=>`<span>${t}</span>`).join('');document.getElementById('dots').innerHTML=projects.map((_,i)=>`<button aria-label="Project ${i+1}" class="${i===current?'active':''}" data-index="${i}"></button>`).join('');document.querySelectorAll('#dots button').forEach(b=>b.addEventListener('click',()=>{current=Number(b.dataset.index);renderProject()}))}
document.getElementById('prevProject').addEventListener('click',()=>{current=(current+projects.length-1)%projects.length;renderProject()});
document.getElementById('nextProject').addEventListener('click',()=>{current=(current+1)%projects.length;renderProject()});renderProject();
document.getElementById('setupLink').addEventListener('click',e=>{e.preventDefault();const t=document.getElementById('toast');t.textContent='Add your PC specs, phone and favourite apps here.';t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)});
document.getElementById('playPreview').addEventListener('click',()=>{const t=document.getElementById('toast');t.textContent='Add your Spotify playlist embed to enable music playback.';t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)});
