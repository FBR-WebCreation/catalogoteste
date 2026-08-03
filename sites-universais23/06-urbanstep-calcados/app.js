
const whatsapp = "5511990034966";
const products = [
{id:1,name:"Air Motion X",brand:"Nike",category:"Corrida",price:599.9,old:699.9,badge:"Lançamento",img:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",sizes:[38,39,40,41,42]},
{id:2,name:"Street Court Classic",brand:"Adidas",category:"Lifestyle",price:449.9,badge:"Mais vendido",img:"https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=900&q=85",sizes:[36,37,38,39,40]},
{id:3,name:"Velocity Runner",brand:"Puma",category:"Corrida",price:379.9,old:429.9,badge:"Oferta",img:"https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=85",sizes:[38,39,40,41,42,43]},
{id:4,name:"Urban 574",brand:"New Balance",category:"Casual",price:649.9,badge:"Novo",img:"https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=900&q=85",sizes:[37,38,39,40,41]},
{id:5,name:"Old School Black",brand:"Vans",category:"Skate",price:399.9,badge:"Clássico",img:"https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=900&q=85",sizes:[35,36,37,38,39,40]},
{id:6,name:"Chuck Urban High",brand:"Converse",category:"Lifestyle",price:349.9,badge:"Ícone",img:"https://images.unsplash.com/photo-1494496195158-c3becb4f2475?auto=format&fit=crop&w=900&q=85",sizes:[35,36,37,38,39,40,41]},
{id:7,name:"Court Vision White",brand:"Nike",category:"Casual",price:499.9,badge:"Exclusivo",img:"https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=85",sizes:[37,38,39,40,41,42]},
{id:8,name:"Retro Suede",brand:"Puma",category:"Lifestyle",price:429.9,badge:"Retro",img:"https://images.unsplash.com/photo-1584735175315-9d5df23860e6?auto=format&fit=crop&w=900&q=85",sizes:[36,37,38,39,40,41]}
];
let activeCategory="Todos",activeBrand="",query="",sortMode="featured";
let cart=JSON.parse(localStorage.getItem("urbanCart")||"[]");
let wishlist=JSON.parse(localStorage.getItem("urbanWish")||"[]");
const grid=document.getElementById("productGrid");
const money=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});

function renderProducts(){
 let list=products.filter(p=>(activeCategory==="Todos"||p.category===activeCategory)&&(!activeBrand||p.brand===activeBrand)&&(`${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(query.toLowerCase())));
 if(sortMode==="low")list.sort((a,b)=>a.price-b.price);
 if(sortMode==="high")list.sort((a,b)=>b.price-a.price);
 if(sortMode==="new")list.sort((a,b)=>b.id-a.id);
 grid.innerHTML=list.map(p=>`<article class="product">
 <div class="product-media"><img src="${p.img}" alt="${p.name}"><span class="badge">${p.badge}</span><button class="wish ${wishlist.includes(p.id)?"active":""}" onclick="toggleWish(${p.id})">♡</button></div>
 <div class="product-body"><div class="product-meta"><span>${p.brand}</span><span>${p.category}</span></div><h3>${p.name}</h3>
 <div class="price"><strong>${money(p.price)}</strong>${p.old?`<del>${money(p.old)}</del>`:""}</div>
 <div class="sizes">${p.sizes.map(s=>`<button onclick="selectSize(this)">${s}</button>`).join("")}</div>
 <button class="add-btn" onclick="addCart(${p.id},this)">Adicionar à sacola</button></div></article>`).join("")||"<p>Nenhum produto encontrado.</p>";
}
window.selectSize=btn=>{btn.parentElement.querySelectorAll("button").forEach(b=>b.classList.remove("selected"));btn.classList.add("selected")}
window.addCart=(id,btn)=>{const card=btn.closest(".product");const selected=card.querySelector(".sizes .selected");if(!selected){alert("Escolha um tamanho.");return}const size=selected.textContent;const found=cart.find(i=>i.id===id&&i.size===size);found?found.qty++:cart.push({id,size,qty:1});save();openDrawer("cart")}
window.toggleWish=id=>{wishlist=wishlist.includes(id)?wishlist.filter(x=>x!==id):[...wishlist,id];localStorage.setItem("urbanWish",JSON.stringify(wishlist));renderProducts();renderWish();counts()}
function save(){localStorage.setItem("urbanCart",JSON.stringify(cart));renderCart();counts()}
function counts(){document.getElementById("cartCount").textContent=cart.reduce((a,b)=>a+b.qty,0);document.getElementById("wishCount").textContent=wishlist.length}
function renderCart(){const el=document.getElementById("cartItems");el.innerHTML=cart.map((i,idx)=>{const p=products.find(x=>x.id===i.id);return `<div class="cart-item"><img src="${p.img}"><div><strong>${p.name}</strong><small>${p.brand} • Tam. ${i.size}</small><small>${i.qty} × ${money(p.price)}</small></div><button onclick="removeCart(${idx})">×</button></div>`}).join("")||"<p>Sua sacola está vazia.</p>";document.getElementById("cartTotal").textContent=money(cart.reduce((t,i)=>t+products.find(p=>p.id===i.id).price*i.qty,0))}
window.removeCart=idx=>{cart.splice(idx,1);save()}
function renderWish(){document.getElementById("wishItems").innerHTML=wishlist.map(id=>{const p=products.find(x=>x.id===id);return `<div class="cart-item"><img src="${p.img}"><div><strong>${p.name}</strong><small>${p.brand}</small><small>${money(p.price)}</small></div><button onclick="toggleWish(${id})">×</button></div>`}).join("")||"<p>Você ainda não favoritou nenhum produto.</p>"}
function openDrawer(type){document.getElementById(type==="cart"?"cartDrawer":"wishDrawer").classList.add("open");document.getElementById("overlay").classList.add("show")}
function closeAll(){document.querySelectorAll(".drawer,.modal").forEach(e=>e.classList.remove("open","show"));document.getElementById("overlay").classList.remove("show")}
document.querySelectorAll(".filter").forEach(b=>b.onclick=()=>{document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));b.classList.add("active");activeCategory=b.dataset.category;activeBrand="";renderProducts()})
document.querySelectorAll("[data-brand]").forEach(b=>b.onclick=()=>{activeBrand=b.dataset.brand;document.getElementById("catalogo").scrollIntoView();renderProducts()})
document.getElementById("sortSelect").onchange=e=>{sortMode=e.target.value;renderProducts()}
document.getElementById("globalSearch").oninput=e=>{query=e.target.value;renderProducts()}
document.getElementById("searchToggle").onclick=()=>document.getElementById("searchPanel").classList.add("open");
document.getElementById("closeSearch").onclick=()=>document.getElementById("searchPanel").classList.remove("open");
document.getElementById("cartBtn").onclick=()=>openDrawer("cart");document.getElementById("wishlistBtn").onclick=()=>openDrawer("wish");
document.getElementById("closeCart").onclick=closeAll;document.getElementById("closeWish").onclick=closeAll;document.getElementById("overlay").onclick=closeAll;
document.getElementById("menuBtn").onclick=()=>document.getElementById("nav").classList.toggle("open");
document.getElementById("clubBtn").onclick=()=>{document.getElementById("clubModal").classList.add("show");document.getElementById("overlay").classList.add("show")};document.getElementById("closeClub").onclick=closeAll;
document.getElementById("checkoutBtn").onclick=()=>{if(!cart.length)return alert("Sua sacola está vazia.");let text="Olá! Quero finalizar este pedido na UrbanStep:%0A%0A";cart.forEach(i=>{const p=products.find(x=>x.id===i.id);text+=`• ${p.name} | Tam. ${i.size} | Qtd. ${i.qty} | ${money(p.price*i.qty)}%0A`});text+=`%0ATotal: ${document.getElementById("cartTotal").textContent}`;window.open(`https://wa.me/${whatsapp}?text=${text}`,"_blank")}
document.getElementById("newsletterForm").onsubmit=e=>{e.preventDefault();const n=document.getElementById("newsName").value;const f=document.getElementById("newsPhone").value;window.open(`https://wa.me/${whatsapp}?text=Olá! Quero participar das novidades da UrbanStep.%0ANome: ${encodeURIComponent(n)}%0AWhatsApp: ${encodeURIComponent(f)}`,"_blank")}
renderProducts();renderCart();renderWish();counts();
