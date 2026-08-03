import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";

dotenv.config();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 10000;
const HOST = "0.0.0.0";
const BASE_URL = (
  process.env.BASE_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  `http://localhost:${PORT}`
).replace(/\/$/, "");

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(morgan("dev"));
app.use(express.json({ limit: "200kb" }));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

const catalog = {
  "karteem-festa": { title: "Karteem Festa Criativa", unit_price: 897, category: "Institucional", delivery_days: 7 },
  "brasa-nobre": { title: "Brasa Nobre Churrascaria", unit_price: 1497, category: "Restaurante", delivery_days: 10 },
  "calixtos": { title: "Calixto's Restaurante", unit_price: 1797, category: "Restaurante", delivery_days: 12 },
  "calixtos-nordestino": { title: "Calixto's Nordestino", unit_price: 1897, category: "Restaurante", delivery_days: 12 },
  "urbanstep": { title: "UrbanStep Calçados", unit_price: 2497, category: "Loja virtual", delivery_days: 15 },
  "friends-club": { title: "Friends Club Store", unit_price: 2297, category: "Loja virtual", delivery_days: 15 },
  "triade-ultra": { title: "Tríade Joalheria Ultra", unit_price: 2897, category: "Loja virtual", delivery_days: 18 }
};

app.get("/health", (_req, res) => {
  res.status(200).json({ ok: true, service: "sitevault", baseUrl: BASE_URL });
});

app.get("/api/config", (_req, res) => {
  res.json({
    publicKey: process.env.MP_PUBLIC_KEY || "",
    checkoutMode: "redirect",
    currency: "BRL"
  });
});

app.post("/api/create-preference", async (req, res) => {
  try {
    if (!process.env.MP_ACCESS_TOKEN || process.env.MP_ACCESS_TOKEN.includes("COLOQUE_SEU")) {
      return res.status(503).json({ error: "Mercado Pago ainda não configurado. Adicione MP_ACCESS_TOKEN no arquivo .env." });
    }

    const { productId, customer, project } = req.body ?? {};
    const product = catalog[productId];

    if (!product) return res.status(400).json({ error: "Produto inválido." });

    const name = String(customer?.name || "").trim().slice(0, 100);
    const email = String(customer?.email || "").trim().slice(0, 150);
    const phone = String(customer?.phone || "").replace(/\D/g, "").slice(0, 15);
    const business = String(project?.business || "").trim().slice(0, 120);
    const notes = String(project?.notes || "").trim().slice(0, 500);

    if (name.length < 2 || !email.includes("@") || phone.length < 10) {
      return res.status(400).json({ error: "Preencha nome, e-mail e telefone corretamente." });
    }

    const orderId = `SV-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const payload = {
      items: [{
        id: productId,
        title: product.title,
        description: `Desenvolvimento e personalização de site — entrega estimada em ${product.delivery_days} dias úteis`,
        category_id: "services",
        quantity: 1,
        currency_id: "BRL",
        unit_price: product.unit_price
      }],
      payer: {
        name,
        email,
        phone: { area_code: phone.slice(0, 2), number: phone.slice(2) }
      },
      external_reference: orderId,
      metadata: {
        product_id: productId,
        customer_name: name,
        customer_phone: phone,
        business,
        notes
      },
      back_urls: {
        success: `${BASE_URL}/sucesso.html`,
        pending: `${BASE_URL}/pendente.html`,
        failure: `${BASE_URL}/erro.html`
      },
      auto_return: "approved",
      notification_url: `${BASE_URL}/api/webhooks/mercadopago`,
      statement_descriptor: "SITEVAULT",
      expires: false
    };

    const mpController = new AbortController();
    const mpTimeout = setTimeout(() => mpController.abort(), 20000);
    const mpResponse = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.MP_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
        "X-Idempotency-Key": orderId
      },
      body: JSON.stringify(payload),
      signal: mpController.signal
    });
    clearTimeout(mpTimeout);

    const data = await mpResponse.json();
    if (!mpResponse.ok) {
      console.error("Mercado Pago:", data);
      return res.status(502).json({ error: "Não foi possível iniciar o pagamento.", details: data });
    }

    res.json({
      orderId,
      preferenceId: data.id,
      checkoutUrl: process.env.NODE_ENV === "production" ? data.init_point : (data.sandbox_init_point || data.init_point)
    });
  } catch (error) {
    console.error(error);
    if (error?.name === "AbortError") return res.status(504).json({ error: "O Mercado Pago demorou para responder. Tente novamente." });
    res.status(500).json({ error: "Erro interno ao criar o checkout." });
  }
});

app.post("/api/webhooks/mercadopago", async (req, res) => {
  res.sendStatus(200);
  try {
    const paymentId = req.query["data.id"] || req.body?.data?.id;
    const type = req.query.type || req.body?.type;
    if (type !== "payment" || !paymentId || !process.env.MP_ACCESS_TOKEN) return;

    const response = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` }
    });
    const payment = await response.json();

    // Produção: grave em banco e libere o projeto somente após status === "approved".
    console.log("Pagamento atualizado:", {
      id: payment.id,
      status: payment.status,
      external_reference: payment.external_reference,
      amount: payment.transaction_amount,
      metadata: payment.metadata
    });
  } catch (error) {
    console.error("Erro no webhook:", error);
  }
});

app.get("/api/order-status/:paymentId", async (req, res) => {
  if (!process.env.MP_ACCESS_TOKEN) return res.status(503).json({ error: "Integração não configurada." });
  try {
    const response = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(req.params.paymentId)}`, {
      headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` }
    });
    const data = await response.json();
    res.status(response.status).json({
      id: data.id,
      status: data.status,
      status_detail: data.status_detail,
      external_reference: data.external_reference
    });
  } catch {
    res.status(500).json({ error: "Não foi possível consultar o pagamento." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, HOST, () => {
  console.log(`SiteVault disponível em ${BASE_URL}`);
  console.log(`Servidor ouvindo em http://${HOST}:${PORT}`);
});
