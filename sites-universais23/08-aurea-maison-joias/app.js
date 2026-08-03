
const whatsapp = "5511990034966";
const products = [
{id:1,name:"Anel Elo Orgânico",category:"Anel",collection:"Linha Casual",price:289.90,old:329.90,badge:"Novo",img:"https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=88"},
{id:2,name:"Brinco Aura",category:"Brinco",collection:"Linha Casual",price:219.90,badge:"Mais vendido",img:"https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=88"},
{id:3,name:"Colar Essência",category:"Colar",collection:"Linha Influência",price:449.90,badge:"Edição limitada",img:"https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=88"},
{id:4,name:"Anel Horizonte",category:"Anel",collection:"Linha Influência",price:359.90,badge:"Autoral",img:"https://images.unsplash.com/photo-1603561596112-db1d8d140b8c?auto=format&fit=crop&w=900&q=88"},
{id:5,name:"Brinco Gota Dourada",category:"Brinco",collection:"Linha Casual",price:189.90,old:229.90,badge:"Oferta",img:"https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=900&q=88"},
{id:6,name:"Pingente Símbolo",category:"Pingente",collection:"Linha Influência",price:249.90,badge:"Exclusivo",img:"https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=88"},
{id:7,name:"Brinco Pérola Contemporânea",category:"Pérola",collection:"Linha Casual",price:279.90,badge:"Clássico",img:"https://images.unsplash.com/photo-1589128777073-263566ae5e4d?auto=format&fit=crop&w=900&q=88"},
{id:8,name:"Colar Linha Fina",category:"Colar",collection:"Linha Casual",price:319.90,badge:"Essencial",img:"https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=88"},
{id:9,name:"Anel Três Formas",category:"Anel",collection:"Linha Influência",price:399.90,badge:"Novo",img:"https://images.unsplash.com/photo-1598560917505-59a3ad559071?auto=format&fit=crop&w=900&q=88"},
{id:10,name:"Brinco Círculo",category:"Brinco",collection:"Linha Casual",price:199.90,badge:"Minimal",img:"https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=900&q=88"},
{id:11,name:"Pingente Memória",category:"Pingente",collection:"Linha Influência",price:339.90,badge:"Personalizável",img:"https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?auto=format&fit=crop&w=900&q=88"},
{id:12,name:"Colar Pérola Única",category:"Pérola",collection:"Linha Casual",price:389.90,badge:"Elegante",img:"https://images.unsplash.com/photo-1599459183200-59c7687a0275?auto=format&fit=crop&w=900&q=88"}
];

let category="Todos",collection="",query="",sortMode="featured",visible=8;
let cart=JSON.parse(localStorage.getItem("aureaCart")||"[]");
let wish=JSON.parse(localStorage.getItem("aureaWish")||"[]");
const money=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});

function filtered(){
 let list=products.filter(p=>(category==="Todos"||p.category===category)&&(!collection||p.collection===collection)&&(`${p.name} ${p.category} ${p.collection}`.toLowerCase().includes(query.toLowerCase())));
 if(sortMode==="low")list.sort((a,b)=>a.price-b.price);
 if(sortMode==="high")list.sort((a,b)=>b.price-a.price);
 if(sortMode==="new")list.sort((a,b)=>b.id-a.id);
 return list;
}
function renderProducts(){
 const list=filtered().slice(0,visible);
 document.getElementById("productGrid").innerHTML=list.map(p=>`<article class="product">
 <div class="product-media"><img src="${p.img}" alt="${p.name}"><span class="product-badge">${p.badge}</span><button class="product-wish ${wish.includes(p.id)?"active":""}" onclick="toggleWish(${p.id})">♡</button></div>
 <div class="product-info"><div class="product-meta"><span>${p.category}</span><span>${p.collection}</span></div><h3>${p.name}</h3>
 <div class="product-price"><strong>${money(p.price)}</strong>${p.old?`<del>${money(p.old)}</del>`:""}</div>
 <div class="product-actions"><button onclick="addCart(${p.id})">Adicionar à sacola</button><button onclick="askProduct(${p.id})">Detalhes</button></div></div></article>`).join("")||"<p>Nenhuma peça encontrada.</p>";
 document.getElementById("loadMore").style.display=visible>=filtered().length?"none":"block";
}
window.addCart=id=>{const found=cart.find(i=>i.id===id);found?found.qty++:cart.push({id,qty:1});saveCart();openDrawer("cart")}
window.toggleWish=id=>{wish=wish.includes(id)?wish.filter(x=>x!==id):[...wish,id];localStorage.setItem("aureaWish",JSON.stringify(wish));renderProducts();renderWish();counts()}
window.askProduct=id=>{const p=products.find(x=>x.id===id);window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Olá! Gostaria de mais informações sobre a peça ${p.name}, no valor de ${money(p.price)}.`)}`,"_blank")}
window.removeCart=i=>{cart.splice(i,1);saveCart()}
function saveCart(){localStorage.setItem("aureaCart",JSON.stringify(cart));renderCart();counts()}
function counts(){document.getElementById("cartCount").textContent=cart.reduce((a,b)=>a+b.qty,0);document.getElementById("wishCount").textContent=wish.length}
function renderCart(){
 let total=0;
 document.getElementById("cartItems").innerHTML=cart.map((i,idx)=>{const p=products.find(x=>x.id===i.id);total+=p.price*i.qty;return `<div class="cart-item"><img src="${p.img}"><div><strong>${p.name}</strong><small>${p.collection}</small><small>${i.qty} × ${money(p.price)}</small></div><button onclick="removeCart(${idx})">×</button></div>`}).join("")||"<p>Sua sacola está vazia.</p>";
 document.getElementById("cartTotal").textContent=money(total);
 const pct=Math.min(100,total/499*100);document.getElementById("freightBar").style.width=pct+"%";
 document.getElementById("freightText").textContent=total>=499?"Você ganhou frete grátis.":`Faltam ${money(Math.max(0,499-total))} para o frete grátis.`;
}
function renderWish(){document.getElementById("wishItems").innerHTML=wish.map(id=>{const p=products.find(x=>x.id===id);return `<div class="cart-item"><img src="${p.img}"><div><strong>${p.name}</strong><small>${p.collection}</small><small>${money(p.price)}</small></div><button onclick="toggleWish(${id})">×</button></div>`}).join("")||"<p>Você ainda não favoritou nenhuma peça.</p>"}
function openDrawer(type){document.getElementById(type==="cart"?"cartDrawer":"wishDrawer").classList.add("open");document.getElementById("overlay").classList.add("show")}
function showModal(id){document.getElementById(id).classList.add("show");document.getElementById("overlay").classList.add("show")}
function closeAll(){document.querySelectorAll(".drawer,.modal").forEach(e=>e.classList.remove("open","show"));document.getElementById("overlay").classList.remove("show")}

document.querySelectorAll(".filter").forEach(b=>b.onclick=()=>{document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));b.classList.add("active");category=b.dataset.category;collection="";visible=8;renderProducts()});
document.querySelectorAll("[data-collection]").forEach(c=>c.querySelector("button").onclick=()=>{collection=c.dataset.collection;category="Todos";document.getElementById("catalogo").scrollIntoView();renderProducts()});
document.querySelectorAll("[data-scroll]").forEach(c=>c.querySelector("button").onclick=()=>document.querySelector(c.dataset.scroll).scrollIntoView());
document.getElementById("sortSelect").onchange=e=>{sortMode=e.target.value;renderProducts()}
document.getElementById("loadMore").onclick=()=>{visible+=4;renderProducts()}
document.getElementById("searchInput").oninput=e=>{query=e.target.value;visible=12;renderProducts()}
document.getElementById("searchBtn").onclick=()=>document.getElementById("searchPanel").classList.add("open");
document.getElementById("closeSearch").onclick=()=>document.getElementById("searchPanel").classList.remove("open");
document.getElementById("cartBtn").onclick=()=>openDrawer("cart");document.getElementById("wishBtn").onclick=()=>openDrawer("wish");
document.getElementById("closeCart").onclick=closeAll;document.getElementById("closeWish").onclick=closeAll;document.getElementById("overlay").onclick=closeAll;
document.getElementById("menuBtn").onclick=()=>document.getElementById("nav").style.display=document.getElementById("nav").style.display==="flex"?"none":"flex";
document.getElementById("measureBtn").onclick=()=>showModal("measureModal");document.getElementById("footerMeasure").onclick=()=>showModal("measureModal");
document.getElementById("projectBtn").onclick=()=>showModal("projectModal");document.querySelectorAll("[data-close]").forEach(b=>b.onclick=closeAll);
document.getElementById("checkoutBtn").onclick=()=>{if(!cart.length)return alert("Sua sacola está vazia.");let t="Olá! Gostaria de finalizar este pedido na Aurea:%0A%0A";cart.forEach(i=>{const p=products.find(x=>x.id===i.id);t+=`• ${p.name} | ${i.qty}x | ${money(p.price*i.qty)}%0A`});t+=`%0ATotal: ${document.getElementById("cartTotal").textContent}`;window.open(`https://wa.me/${whatsapp}?text=${t}`,"_blank")}
document.getElementById("projectForm").onsubmit=e=>{e.preventDefault();const t=`Olá! Quero solicitar um projeto exclusivo.%0A%0ANome: ${encodeURIComponent(projectName.value)}%0AWhatsApp: ${encodeURIComponent(projectPhone.value)}%0ATipo: ${encodeURIComponent(projectType.value)}%0AIdeia: ${encodeURIComponent(projectIdea.value)}`;window.open(`https://wa.me/${whatsapp}?text=${t}`,"_blank")}
document.getElementById("newsletterForm").onsubmit=e=>{e.preventDefault();alert("Cadastro realizado com sucesso!");e.target.reset()}
renderProducts();renderCart();renderWish();counts();
