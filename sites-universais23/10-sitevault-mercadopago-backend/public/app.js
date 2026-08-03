const products = [
{id:"karteem-festa",title:"Karteem Festa Criativa",category:"Institucional",price:897,days:7,desc:"Site alegre para personalizados, festas e encomendas.",features:["Formulário","WhatsApp","Responsivo"],img:"https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1000&q=80"},
{id:"brasa-nobre",title:"Brasa Nobre Churrascaria",category:"Restaurante",price:1497,days:10,desc:"Restaurante rústico com cardápio, pedidos e reservas.",features:["Cardápio","Carrinho","Reservas"],img:"https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1000&q=80"},
{id:"calixtos",title:"Calixto's Restaurante",category:"Restaurante",price:1797,days:12,desc:"Restaurante completo com café, bolos e área de espetos.",features:["2 vitrines","Pedidos","Bolos"],img:"https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1000&q=80"},
{id:"calixtos-nordestino",title:"Calixto's Nordestino",category:"Restaurante",price:1897,days:12,desc:"Experiência regional com cordel, comidas e espetos.",features:["Identidade regional","Cardápio","Carrinho"],img:"https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1000&q=80"},
{id:"urbanstep",title:"UrbanStep Calçados",category:"Loja virtual",price:2497,days:15,desc:"E-commerce moderno para calçados e marcas esportivas.",features:["Filtros","Favoritos","Carrinho"],img:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=80"},
{id:"friends-club",title:"Friends Club Store",category:"Loja virtual",price:2297,days:15,desc:"Loja temática de roupas com catálogo e coleções.",features:["Variações","Favoritos","Checkout"],img:"https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1000&q=80"},
{id:"triade-ultra",title:"Tríade Joalheria Ultra",category:"Loja virtual",price:2897,days:18,desc:"Vitrine premium para joias, coleções e peças exclusivas.",features:["Luxo editorial","Guia de medidas","Carrinho"],img:"https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=80"}
];

let active = "Todos";
let selected = null;
let checkoutBusy = false;
const money = value => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

window.addEventListener("DOMContentLoaded", () => {
  const els = {
    projects: document.getElementById("projects"),
    checkoutModal: document.getElementById("checkoutModal"),
    checkoutImage: document.getElementById("checkoutImage"),
    checkoutTitle: document.getElementById("checkoutTitle"),
    checkoutDelivery: document.getElementById("checkoutDelivery"),
    checkoutPrice: document.getElementById("checkoutPrice"),
    checkoutForm: document.getElementById("checkoutForm"),
    closeModal: document.getElementById("closeModal"),
    overlay: document.getElementById("overlay"),
    menuBtn: document.getElementById("menuBtn"),
    nav: document.getElementById("nav"),
    payBtn: document.getElementById("payBtn"),
    formError: document.getElementById("formError")
  };

  function render() {
    const list = products.filter(product => active === "Todos" || product.category === active);
    els.projects.innerHTML = list.map((product, index) => `<article class="project">
      <div class="project-media"><img loading="lazy" decoding="async" src="${product.img}" alt="${product.title}"><span class="project-tag">${product.category}</span></div>
      <div class="project-body"><span class="project-number">PROJETO 0${index + 1}</span><h3>${product.title}</h3><p>${product.desc}</p>
      <div class="features">${product.features.map(feature => `<span>${feature}</span>`).join("")}</div>
      <div class="price-row"><div><small>A partir de</small><strong>${money(product.price)}</strong></div><button class="buy" type="button" data-buy="${product.id}">Comprar projeto ↗</button></div></div>
    </article>`).join("");
  }

  function openCheckout(id) {
    selected = products.find(product => product.id === id);
    if (!selected) return;
    els.checkoutImage.src = selected.img;
    els.checkoutImage.alt = selected.title;
    els.checkoutTitle.textContent = selected.title;
    els.checkoutDelivery.textContent = `${selected.days} dias úteis`;
    els.checkoutPrice.textContent = money(selected.price);
    els.formError.textContent = "";
    els.checkoutModal.classList.add("show");
    els.overlay.classList.add("show");
    document.body.style.overflow = "hidden";
  }

  function closeCheckout() {
    if (checkoutBusy) return;
    els.checkoutModal.classList.remove("show");
    els.overlay.classList.remove("show");
    document.body.style.overflow = "";
  }

  function setBusy(value) {
    checkoutBusy = value;
    els.payBtn.disabled = value;
    els.closeModal.disabled = value;
    els.payBtn.textContent = value ? "Conectando ao Mercado Pago..." : "Ir para pagamento seguro";
    document.body.classList.toggle("checkout-loading", value);
  }

  document.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
      button.classList.add("active");
      active = button.dataset.filter;
      render();
    });
  });

  els.projects.addEventListener("click", event => {
    const button = event.target.closest("[data-buy]");
    if (button) openCheckout(button.dataset.buy);
  });

  els.closeModal.addEventListener("click", closeCheckout);
  els.overlay.addEventListener("click", closeCheckout);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeCheckout();
  });

  els.menuBtn.addEventListener("click", () => {
    els.nav.classList.toggle("mobile-open");
  });

  els.checkoutForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (!selected || checkoutBusy) return;

    const formData = new FormData(els.checkoutForm);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    setBusy(true);
    els.formError.textContent = "";

    try {
      const response = await fetch("/api/create-preference", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          productId: selected.id,
          customer: { name: formData.get("name"), email: formData.get("email"), phone: formData.get("phone") },
          project: { business: formData.get("business"), notes: formData.get("notes") }
        }),
        signal: controller.signal
      });

      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json") ? await response.json() : { error: await response.text() };
      if (!response.ok) throw new Error(data.error || `Erro ${response.status} ao iniciar o pagamento.`);
      if (!data.checkoutUrl) throw new Error("O Mercado Pago não retornou o endereço de pagamento.");
      window.location.assign(data.checkoutUrl);
    } catch (error) {
      if (error.name === "AbortError") {
        els.formError.textContent = "O servidor demorou para responder. No plano gratuito do Render, aguarde alguns segundos e tente novamente.";
      } else if (error instanceof TypeError) {
        els.formError.textContent = "Não foi possível acessar o servidor. Confirme se o deploy do Render está ativo e tente novamente.";
      } else {
        els.formError.textContent = error.message || "Não foi possível iniciar o pagamento.";
      }
      setBusy(false);
    } finally {
      clearTimeout(timeout);
    }
  });

  window.addEventListener("pageshow", () => setBusy(false));
  render();
});
