
const whatsapp = "5511990034966";
const products = [
{id:1,name:"Camiseta Coffee First",category:"Camiseta",collection:"Central Perk",price:89.90,old:109.90,badge:"Mais vendida",img:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85",sizes:["P","M","G","GG"]},
{id:2,name:"Moletom Manhattan Club",category:"Moletom",collection:"Nova York",price:189.90,badge:"Novo",img:"https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85",sizes:["P","M","G","GG"]},
{id:3,name:"Camiseta How You Doin",category:"Camiseta",collection:"Frases Icônicas",price:94.90,badge:"Ícone",img:"https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=900&q=85",sizes:["P","M","G","GG"]},
{id:4,name:"Ecobag Coffee Club",category:"Acessório",collection:"Central Perk",price:49.90,badge:"Presenteável",img:"https://images.unsplash.com/photo-1597484661643-2f5fef640dd1?auto=format&fit=crop&w=900&q=85",sizes:["Único"]},
{id:5,name:"Moletom The One With",category:"Moletom",collection:"Frases Icônicas",price:199.90,old:229.90,badge:"Oferta",img:"https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=900&q=85",sizes:["P","M","G","GG"]},
{id:6,name:"Camiseta Apartment 20",category:"Camiseta",collection:"Nova York",price:92.90,badge:"Exclusiva",img:"https://images.unsplash.com/photo-1583743814966-8936f37f4678?auto=format&fit=crop&w=900&q=85",sizes:["P","M","G","GG"]},
{id:7,name:"Boné Coffee & Friends",category:"Acessório",collection:"Central Perk",price:69.90,badge:"Novo",img:"https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=900&q=85",sizes:["Único"]},
{id:8,name:"Moletom Purple Door",category:"Moletom",collection:"Nova York",price:209.90,badge:"Edição especial",img:"https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=85",sizes:["P","M","G","GG"]}
];

let category="Todos", collection="", query="", sortMode="featured";
let cart=JSON.parse(localStorage.getItem("friendsCart")||"[]");
let wishlist=JSON.parse(localStorage.getItem("friendsWish")||"[]");
const money=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});

function renderProducts(){
  let list=products.filter(p=>(category==="Todos"||p.category===category)&&(!collection||p.collection===collection)&&(`${p.name} ${p.category} ${p.collection}`.toLowerCase().includes(query.toLowerCase())));
  if(sortMode==="low") list.sort((a,b)=>a.price-b.price);
  if(sortMode==="high") list.sort((a,b)=>b.price-a.price);
  if(sortMode==="new") list.sort((a,b)=>b.id-a.id);
  document.getElementById("productGrid").innerHTML=list.map(p=>`
    <article class="product">
      <div class="product-media">
        <img src="${p.img}" alt="${p.name}">
        <span class="badge">${p.badge}</span>
        <button class="wish ${wishlist.includes(p.id)?"active":""}" onclick="toggleWish(${p.id})">♡</button>
      </div>
      <div class="product-body">
        <div class="product-meta"><span>${p.category}</span><span>${p.collection}</span></div>
        <h3>${p.name}</h3>
        <div class="price"><strong>${money(p.price)}</strong>${p.old?`<del>${money(p.old)}</del>`:""}</div>
        <div class="sizes">${p.sizes.map(s=>`<button onclick="selectSize(this)">${s}</button>`).join("")}</div>
        <button class="add" onclick="addCart(${p.id},this)">Adicionar à sacola</button>
      </div>
    </article>`).join("") || "<p>Nenhum produto encontrado.</p>";
}

window.selectSize = btn => {
  btn.parentElement.querySelectorAll("button").forEach(b=>b.classList.remove("selected"));
  btn.classList.add("selected");
};

window.addCart = (id, btn) => {
  const card=btn.closest(".product");
  const selected=card.querySelector(".sizes .selected");
  if(!selected){alert("Escolha um tamanho.");return;}
  const size=selected.textContent;
  const found=cart.find(i=>i.id===id&&i.size===size);
  found ? found.qty++ : cart.push({id,size,qty:1});
  saveCart();
  openDrawer("cart");
};

window.toggleWish = id => {
  wishlist = wishlist.includes(id) ? wishlist.filter(x=>x!==id) : [...wishlist,id];
  localStorage.setItem("friendsWish",JSON.stringify(wishlist));
  renderProducts(); renderWish(); updateCounts();
};

function saveCart(){
  localStorage.setItem("friendsCart",JSON.stringify(cart));
  renderCart(); updateCounts();
}

function updateCounts(){
  document.getElementById("cartCount").textContent=cart.reduce((t,i)=>t+i.qty,0);
  document.getElementById("wishCount").textContent=wishlist.length;
}

function renderCart(){
  document.getElementById("cartItems").innerHTML=cart.map((i,idx)=>{
    const p=products.find(x=>x.id===i.id);
    return `<div class="cart-item"><img src="${p.img}" alt=""><div><strong>${p.name}</strong><small>${p.collection}</small><small>Tam. ${i.size} • ${i.qty}x ${money(p.price)}</small></div><button onclick="removeCart(${idx})">×</button></div>`;
  }).join("") || "<p>Sua sacola está vazia.</p>";
  document.getElementById("cartTotal").textContent=money(cart.reduce((t,i)=>t+products.find(p=>p.id===i.id).price*i.qty,0));
}

window.removeCart = idx => { cart.splice(idx,1); saveCart(); };

function renderWish(){
  document.getElementById("wishItems").innerHTML=wishlist.map(id=>{
    const p=products.find(x=>x.id===id);
    return `<div class="cart-item"><img src="${p.img}" alt=""><div><strong>${p.name}</strong><small>${p.collection}</small><small>${money(p.price)}</small></div><button onclick="toggleWish(${id})">×</button></div>`;
  }).join("") || "<p>Você ainda não favoritou nenhum produto.</p>";
}

function openDrawer(type){
  document.getElementById(type==="cart"?"cartDrawer":"wishDrawer").classList.add("open");
  document.getElementById("overlay").classList.add("show");
}
function closeAll(){
  document.querySelectorAll(".drawer").forEach(d=>d.classList.remove("open"));
  document.getElementById("overlay").classList.remove("show");
}

document.querySelectorAll(".filter").forEach(btn=>btn.onclick=()=>{
  document.querySelectorAll(".filter").forEach(b=>b.classList.remove("active"));
  btn.classList.add("active"); category=btn.dataset.category; collection=""; renderProducts();
});
document.querySelectorAll("[data-collection]").forEach(card=>card.querySelector("button").onclick=()=>{
  collection=card.dataset.collection;
  document.getElementById("catalogo").scrollIntoView();
  renderProducts();
});

document.getElementById("sort").onchange=e=>{sortMode=e.target.value;renderProducts()};
document.getElementById("searchInput").oninput=e=>{query=e.target.value;renderProducts()};
document.getElementById("searchBtn").onclick=()=>document.getElementById("searchbar").classList.add("open");
document.getElementById("closeSearch").onclick=()=>document.getElementById("searchbar").classList.remove("open");
document.getElementById("cartBtn").onclick=()=>openDrawer("cart");
document.getElementById("wishBtn").onclick=()=>openDrawer("wish");
document.getElementById("closeCart").onclick=closeAll;
document.getElementById("closeWish").onclick=closeAll;
document.getElementById("overlay").onclick=closeAll;
document.getElementById("menuBtn").onclick=()=>document.getElementById("nav").style.display=document.getElementById("nav").style.display==="flex"?"none":"flex";

document.getElementById("checkoutBtn").onclick=()=>{
  if(!cart.length){alert("Sua sacola está vazia.");return;}
  let text="Olá! Quero finalizar este pedido:%0A%0A";
  cart.forEach(i=>{
    const p=products.find(x=>x.id===i.id);
    text+=`• ${p.name} | Tam. ${i.size} | Qtd. ${i.qty} | ${money(p.price*i.qty)}%0A`;
  });
  text+=`%0ATotal: ${document.getElementById("cartTotal").textContent}`;
  window.open(`https://wa.me/${whatsapp}?text=${text}`,"_blank");
};

document.getElementById("newsletterForm").onsubmit=e=>{
  e.preventDefault();
  const name=document.getElementById("nameInput").value;
  const phone=document.getElementById("phoneInput").value;
  window.open(`https://wa.me/${whatsapp}?text=Olá! Quero entrar para o clube de novidades.%0ANome: ${encodeURIComponent(name)}%0AWhatsApp: ${encodeURIComponent(phone)}`,"_blank");
};

renderProducts(); renderCart(); renderWish(); updateCounts();
