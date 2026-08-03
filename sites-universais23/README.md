SITEVAULT — LOJA DE SITES + MERCADO PAGO

REQUISITOS
- Node.js 18 ou superior
- Conta Mercado Pago e aplicação criada em "Suas integrações"

CONFIGURAÇÃO
1. Extraia o projeto.
2. Renomeie .env.example para .env.
3. Preencha MP_ACCESS_TOKEN e MP_PUBLIC_KEY com credenciais de TESTE.
4. Defina BASE_URL:
   - Local: http://localhost:3000
   - Produção: https://seu-dominio.com
5. No terminal, execute:
   npm install
   npm start
6. Abra http://localhost:3000.

TESTES
- Use credenciais e compradores de teste do Mercado Pago.
- Em produção, troque para credenciais de produção e use HTTPS.
- Para webhooks locais, exponha o servidor com uma URL HTTPS pública.
- O servidor confirma pagamentos consultando a API do Mercado Pago.
- Antes de entregar arquivos ou iniciar o serviço, valide status "approved".
- Para operação real, grave pedidos e eventos em um banco de dados.

SEGURANÇA
- Nunca coloque MP_ACCESS_TOKEN no frontend ou no Git.
- O preço vem de um catálogo interno do servidor; o navegador não decide o valor.
- Configure a assinatura secreta de Webhooks conforme sua aplicação antes de produção.
- Adicione termos, política de privacidade, contrato, CNPJ e regras comerciais reais.

CHECKOUT
Esta versão utiliza Checkout Pro: o cliente inicia a compra no site e conclui no ambiente seguro do Mercado Pago.
