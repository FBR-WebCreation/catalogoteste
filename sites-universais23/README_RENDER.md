# Deploy direto no Render

## Opção recomendada: Blueprint

1. Envie todos os arquivos desta pasta para um repositório no GitHub.
2. No Render, escolha **New > Blueprint**.
3. Conecte o repositório. O Render detectará o arquivo `render.yaml`.
4. Preencha as variáveis secretas solicitadas:
   - `MP_ACCESS_TOKEN`
   - `MP_PUBLIC_KEY`
5. Em `BASE_URL`, informe a URL HTTPS criada pelo Render, por exemplo:
   `https://sitevault-store.onrender.com`
   Você também pode deixar essa variável vazia: o servidor usa `RENDER_EXTERNAL_URL` automaticamente.
6. Confirme o deploy.

## Opção manual: Web Service

- Runtime: Node
- Build Command: `npm install`
- Start Command: `npm start`
- Health Check Path: `/health`
- Variáveis: `MP_ACCESS_TOKEN` e `MP_PUBLIC_KEY`

## Importante

- Use credenciais de teste primeiro.
- Para pagamentos reais, troque pelas credenciais de produção.
- A URL pública precisa usar HTTPS para `back_urls` e `notification_url` do Mercado Pago.
- Não envie o arquivo `.env` para o GitHub.
- O plano gratuito pode hibernar após inatividade; o primeiro acesso pode demorar mais.
