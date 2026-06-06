/**
 * REDE CASA NOBRE — main.js
 * Lógica principal: carrinho, API, checkout, POST de vendas
 */

import '../css/style.css';
import axios from 'axios';

// =============================================
// CONFIGURAÇÃO DA API
// =============================================
const API_URL = 'http://localhost:3000';
const IMG_BASE = './img/';

// =============================================
// ESTADO DO CARRINHO
// =============================================
let cart = [];

// =============================================
// UTILITÁRIOS
// =============================================
const formatCurrency = (val) =>
  val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const generateId = () =>
  `VND-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

const formatDate = () =>
  new Date().toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

// =============================================
// CARRINHO — LÓGICA
// =============================================
function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.preco * item.qty, 0);
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function addToCart(produto) {
  const existing = cart.find((i) => i.id === produto.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...produto, qty: 1 });
  }
  renderCart();
  updateCartBadge();
  openCart();
}

function removeFromCart(id) {
  cart = cart.filter((i) => i.id !== id);
  renderCart();
  updateCartBadge();
}

function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }
  renderCart();
  updateCartBadge();
}

function clearCart() {
  cart = [];
  renderCart();
  updateCartBadge();
}

// =============================================
// CARRINHO — RENDERIZAÇÃO
// =============================================
function renderCart() {
  const cartItemsEl  = document.getElementById('cartItems');
  const cartEmptyEl  = document.getElementById('cartEmpty');
  const cartFooterEl = document.getElementById('cartFooter');
  const cartTotalEl  = document.getElementById('cartTotal');

  const oldItems = cartItemsEl.querySelectorAll('.cart-item');
  oldItems.forEach((el) => el.remove());

  if (cart.length === 0) {
    cartEmptyEl.style.display = 'flex';
    cartFooterEl.style.display = 'none';
    return;
  }

  cartEmptyEl.style.display = 'none';
  cartFooterEl.style.display = 'block';
  cartTotalEl.textContent = formatCurrency(getCartTotal());

  cart.forEach((item) => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <div class="cart-item__img">
        <img src="${IMG_BASE}${item.imagem}" alt="${item.nome}" />
      </div>
      <div class="cart-item__info">
        <div class="cart-item__nome">${item.nome}</div>
        <div class="cart-item__preco">${formatCurrency(item.preco * item.qty)}</div>
        <div class="cart-item__controls">
          <button class="qty-btn" data-action="dec" data-id="${item.id}">−</button>
          <span class="qty-value">${item.qty}</span>
          <button class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
        </div>
      </div>
      <button class="cart-item__remove" data-id="${item.id}" title="Remover">✕</button>
    `;
    cartItemsEl.appendChild(el);
  });
}

function updateCartBadge() {
  document.getElementById('cartBadge').textContent = getCartCount();
}

// =============================================
// CART — ABRIR / FECHAR
// =============================================
function openCart() {
  document.getElementById('cartSidebar').classList.add('open');
}

function closeCart() {
  document.getElementById('cartSidebar').classList.remove('open');
}

// =============================================
// PRODUTOS — CARREGAR E RENDERIZAR
// =============================================
async function loadProdutos() {
  const grid     = document.getElementById('produtosGrid');
  const loading  = document.getElementById('loading');
  const errorMsg = document.getElementById('errorMsg');

  try {
    const response = await axios.get(`${API_URL}/produtos`);
    const produtos  = response.data;

    loading.style.display = 'none';

    produtos.forEach((produto) => {
      const card = document.createElement('div');
      card.className = 'produto-card';
      card.innerHTML = `
        <div class="produto-card__img">
          <img src="${IMG_BASE}${produto.imagem}" alt="${produto.nome}" loading="lazy" />
          <span class="produto-card__categoria">${produto.categoria}</span>
        </div>
        <div class="produto-card__body">
          <div class="produto-card__nome">${produto.nome}</div>
          <div class="produto-card__descricao">${produto.descricao}</div>
          <div class="produto-card__footer">
            <span class="produto-card__preco">${formatCurrency(produto.preco)}</span>
            <button
              class="btn-add-cart"
              data-id="${produto.id}"
              data-nome="${produto.nome}"
              data-preco="${produto.preco}"
              data-imagem="${produto.imagem}"
              data-categoria="${produto.categoria}"
            >
              + Carrinho
            </button>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
  } catch (err) {
    loading.style.display = 'none';
    errorMsg.style.display = 'block';
    console.error('[Casa Nobre] Erro ao carregar produtos:', err.message);
  }
}

// =============================================
// CHECKOUT — MODAL
// =============================================
function openCheckout() {
  if (cart.length === 0) return;
  renderOrderSummary();
  document.getElementById('checkoutModal').style.display = 'flex';
}

function closeCheckout() {
  document.getElementById('checkoutModal').style.display = 'none';
}

function renderOrderSummary() {
  const container = document.getElementById('orderSummary');
  const total     = getCartTotal();
  container.innerHTML = `
    <div class="order-summary__title">Resumo do pedido</div>
    ${cart.map((i) => `
      <div class="order-summary__item">
        <span>${i.nome} × ${i.qty}</span>
        <span>${formatCurrency(i.preco * i.qty)}</span>
      </div>
    `).join('')}
    <div class="order-summary__total">
      <span>Total</span>
      <span>${formatCurrency(total)}</span>
    </div>
  `;
}

// =============================================
// PARCELAS — CÁLCULO E PREVIEW
// =============================================
function updateParcelaPreview() {
  const numParcelas   = parseInt(document.getElementById('parcelas').value, 10);
  const total         = getCartTotal();
  const valorParcela  = total / numParcelas;
  const previewEl     = document.getElementById('parcelaPreview');
  const parcelaTexto  = document.getElementById('parcelaTexto');

  if (numParcelas === 1) {
    parcelaTexto.textContent = `Pagamento à vista: ${formatCurrency(total)}`;
  } else {
    parcelaTexto.textContent = `${numParcelas}× de ${formatCurrency(valorParcela)} sem juros`;
  }
  previewEl.style.display = 'block';
}

// =============================================
// VALIDAÇÃO
// =============================================
function validateForm() {
  const fields = ['clienteNome', 'endRua', 'endNumero', 'endBairro', 'endCidade', 'formaPagamento'];
  let valid = true;
  fields.forEach((id) => {
    const el = document.getElementById(id);
    if (!el.value.trim()) {
      el.classList.add('invalid');
      valid = false;
    } else {
      el.classList.remove('invalid');
    }
  });
  return valid;
}

// =============================================
// FECHAR VENDA — POST /vendas
// =============================================
async function fecharVenda(e) {
  e.preventDefault();
  if (!validateForm()) {
    alert('Por favor, preencha todos os campos obrigatórios.');
    return;
  }

  const btnFinalizar = document.getElementById('btnFinalizar');
  btnFinalizar.disabled = true;
  btnFinalizar.querySelector('span').textContent = 'Processando…';

  const nome        = document.getElementById('clienteNome').value.trim();
  const rua         = document.getElementById('endRua').value.trim();
  const numero      = document.getElementById('endNumero').value.trim();
  const bairro      = document.getElementById('endBairro').value.trim();
  const cidade      = document.getElementById('endCidade').value.trim();
  const pagamento   = document.getElementById('formaPagamento').value;
  const numParcelas = parseInt(document.getElementById('parcelas').value, 10);

  const enderecoCompleto = `${rua}, ${numero} — ${bairro}, ${cidade}`;
  const valorTotal       = getCartTotal();
  const valorParcela     = parseFloat((valorTotal / numParcelas).toFixed(2));

  const venda = {
    id:                  generateId(),
    cliente:             nome,
    endereco:            enderecoCompleto,
    forma_pagamento:     pagamento,
    quantidade_parcelas: numParcelas,
    valor_parcela:       valorParcela,
    itens:               cart.map(({ id, nome, preco, qty }) => ({ id, nome, preco, qty })),
    valor_total:         parseFloat(valorTotal.toFixed(2)),
    data:                formatDate(),
  };

  try {
    const response = await axios.post(`${API_URL}/vendas`, venda);
    console.log('%c✅ VENDA REGISTRADA', 'background:#1a1713;color:#c9a96e;padding:6px 12px;border-radius:4px;', response.data);

    const parcelaInfo = numParcelas === 1
      ? `à vista (${formatCurrency(valorTotal)})`
      : `${numParcelas}× de ${formatCurrency(valorParcela)}`;

    const adminMsg = `🔔 Nova Venda Recebida! Valor Total: ${formatCurrency(valorTotal)} (Forma: ${parcelaInfo}) | Entregar em: ${enderecoCompleto}`;

    console.log(`%c${adminMsg}`, 'background:#0e0c0a;color:#e2c896;padding:10px 14px;border-radius:4px;font-size:14px;border-left:4px solid #c9a96e;');

    closeCheckout();
    showSuccessModal(venda, parcelaInfo, adminMsg);
    clearCart();
    closeCart();
  } catch (err) {
    console.error('[Casa Nobre] Erro ao registrar venda:', err.message);
    alert('Erro ao comunicar com a API. Verifique se o json-server está rodando na porta 3000.');
  } finally {
    btnFinalizar.disabled = false;
    btnFinalizar.querySelector('span').textContent = 'Confirmar e Fechar Venda';
  }
}

// =============================================
// MODAL DE SUCESSO
// =============================================
function showSuccessModal(venda, parcelaInfo, adminMsg) {
  document.getElementById('adminAlert').innerHTML = `
    <div class="admin-alert__label">📣 Alerta do Administrador</div>
    <div class="admin-alert__text">${adminMsg}</div>
  `;
  document.getElementById('orderDetails').innerHTML = `
    <div class="order-detail-row"><span class="order-detail-row__label">Pedido ID</span><span class="order-detail-row__value">${venda.id}</span></div>
    <div class="order-detail-row"><span class="order-detail-row__label">Cliente</span><span class="order-detail-row__value">${venda.cliente}</span></div>
    <div class="order-detail-row"><span class="order-detail-row__label">Endereço</span><span class="order-detail-row__value">${venda.endereco}</span></div>
    <div class="order-detail-row"><span class="order-detail-row__label">Pagamento</span><span class="order-detail-row__value">${venda.forma_pagamento} — ${parcelaInfo}</span></div>
    <div class="order-detail-row"><span class="order-detail-row__label">Valor Total</span><span class="order-detail-row__value">${formatCurrency(venda.valor_total)}</span></div>
    <div class="order-detail-row"><span class="order-detail-row__label">Data</span><span class="order-detail-row__value">${venda.data}</span></div>
  `;
  document.getElementById('successModal').style.display = 'flex';
}

// =============================================
// EVENT LISTENERS
// =============================================
function setupEventListeners() {
  document.getElementById('cartToggle').addEventListener('click', openCart);
  document.getElementById('cartClose').addEventListener('click', closeCart);
  document.getElementById('cartOverlay').addEventListener('click', closeCart);

  document.getElementById('cartItems').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    const removeBtn = e.target.closest('.cart-item__remove');
    if (btn) changeQty(parseInt(btn.dataset.id, 10), btn.dataset.action === 'inc' ? 1 : -1);
    if (removeBtn) removeFromCart(parseInt(removeBtn.dataset.id, 10));
  });

  document.getElementById('produtosGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-add-cart');
    if (!btn) return;
    addToCart({
      id:        parseInt(btn.dataset.id, 10),
      nome:      btn.dataset.nome,
      preco:     parseFloat(btn.dataset.preco),
      imagem:    btn.dataset.imagem,
      categoria: btn.dataset.categoria,
    });
    btn.classList.add('added');
    btn.textContent = '✓ Adicionado';
    setTimeout(() => { btn.classList.remove('added'); btn.textContent = '+ Carrinho'; }, 1500);
  });

  document.getElementById('btnCheckout').addEventListener('click', () => { closeCart(); openCheckout(); });
  document.getElementById('modalClose').addEventListener('click', closeCheckout);
  document.getElementById('checkoutModal').addEventListener('click', (e) => {
    if (e.target === document.getElementById('checkoutModal')) closeCheckout();
  });

  document.getElementById('formaPagamento').addEventListener('change', (e) => {
    const parcelasField  = document.getElementById('parcelasField');
    const parcelaPreview = document.getElementById('parcelaPreview');
    if (e.target.value === 'Cartão de Crédito') {
      parcelasField.style.display = 'block';
      updateParcelaPreview();
    } else {
      parcelasField.style.display = 'none';
      parcelaPreview.style.display = 'none';
      document.getElementById('parcelas').value = '1';
    }
  });

  document.getElementById('parcelas').addEventListener('change', updateParcelaPreview);
  document.getElementById('checkoutForm').addEventListener('submit', fecharVenda);
  document.querySelectorAll('.form-field input, .form-field select').forEach((el) => {
    el.addEventListener('input', () => el.classList.remove('invalid'));
  });

  document.getElementById('btnNovoPedido').addEventListener('click', () => {
    document.getElementById('successModal').style.display = 'none';
    document.getElementById('checkoutForm').reset();
    document.getElementById('parcelasField').style.display = 'none';
    document.getElementById('parcelaPreview').style.display = 'none';
  });
}

// =============================================
// INICIALIZAÇÃO
// =============================================
document.addEventListener('DOMContentLoaded', () => {
  console.log('%c⬡ Rede Casa Nobre — Sistema Iniciado', 'background:#0e0c0a;color:#c9a96e;padding:8px 16px;font-size:14px;border-left:3px solid #c9a96e;');
  setupEventListeners();
  loadProdutos();
});
