# ⬡ Rede Casa Nobre — Sistema de Loja Online

## 🚀 Como Rodar o Projeto

### 1. Instalar dependências
```bash
npm install
```

### 2. Rodar tudo junto (API + Dev Server)
```bash
npm start
```

> Isso abre **dois terminais em paralelo**:
> - `json-server` rodando em **http://localhost:3000**
> - `webpack-dev-server` rodando em **http://localhost:8080**

---

### Rodar separadamente (se preferir)

**Terminal 1 — API Fake:**
```bash
npm run api
```

**Terminal 2 — Front-end:**
```bash
npm run dev
```

---

### Build de produção
```bash
npm run build
```
> Gera os arquivos otimizados na pasta `dist/`.

---

## 📁 Estrutura do Projeto

```
rede-casa-nobre/
├── webpack.config.js       # Configuração do Webpack
├── package.json            # Scripts e dependências
├── db.json                 # Banco de dados fake (json-server)
├── README.md
└── src/
    ├── index.html          # Template HTML principal
    ├── js/
    │   └── main.js         # Toda a lógica JS (carrinho, API, vendas)
    └── css/
        └── style.css       # Estilos — tema Luxury Dark
```

---

## 🔌 Rotas da API (json-server)

| Método | Rota       | Descrição                     |
|--------|------------|-------------------------------|
| GET    | /produtos  | Lista todos os produtos        |
| GET    | /vendas    | Lista todas as vendas          |
| POST   | /vendas    | Registra uma nova venda        |

**Exemplo de objeto POST /vendas:**
```json
{
  "id": "VND-1704067200000-42",
  "cliente": "João da Silva",
  "endereco": "Rua das Flores, 123 — Centro, São Paulo",
  "forma_pagamento": "Cartão de Crédito",
  "quantidade_parcelas": 3,
  "valor_parcela": 633.30,
  "itens": [
    { "id": 1, "nome": "Sofá Retrátil Elegance", "preco": 1899.90, "qty": 1 }
  ],
  "valor_total": 1899.90,
  "data": "01/01/2025, 14:30"
}
```

---

## 🛒 Fluxo de Uso

1. Acesse **http://localhost:8080**
2. Explore os produtos carregados da API `/produtos`
3. Clique em **"+ Carrinho"** para adicionar itens
4. Clique no ícone de carrinho (🛒) para revisar
5. Clique em **"Ir para Checkout"**
6. Preencha nome, endereço e forma de pagamento
7. Se selecionar **Cartão de Crédito**, escolha as parcelas (1x–12x)
8. Clique em **"Confirmar e Fechar Venda"**
9. O sistema:
   - Faz POST em `/vendas` com todos os dados
   - Exibe modal de confirmação com o **alerta do administrador**
   - Loga no console o alerta formatado

---

## 👤 Alerta do Administrador

Quando uma venda é fechada, aparece no console e no modal:

```
🔔 Nova Venda Recebida! Valor Total: R$ 1.899,90 (Forma: 3× de R$ 633,30) | Entregar em: Rua das Flores, 123 — Centro, São Paulo
```
