const canvas=document.getElementById("universe");
const ctx=canvas.getContext("2d");
const intro=document.getElementById("intro");
const hud=document.getElementById("hud");
const hint=document.getElementById("hint");
const label=document.getElementById("planetLabel");
const world=document.getElementById("world");
const loading=document.getElementById("loading");
const mobileControls=document.getElementById("mobileControls");

const projects=[
{title:"Aurea Maison",category:"JOALHERIA PREMIUM",folder:"08-aurea-maison-joias",description:"Uma experiência editorial e sofisticada para joias, com catálogo, favoritos, guia de medidas e atendimento personalizado.",tags:["E-commerce","Luxo","Catálogo","Mobile"],color:"#d5c1a0",glow:"#f0d8ae",image:"https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1800&q=90"},
{title:"UrbanStep",category:"LOJA DE CALÇADOS",folder:"06-urbanstep-calcados",description:"Uma loja multimarcas moderna com filtros, busca, tamanhos, favoritos, carrinho e jornada de compra completa.",tags:["E-commerce","Moda","Filtros","Carrinho"],color:"#774dff",glow:"#a87cff",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1800&q=90"},
{title:"Brasa Nobre",category:"CHURRASCARIA",folder:"03-brasa-nobre-churrascaria",description:"Uma presença digital intensa para restaurante, com cardápio online, pedidos, reservas e experiência visual rústica.",tags:["Restaurante","Cardápio","Reservas","WhatsApp"],color:"#df542f",glow:"#ff8a46",image:"https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1800&q=90"},
{title:"Calixto's",category:"RESTAURANTE E CAFÉ",folder:"04-calixtos-restaurante",description:"Um ecossistema digital completo para café da manhã, almoço, bolos, encomendas e espetos.",tags:["Gastronomia","Encomendas","Cardápio","Responsivo"],color:"#d59b55",glow:"#ffd28b",image:"https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1800&q=90"},
{title:"Calixto's Nordeste",category:"CULINÁRIA REGIONAL",folder:"05-calixtos-nordestino",description:"Uma experiência inspirada na cultura nordestina, no cordel e na força da gastronomia regional.",tags:["Regional","Cordel","Cardápio","Identidade"],color:"#e4a43b",glow:"#ffe072",image:"https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1800&q=90"},
{title:"Karteem Play",category:"PERSONALIZADOS CRIATIVOS",folder:"02-karteem-divertido",description:"Um universo colorido para festas, personalizados, lembrancinhas e encomendas pelo WhatsApp.",tags:["Criativo","Festas","WhatsApp","Mobile"],color:"#f05fa7",glow:"#ff9bd1",image:"https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1800&q=90"},
{title:"Karteem Studio",category:"PERSONALIZADOS PREMIUM",folder:"01-karteem-quiet-luxury",description:"Minimalismo, elegância e clareza para apresentar produtos personalizados com alto valor percebido.",tags:["Premium","Institucional","Formulário","Minimalista"],color:"#bca989",glow:"#f1dec0",image:"https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1800&q=90"},
{title:"Friends Club",category:"MODA TEMÁTICA",folder:"07-friends-club-roupas",description:"Coleções, variações, favoritos e uma experiência visual inspirada em cultura pop.",tags:["Moda","Coleções","Favoritos","E-commerce"],color:"#d49b72",glow:"#ffd1a5",image:"https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1800&q=90"},
{title:"SiteVault",category:"AGÊNCIA DIGITAL",folder:"09-sitevault-estatico",description:"Catálogo de serviços e projetos digitais, com apresentação comercial e conversão para orçamento.",tags:["Agência","Portfólio","Serviços","Conversão"],color:"#4b72ff",glow:"#82a0ff",image:"https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1800&q=90"}
];

let width=innerWidth,height=innerHeight,dpr=Math.min(devicePixelRatio,2);
let entered=false,worldOpen=false,dragging=false,moved=false;
let pointer={x:width/2,y:height/2};
let camera={x:0,y:0,targetX:0,targetY:0,zoom:1,targetZoom:1};
let hovered=null,selectedIndex=0;
let startDrag={x:0,y:0,cx:0,cy:0};

const stars=Array.from({length:340},()=>({
 x:(Math.random()-.5)*4200,y:(Math.random()-.5)*2800,z:.2+Math.random()*1.2,
 r:.25+Math.random()*1.5,a:.15+Math.random()*.75
}));

const nebulae=Array.from({length:10},()=>({
 x:(Math.random()-.5)*3600,y:(Math.random()-.5)*2400,
 r:220+Math.random()*420,h:210+Math.random()*80,a:.018+Math.random()*.025
}));

const positions=[
 [-720,-330],[0,-440],[690,-280],[-940,240],[-250,180],[480,210],[980,380],[-520,650],[310,650]
];

const planets=projects.map((p,i)=>({
 ...p,x:positions[i][0],y:positions[i][1],radius:32+[50,44,48,38,36,40,34,37,42][i],
 orbit:Math.random()*Math.PI*2,rotation:Math.random()*Math.PI*2,
 rings:i===0||i===4||i===8,moons:i%3===0?2:1
}));

function resize(){
 width=innerWidth;height=innerHeight;dpr=Math.min(devicePixelRatio,2);
 canvas.width=width*dpr;canvas.height=height*dpr;
 canvas.style.width=width+"px";canvas.style.height=height+"px";
 ctx.setTransform(dpr,0,0,dpr,0,0);
}
addEventListener("resize",resize);resize();

function screenPoint(x,y){
 return {x:(x-camera.x)*camera.zoom+width/2,y:(y-camera.y)*camera.zoom+height/2};
}

function hexToRgb(hex){
 const h=hex.replace("#","");
 return {r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),b:parseInt(h.slice(4,6),16)};
}

function drawBackground(time){
 ctx.clearRect(0,0,width,height);
 const bg=ctx.createRadialGradient(width*.5,height*.45,0,width*.5,height*.45,Math.max(width,height));
 bg.addColorStop(0,"#08102a");bg.addColorStop(.48,"#030713");bg.addColorStop(1,"#010207");
 ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);

 nebulae.forEach(n=>{
  const p=screenPoint(n.x,n.y);
  const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,n.r*camera.zoom);
  g.addColorStop(0,`hsla(${n.h},75%,55%,${n.a})`);
  g.addColorStop(1,"transparent");
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,n.r*camera.zoom,0,Math.PI*2);ctx.fill();
 });

 stars.forEach((s,i)=>{
  const p=screenPoint(s.x*s.z,s.y*s.z);
  if(p.x<-20||p.x>width+20||p.y<-20||p.y>height+20)return;
  const twinkle=.65+.35*Math.sin(time*.0015+i);
  ctx.fillStyle=`rgba(220,230,255,${s.a*twinkle})`;
  ctx.beginPath();ctx.arc(p.x,p.y,s.r*(.55+s.z*.3)*camera.zoom,0,Math.PI*2);ctx.fill();
 });
}

function drawOrbit(planet,p){
 ctx.save();ctx.translate(p.x,p.y);ctx.scale(1,.38);
 ctx.strokeStyle="rgba(130,145,190,.09)";ctx.lineWidth=1;
 ctx.beginPath();ctx.arc(0,0,(planet.radius+52)*camera.zoom,0,Math.PI*2);ctx.stroke();ctx.restore();
}

function drawPlanet(planet,index,time){
 const p=screenPoint(planet.x,planet.y);
 const r=planet.radius*camera.zoom;
 if(p.x<-r*4||p.x>width+r*4||p.y<-r*4||p.y>height+r*4)return;
 drawOrbit(planet,p);

 const rgb=hexToRgb(planet.glow);
 const glow=ctx.createRadialGradient(p.x,p.y,r*.3,p.x,p.y,r*2.8);
 glow.addColorStop(0,`rgba(${rgb.r},${rgb.g},${rgb.b},.3)`);
 glow.addColorStop(.35,`rgba(${rgb.r},${rgb.g},${rgb.b},.1)`);
 glow.addColorStop(1,"transparent");
 ctx.fillStyle=glow;ctx.beginPath();ctx.arc(p.x,p.y,r*2.8,0,Math.PI*2);ctx.fill();

 if(planet.rings){
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(-.25);ctx.scale(1,.24);
  ctx.strokeStyle=`rgba(${rgb.r},${rgb.g},${rgb.b},.38)`;ctx.lineWidth=Math.max(1,4*camera.zoom);
  ctx.beginPath();ctx.arc(0,0,r*1.65,0,Math.PI*2);ctx.stroke();ctx.restore();
 }

 const grad=ctx.createRadialGradient(p.x-r*.35,p.y-r*.42,r*.08,p.x,p.y,r);
 grad.addColorStop(0,planet.glow);grad.addColorStop(.42,planet.color);grad.addColorStop(1,"#050711");
 ctx.fillStyle=grad;ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();

 ctx.save();ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.clip();
 for(let k=0;k<7;k++){
  const yy=p.y-r+(k*2*r/6)+Math.sin(time*.0004+k+index)*r*.08;
  ctx.strokeStyle=`rgba(255,255,255,${.025+k*.008})`;ctx.lineWidth=Math.max(1,r*.04);
  ctx.beginPath();ctx.ellipse(p.x+Math.sin(k*2.1)*r*.16,yy,r*.85,r*.14,0,0,Math.PI*2);ctx.stroke();
 }
 ctx.restore();

 ctx.strokeStyle=hovered===planet?"rgba(255,255,255,.9)":"rgba(255,255,255,.18)";
 ctx.lineWidth=hovered===planet?1.5:1;ctx.beginPath();ctx.arc(p.x,p.y,r+6,0,Math.PI*2);ctx.stroke();

 for(let m=0;m<planet.moons;m++){
  const angle=time*.00025*(m+1)+planet.orbit+m*2.8;
  const dist=r*(1.8+m*.45);
  const mx=p.x+Math.cos(angle)*dist,my=p.y+Math.sin(angle)*dist*.38;
  ctx.fillStyle="rgba(210,220,240,.68)";ctx.beginPath();ctx.arc(mx,my,Math.max(1.5,r*.055),0,Math.PI*2);ctx.fill();
 }

 if(camera.zoom>.65){
  ctx.textAlign="center";ctx.fillStyle="rgba(232,236,255,.72)";
  ctx.font=`600 ${Math.max(7,9*camera.zoom)}px Space Grotesk`;
  ctx.fillText(String(index+1).padStart(2,"0"),p.x,p.y+r+24);
 }
 planet.screen={x:p.x,y:p.y,r};
}

function animate(time){
 camera.x+=(camera.targetX-camera.x)*.075;
 camera.y+=(camera.targetY-camera.y)*.075;
 camera.zoom+=(camera.targetZoom-camera.zoom)*.075;
 drawBackground(time);
 planets.forEach((p,i)=>drawPlanet(p,i,time));
 if(entered&&!worldOpen&&!dragging)detectHover();
 requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

function detectHover(){
 hovered=null;
 let best=Infinity;
 planets.forEach(p=>{
  if(!p.screen)return;
  const d=Math.hypot(pointer.x-p.screen.x,pointer.y-p.screen.y);
  if(d<p.screen.r+20&&d<best){hovered=p;best=d}
 });
 if(hovered){
  canvas.style.cursor="pointer";
  label.classList.add("visible");
  label.style.left=Math.min(pointer.x+15,width-220)+"px";
  label.style.top=Math.max(70,Math.min(pointer.y,height-80))+"px";
  document.getElementById("labelCategory").textContent=hovered.category;
  document.getElementById("labelTitle").textContent=hovered.title;
 }else{
  canvas.style.cursor=dragging?"grabbing":"grab";label.classList.remove("visible");
 }
}

function enterUniverse(){
 entered=true;
 intro.classList.add("hidden");hud.classList.add("visible");hint.classList.add("visible");
 if(innerWidth<900)mobileControls.classList.add("visible");
}
document.getElementById("enterUniverse").addEventListener("click",enterUniverse);

canvas.addEventListener("pointerdown",e=>{
 if(!entered||worldOpen)return;
 dragging=true;moved=false;canvas.setPointerCapture(e.pointerId);
 startDrag={x:e.clientX,y:e.clientY,cx:camera.targetX,cy:camera.targetY};
});
canvas.addEventListener("pointermove",e=>{
 pointer={x:e.clientX,y:e.clientY};
 document.getElementById("coordinates").textContent=`X ${Math.round(camera.x).toString().padStart(4,"0")} / Y ${Math.round(camera.y).toString().padStart(4,"0")}`;
 if(dragging){
  const dx=e.clientX-startDrag.x,dy=e.clientY-startDrag.y;
  if(Math.abs(dx)+Math.abs(dy)>7)moved=true;
  camera.targetX=startDrag.cx-dx/camera.zoom;
  camera.targetY=startDrag.cy-dy/camera.zoom;
 }
});
canvas.addEventListener("pointerup",e=>{
 if(!entered||worldOpen)return;
 dragging=false;
 if(!moved&&hovered)openWorld(planets.indexOf(hovered));
});
canvas.addEventListener("wheel",e=>{
 if(!entered||worldOpen)return;
 e.preventDefault();
 camera.targetZoom=Math.max(.55,Math.min(1.5,camera.targetZoom-e.deltaY*.00055));
},{passive:false});

function openWorld(index){
 selectedIndex=(index+projects.length)%projects.length;
 const p=projects[selectedIndex];
 worldOpen=true;
 label.classList.remove("visible");hint.classList.remove("visible");mobileControls.classList.remove("visible");
 camera.targetX=planets[selectedIndex].x;camera.targetY=planets[selectedIndex].y;camera.targetZoom=3.8;
 document.getElementById("worldNumber").textContent=String(selectedIndex+1).padStart(2,"0");
 document.getElementById("worldCategory").textContent=p.category;
 document.getElementById("worldTitle").textContent=p.title;
 document.getElementById("worldDescription").textContent=p.description;
 document.getElementById("worldTags").innerHTML=p.tags.map(t=>`<span>${t}</span>`).join("");
 document.getElementById("worldBg").style.backgroundImage=`url("${p.image}")`;
 document.getElementById("openDemo").href=`${p.folder}/index.html`;
 document.getElementById("requestSimilar").href=`https://wa.me/5511990034966?text=${encodeURIComponent(`Olá! Quero um site inspirado no projeto ${p.title}.`)}`;
 document.getElementById("worldPosition").textContent=`${String(selectedIndex+1).padStart(2,"0")} / ${String(projects.length).padStart(2,"0")}`;
 document.getElementById("projectCounter").textContent=`${String(selectedIndex+1).padStart(2,"0")} / ${String(projects.length).padStart(2,"0")}`;
 document.getElementById("browserUrl").textContent=`fbrwebcreation.com/${p.folder.replace(/^\d+-/,"")}`;
 document.getElementById("projectFrame").src=`${p.folder}/index.html`;
 setTimeout(()=>{world.classList.add("open");world.setAttribute("aria-hidden","false")},470);
}
function closeWorld(){
 world.classList.remove("open");world.setAttribute("aria-hidden","true");
 document.getElementById("projectFrame").src="about:blank";
 setTimeout(()=>{
  worldOpen=false;camera.targetZoom=.85;hint.classList.add("visible");
  if(innerWidth<900)mobileControls.classList.add("visible");
 },500);
}
document.getElementById("backUniverse").addEventListener("click",closeWorld);
document.getElementById("previousWorld").addEventListener("click",()=>openWorld(selectedIndex-1));
document.getElementById("nextWorld").addEventListener("click",()=>openWorld(selectedIndex+1));
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"&&worldOpen)closeWorld();
 if(worldOpen&&e.key==="ArrowRight")openWorld(selectedIndex+1);
 if(worldOpen&&e.key==="ArrowLeft")openWorld(selectedIndex-1);
});

const moveCamera=(dx,dy)=>{camera.targetX+=dx/camera.targetZoom;camera.targetY+=dy/camera.targetZoom};
document.getElementById("mobileLeft").addEventListener("click",()=>moveCamera(-180,0));
document.getElementById("mobileRight").addEventListener("click",()=>moveCamera(180,0));
document.getElementById("mobileUp").addEventListener("click",()=>moveCamera(0,-160));
document.getElementById("mobileDown").addEventListener("click",()=>moveCamera(0,160));

setTimeout(()=>loading.classList.add("hidden"),1500);
setTimeout(()=>{if(!entered)intro.classList.remove("hidden")},1600);
