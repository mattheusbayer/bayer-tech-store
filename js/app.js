"use strict";
/* Bayer Tech Store — loja de demonstração/portfólio.
   HTML/CSS/JavaScript puro, dados no localStorage. Pagamentos simulados. */

const CHAVE = "bayer-tech-store-v1";
const CUPONS = { BAYER10: 0.10, ROBOTICA15: 0.15 };
const FRETE_GRATIS_ACIMA = 299, FRETE_PADRAO = 19.90;

const dadosExemplo = () => ({
  produtos: [
    { id: "p1", nome: "Kit Arduino Iniciante Completo", preco: 189.90, categoria: "Robótica", estoque: 12, icone: "🤖", descricao: "Placa compatível, protoboard, LEDs, resistores, sensores e guia de primeiros projetos para começar do zero." },
    { id: "p2", nome: "ESP32 Wi-Fi + Bluetooth", preco: 59.90, categoria: "Placas", estoque: 30, icone: "📡", descricao: "Microcontrolador com Wi-Fi e Bluetooth para projetos de IoT, automação e monitoramento remoto." },
    { id: "p3", nome: "Sensor de Temperatura e Umidade DHT11", preco: 24.90, categoria: "Sensores", estoque: 48, icone: "🌡️", descricao: "Meça temperatura e umidade do ambiente em estações meteorológicas e projetos escolares." },
    { id: "p4", nome: "Sensor de Luminosidade LDR (kit com 5)", preco: 14.90, categoria: "Sensores", estoque: 60, icone: "💡", descricao: "Detecte luz ambiente e crie acendimento automático, alarmes e experimentos de física." },
    { id: "p5", nome: "Robô Seguidor de Linha Educacional", preco: 249.90, categoria: "Robótica", estoque: 6, icone: "🏎️", descricao: "Chassi, motores, sensores infravermelhos e código de exemplo para competições e aulas práticas." },
    { id: "p6", nome: "Kit 37 Sensores para Arduino", preco: 119.90, categoria: "Sensores", estoque: 9, icone: "🧰", descricao: "Som, movimento, chama, toque e muito mais: um laboratório completo em uma caixa." },
    { id: "p7", nome: "Display OLED 0.96\" I2C", preco: 39.90, categoria: "Componentes", estoque: 25, icone: "🖥️", descricao: "Tela pequena e nítida para mostrar dados de sensores, menus e relógios inteligentes." },
    { id: "p8", nome: "Servo Motor SG90 (kit com 4)", preco: 49.90, categoria: "Componentes", estoque: 3, icone: "🦾", descricao: "Movimente braços robóticos, catracas e mecanismos com precisão de 0 a 180 graus." },
    { id: "p9", nome: "Livro de Colorir Robôs Fofos (PDF)", preco: 19.90, categoria: "Livros e cursos", estoque: 999, icone: "🎨", descricao: "30 desenhos detalhados de robôs para imprimir e colorir, para todas as idades." },
    { id: "p10", nome: "10 Projetos de Robótica para Começar (digital)", preco: 47.00, categoria: "Livros e cursos", estoque: 999, icone: "📚", descricao: "Planilha de componentes + 10 tutoriais escritos passo a passo, do LED ao robô seguidor de linha." },
    { id: "p11", nome: "Fonte Ajustável de Bancada 0–30V", preco: 329.90, categoria: "Ferramentas", estoque: 4, icone: "🔌", descricao: "Alimente seus protótipos com segurança e precisão em aulas e na bancada de eletrônica." },
    { id: "p12", nome: "Multímetro Digital Profissional", preco: 89.90, categoria: "Ferramentas", estoque: 15, icone: "📟", descricao: "Meça tensão, corrente, resistência e continuidade com display grande e proteção reforçada." }
  ],
  clientes: [
    { id: "c1", nome: "Maria Silva (exemplo)", email: "maria@exemplo.com", telefone: "(43) 99999-0001", endereco: "Rua das Flores, 123, Centro, Ibaiti/PR" },
    { id: "c2", nome: "João Santos (exemplo)", email: "joao@exemplo.com", telefone: "(43) 99999-0002", endereco: "Av. Central, 456, Jardim Alegre/PR" }
  ],
  pedidos: [
    { id: "PED-1001", clienteId: "c1", clienteNome: "Maria Silva (exemplo)", data: "2026-12-10T14:30:00", itens: [{ nome: "Kit Arduino Iniciante Completo", qtd: 1, preco: 189.90 }], subtotal: 189.90, desconto: 18.99, frete: 19.90, total: 190.81, pagamento: "Pix", status: "Entregue" }
  ],
  carrinho: [],
  cupom: null,
  proximoPedido: 1002
});

let db = carregar();
function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE));
    if (salvo && Array.isArray(salvo.produtos)) return salvo;
  } catch (e) { /* dados corrompidos: volta ao exemplo */ }
  return dadosExemplo();
}
function salvar() { localStorage.setItem(CHAVE, JSON.stringify(db)); }
const $ = (s) => document.querySelector(s);
const dinheiro = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const produtoPorId = (id) => db.produtos.find((p) => p.id === id);
const clientePorId = (id) => db.clientes.find((c) => c.id === id);

let toastTimer;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 3200);
}

/* ---------- navegação ---------- */
function mostrarView(nome) {
  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("ativa", v.id === "view-" + nome));
  document.querySelectorAll(".menu button").forEach((b) => b.classList.toggle("ativo", b.dataset.nav === nome));
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.addEventListener("click", (e) => {
  const nav = e.target.closest("[data-nav]");
  if (nav) { e.preventDefault(); mostrarView(nav.dataset.nav); }
});

/* ---------- vitrine ---------- */
function categorias() { return [...new Set(db.produtos.map((p) => p.categoria))].sort(); }
function renderCategorias() {
  const sel = $("#filtro-categoria"), atual = sel.value;
  sel.innerHTML = '<option value="">Todas as categorias</option>' +
    categorias().map((c) => `<option ${c === atual ? "selected" : ""}>${esc(c)}</option>`).join("");
  $("#categorias-existentes").innerHTML = categorias().map((c) => `<option value="${esc(c)}">`).join("");
}
function renderProdutos() {
  const busca = $("#busca").value.trim().toLowerCase();
  const cat = $("#filtro-categoria").value;
  const ordem = $("#ordenar").value;
  let lista = db.produtos.filter((p) =>
    (!cat || p.categoria === cat) &&
    (!busca || (p.nome + " " + p.descricao + " " + p.categoria).toLowerCase().includes(busca)));
  if (ordem === "menor") lista.sort((a, b) => a.preco - b.preco);
  if (ordem === "maior") lista.sort((a, b) => b.preco - a.preco);
  if (ordem === "nome") lista.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  $("#grade-produtos").innerHTML = lista.map((p) => `
    <article class="produto">
      <div class="icone" aria-hidden="true">${esc(p.icone || "📦")}</div>
      <span class="categoria">${esc(p.categoria)}</span>
      <h3>${esc(p.nome)}</h3>
      <p class="descricao">${esc(p.descricao)}</p>
      <div class="preco">${dinheiro(p.preco)}</div>
      <div class="estoque ${p.estoque <= 5 ? "baixo" : ""}">${p.estoque > 0 ? (p.estoque <= 5 ? `⚠️ Só ${p.estoque} em estoque` : `✅ ${p.estoque} em estoque`) : "❌ Esgotado"}</div>
      <div class="acoes">
        <button class="btn" data-detalhe="${p.id}">Detalhes</button>
        <button class="btn primario" data-adicionar="${p.id}" ${p.estoque === 0 ? "disabled" : ""}>🛒 Adicionar</button>
      </div>
    </article>`).join("");
  $("#sem-produtos").hidden = lista.length > 0;
}
["busca", "filtro-categoria", "ordenar"].forEach((id) =>
  $("#" + id).addEventListener("input", renderProdutos));

function abrirDetalhe(id) {
  const p = produtoPorId(id); if (!p) return;
  $("#modal-produto-conteudo").innerHTML = `
    <button class="fechar-modal" data-fechar="modal-produto" aria-label="Fechar">✖</button>
    <div class="icone-grande">${esc(p.icone || "📦")}</div>
    <span class="categoria">${esc(p.categoria)}</span>
    <h2>${esc(p.nome)}</h2>
    <p>${esc(p.descricao)}</p>
    <p class="preco">${dinheiro(p.preco)}</p>
    <p class="estoque">${p.estoque > 0 ? `✅ ${p.estoque} unidade(s) em estoque` : "❌ Produto esgotado"}</p>
    <button class="btn primario grande" data-adicionar="${p.id}" ${p.estoque === 0 ? "disabled" : ""}>🛒 Adicionar ao carrinho</button>`;
  $("#modal-produto").hidden = false;
}

/* ---------- carrinho ---------- */
function totais() {
  const subtotal = db.carrinho.reduce((s, i) => s + i.qtd * (produtoPorId(i.id)?.preco || 0), 0);
  const desconto = db.cupom ? subtotal * (CUPONS[db.cupom] || 0) : 0;
  const frete = subtotal === 0 || subtotal - desconto >= FRETE_GRATIS_ACIMA ? 0 : FRETE_PADRAO;
  return { subtotal, desconto, frete, total: subtotal - desconto + frete };
}
function renderCarrinho() {
  const qtd = db.carrinho.reduce((s, i) => s + i.qtd, 0);
  $("#carrinho-qtd").textContent = qtd;
  $("#itens-carrinho").innerHTML = db.carrinho.length ? db.carrinho.map((i) => {
    const p = produtoPorId(i.id); if (!p) return "";
    return `<div class="item-carrinho">
      <div class="icone">${esc(p.icone || "📦")}</div>
      <div class="info"><strong>${esc(p.nome)}</strong><br><small>${dinheiro(p.preco)} un. · ${dinheiro(p.preco * i.qtd)}</small></div>
      <div class="qtd">
        <button data-qtd="${i.id}|-1" aria-label="Diminuir">−</button><strong>${i.qtd}</strong>
        <button data-qtd="${i.id}|1" aria-label="Aumentar">+</button>
      </div>
      <button class="btn" data-remover="${i.id}" aria-label="Remover item">🗑️</button>
    </div>`;
  }).join("") : '<p class="vazio">Seu carrinho está vazio. 🛒<br>Adicione produtos na vitrine!</p>';
  const t = totais();
  $("#subtotal").textContent = dinheiro(t.subtotal);
  $("#linha-desconto").hidden = t.desconto === 0;
  $("#desconto").textContent = "− " + dinheiro(t.desconto);
  $("#frete").textContent = t.frete === 0 && t.subtotal > 0 ? "Grátis 🎉" : dinheiro(t.frete);
  $("#total").textContent = dinheiro(t.total);
  $("#ir-checkout").disabled = db.carrinho.length === 0;
}
function adicionarAoCarrinho(id) {
  const p = produtoPorId(id); if (!p || p.estoque === 0) return;
  const item = db.carrinho.find((i) => i.id === id);
  if (item) {
    if (item.qtd >= p.estoque) { toast("⚠️ Quantidade maior que o estoque disponível."); return; }
    item.qtd++;
  } else db.carrinho.push({ id, qtd: 1 });
  salvar(); renderCarrinho();
  toast(`🛒 ${p.nome} adicionado ao carrinho!`);
}
function abrirCarrinho(abrir) {
  $("#gaveta-carrinho").hidden = !abrir;
  $("#overlay").hidden = !abrir;
}
$("#btn-carrinho").addEventListener("click", () => abrirCarrinho(true));
$("#fechar-carrinho").addEventListener("click", () => abrirCarrinho(false));
$("#overlay").addEventListener("click", () => abrirCarrinho(false));
$("#aplicar-cupom").addEventListener("click", () => {
  const codigo = $("#cupom").value.trim().toUpperCase();
  if (CUPONS[codigo]) {
    db.cupom = codigo; salvar(); renderCarrinho();
    $("#msg-cupom").textContent = `🎉 Cupom ${codigo} aplicado: ${CUPONS[codigo] * 100}% de desconto!`;
  } else {
    db.cupom = null; salvar(); renderCarrinho();
    $("#msg-cupom").textContent = "❌ Cupom inválido. Dica: tente BAYER10.";
  }
});

/* ---------- clientes ---------- */
function renderClientes() {
  const busca = $("#busca-cliente").value.trim().toLowerCase();
  const lista = db.clientes.filter((c) =>
    !busca || (c.nome + " " + c.email + " " + c.telefone).toLowerCase().includes(busca));
  $("#lista-clientes").innerHTML = lista.length ? lista.map((c) => {
    const pedidos = db.pedidos.filter((p) => p.clienteId === c.id).length;
    return `<div class="item-lista">
      <div class="info"><strong>${esc(c.nome)}</strong>
      <small>✉️ ${esc(c.email)} · 📱 ${esc(c.telefone)}</small>
      <small>📦 ${pedidos} pedido(s)</small></div>
      <button class="btn" data-cliente="${c.id}">Ver dados e pedidos</button>
    </div>`;
  }).join("") : '<p class="vazio">Nenhum cliente encontrado.</p>';
}
$("#busca-cliente").addEventListener("input", renderClientes);

$("#form-cliente").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const nome = f.get("nome").trim(), email = f.get("email").trim(),
        telefone = f.get("telefone").trim(), endereco = f.get("endereco").trim();
  const erro = $("#erro-cliente");
  const mostrarErro = (m) => { erro.textContent = m; erro.hidden = false; };
  if (nome.length < 3) return mostrarErro("Informe o nome completo do cliente.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return mostrarErro("Informe um e-mail válido.");
  if (telefone.replace(/\D/g, "").length < 10) return mostrarErro("Informe um telefone válido com DDD.");
  if (db.clientes.some((c) => c.email.toLowerCase() === email.toLowerCase()))
    return mostrarErro("Já existe um cliente cadastrado com este e-mail.");
  erro.hidden = true;
  db.clientes.push({ id: "c" + Date.now(), nome, email, telefone, endereco });
  salvar(); e.target.reset(); renderClientes(); renderCheckoutClientes();
  toast(`✅ Cliente ${nome} cadastrado com sucesso!`);
});

function verCliente(id) {
  const c = clientePorId(id); if (!c) return;
  const pedidos = db.pedidos.filter((p) => p.clienteId === id);
  const caixa = $("#detalhe-cliente");
  caixa.hidden = false;
  caixa.innerHTML = `<h3>👤 ${esc(c.nome)}</h3>
    <p>✉️ ${esc(c.email)}<br>📱 ${esc(c.telefone)}<br>🏠 ${esc(c.endereco || "Endereço não informado")}</p>
    <h4>Histórico de pedidos (${pedidos.length})</h4>
    ${pedidos.length ? pedidos.map(pedidoHTML).join("") : '<p class="msg">Este cliente ainda não fez pedidos.</p>'}`;
  caixa.scrollIntoView({ behavior: "smooth" });
}

/* ---------- pedidos ---------- */
function classeStatus(s) {
  if (s.startsWith("Pago") || s === "Entregue") return "pago";
  if (s.startsWith("Aguardando")) return "aguardando";
  if (s === "Cancelado") return "cancelado";
  return "";
}
function pedidoHTML(p) {
  const data = new Date(p.data).toLocaleString("pt-BR");
  return `<div class="item-lista">
    <div class="info"><strong>${esc(p.id)}</strong> · ${esc(p.clienteNome)}
      <small>🗓️ ${data} · 💳 ${esc(p.pagamento)}</small>
      <small>${p.itens.map((i) => `${i.qtd}× ${esc(i.nome)}`).join(" · ")}</small></div>
    <div><strong>${dinheiro(p.total)}</strong><br><span class="status ${classeStatus(p.status)}">${esc(p.status)}</span></div>
  </div>`;
}
function renderPedidos() {
  const busca = $("#busca-pedido").value.trim().toLowerCase();
  const status = $("#filtro-status").value;
  const lista = [...db.pedidos].reverse().filter((p) =>
    (!status || p.status === status) &&
    (!busca || (p.id + " " + p.clienteNome).toLowerCase().includes(busca)));
  $("#lista-pedidos").innerHTML = lista.length
    ? `<div class="card">${lista.map(pedidoHTML).join("")}</div>`
    : '<p class="vazio">Nenhum pedido encontrado.</p>';
}
["busca-pedido", "filtro-status"].forEach((id) => $("#" + id).addEventListener("input", renderPedidos));

/* ---------- checkout / pagamentos simulados ---------- */
function renderCheckoutClientes() {
  $("#checkout-cliente").innerHTML = db.clientes.length
    ? db.clientes.map((c) => `<option value="${c.id}">${esc(c.nome)} — ${esc(c.email)}</option>`).join("")
    : '<option value="">Nenhum cliente cadastrado</option>';
}
function renderResumoCheckout() {
  const t = totais();
  $("#checkout-resumo").innerHTML = `<div class="pag-box">
    ${db.carrinho.map((i) => { const p = produtoPorId(i.id); return p ? `<div class="item-lista"><span>${i.qtd}× ${esc(p.nome)}</span><strong>${dinheiro(p.preco * i.qtd)}</strong></div>` : ""; }).join("")}
    <div class="item-lista"><span>Subtotal</span><span>${dinheiro(t.subtotal)}</span></div>
    ${t.desconto ? `<div class="item-lista"><span>Desconto (${esc(db.cupom)})</span><span>− ${dinheiro(t.desconto)}</span></div>` : ""}
    <div class="item-lista"><span>Frete simulado</span><span>${t.frete === 0 ? "Grátis 🎉" : dinheiro(t.frete)}</span></div>
    <div class="item-lista"><strong>Total</strong><strong>${dinheiro(t.total)}</strong></div>
  </div>`;
}
$("#ir-checkout").addEventListener("click", () => {
  abrirCarrinho(false);
  renderCheckoutClientes(); renderResumoCheckout();
  $("#form-checkout").hidden = false; $("#pedido-confirmado").hidden = true;
  $("#erro-checkout").hidden = true;
  $("#modal-checkout").hidden = false;
});
$("#checkout-novo-cliente").addEventListener("click", () => {
  $("#modal-checkout").hidden = true; mostrarView("clientes");
  toast("👥 Cadastre o cliente e depois finalize a compra pelo carrinho.");
});
document.querySelectorAll('input[name="pagamento"]').forEach((r) =>
  r.addEventListener("change", () => {
    $("#pag-pix").hidden = r.value !== "Pix" || !r.checked;
    $("#pag-cartao").hidden = !(r.value === "Cartão de crédito" && r.checked);
    $("#pag-boleto").hidden = !(r.value === "Boleto" && r.checked);
  }));

/* máscaras do cartão (demonstração: nada é enviado nem salvo) */
const campoCartao = document.querySelector('[name="cartao-numero"]');
campoCartao.addEventListener("input", () => {
  campoCartao.value = campoCartao.value.replace(/\D/g, "").slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
});
const campoValidade = document.querySelector('[name="cartao-validade"]');
campoValidade.addEventListener("input", () => {
  const v = campoValidade.value.replace(/\D/g, "").slice(0, 4);
  campoValidade.value = v.length > 2 ? v.slice(0, 2) + "/" + v.slice(2) : v;
});

$("#form-checkout").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const cliente = clientePorId(f.get("cliente"));
  const pagamento = f.get("pagamento");
  const erro = $("#erro-checkout");
  const mostrarErro = (m) => { erro.textContent = m; erro.hidden = false; };
  if (!cliente) return mostrarErro("Cadastre e selecione um cliente para finalizar.");
  if (db.carrinho.length === 0) return mostrarErro("O carrinho está vazio.");
  for (const i of db.carrinho) {
    const p = produtoPorId(i.id);
    if (!p || i.qtd > p.estoque) return mostrarErro(`Estoque insuficiente para "${p ? p.nome : "produto"}".`);
  }
  if (pagamento === "Cartão de crédito") {
    if (f.get("cartao-numero").replace(/\D/g, "").length !== 16)
      return mostrarErro("Informe os 16 dígitos do cartão (demonstração).");
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(f.get("cartao-validade")))
      return mostrarErro("Informe a validade no formato MM/AA.");
    if (f.get("cartao-cvv").replace(/\D/g, "").length < 3)
      return mostrarErro("Informe o CVV com 3 ou 4 dígitos.");
    if (f.get("cartao-nome").trim().length < 3)
      return mostrarErro("Informe o nome impresso no cartão.");
  }
  erro.hidden = true;
  const t = totais();
  const pedido = {
    id: "PED-" + db.proximoPedido++,
    clienteId: cliente.id, clienteNome: cliente.nome,
    data: new Date().toISOString(),
    itens: db.carrinho.map((i) => { const p = produtoPorId(i.id); return { nome: p.nome, qtd: i.qtd, preco: p.preco }; }),
    subtotal: t.subtotal, desconto: t.desconto, frete: t.frete, total: t.total,
    pagamento,
    status: pagamento === "Boleto" ? "Aguardando pagamento" : "Pago (simulado)"
  };
  db.carrinho.forEach((i) => { produtoPorId(i.id).estoque -= i.qtd; });
  db.pedidos.push(pedido);
  db.carrinho = []; db.cupom = null; $("#cupom").value = ""; $("#msg-cupom").textContent = "";
  salvar(); renderTudo();

  let extra = "";
  if (pagamento === "Pix") {
    const codigo = "00020126DEMONSTRACAO-PIX-FICTICIO-" + pedido.id + "-NAO-PAGUE-5204000053039865802BR";
    extra = `<p>⚡ Código Pix <strong>fictício de demonstração</strong> (não pague):</p>
      <p class="codigo-pix">${codigo}</p>
      <button class="btn" id="copiar-pix" type="button">📋 Copiar código</button>`;
  } else if (pagamento === "Boleto") {
    const venc = new Date(Date.now() + 3 * 864e5).toLocaleDateString("pt-BR");
    extra = `<p>🧾 Boleto <strong>fictício de demonstração</strong>, vencimento simulado em ${venc}:</p>
      <p class="codigo-pix">23793.38128 60000.000003 00000.000400 1 900000000${String(Math.round(pedido.total * 100)).padStart(6, "0")}</p>`;
  } else {
    extra = `<p>💳 Pagamento no cartão <strong>aprovado na simulação</strong>. Nenhum dado foi enviado ou salvo.</p>`;
  }
  $("#form-checkout").hidden = true;
  const caixa = $("#pedido-confirmado");
  caixa.hidden = false;
  caixa.innerHTML = `<div class="sucesso">
    <div class="grande-icone">🎉</div>
    <h3>Pedido ${pedido.id} criado!</h3>
    <p>Cliente: <strong>${esc(cliente.nome)}</strong> · Total: <strong>${dinheiro(pedido.total)}</strong><br>
    Status: <span class="status ${classeStatus(pedido.status)}">${esc(pedido.status)}</span></p>
    ${extra}
    <div class="acoes" style="justify-content:center">
      <button class="btn primario" data-fechar="modal-checkout" type="button">Continuar comprando</button>
      <button class="btn" id="ver-pedidos" type="button">Ver meus pedidos</button>
    </div></div>`;
  const copiar = $("#copiar-pix");
  if (copiar) copiar.addEventListener("click", () =>
    navigator.clipboard?.writeText(document.querySelector(".codigo-pix").textContent).then(() => toast("📋 Código Pix fictício copiado!")));
  $("#ver-pedidos").addEventListener("click", () => { $("#modal-checkout").hidden = true; mostrarView("pedidos"); });
});

/* ---------- admin ---------- */
function renderAdmin() {
  const receita = db.pedidos.filter((p) => p.status !== "Cancelado").reduce((s, p) => s + p.total, 0);
  $("#admin-resumo").innerHTML = `
    <div class="kpi"><strong>${db.produtos.length}</strong>produtos</div>
    <div class="kpi"><strong>${db.clientes.length}</strong>clientes</div>
    <div class="kpi"><strong>${db.pedidos.length}</strong>pedidos</div>
    <div class="kpi"><strong>${dinheiro(receita)}</strong>receita simulada</div>`;
  $("#admin-produtos").innerHTML = db.produtos.length ? db.produtos.map((p) => `
    <div class="item-lista">
      <div class="info"><strong>${esc(p.icone || "📦")} ${esc(p.nome)}</strong>
      <small>${esc(p.categoria)} · ${dinheiro(p.preco)} · estoque: ${p.estoque}</small></div>
      <button class="btn" data-editar="${p.id}">✏️ Editar</button>
      <button class="btn" data-excluir="${p.id}">🗑️ Remover</button>
    </div>`).join("") : '<p class="vazio">Nenhum produto cadastrado.</p>';
  const recentes = [...db.pedidos].reverse().slice(0, 5);
  $("#admin-pedidos").innerHTML = recentes.length ? recentes.map(pedidoHTML).join("")
    : '<p class="msg">Nenhum pedido ainda.</p>';
}
$("#form-produto").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const dados = {
    nome: f.get("nome").trim(),
    preco: parseFloat(f.get("preco")),
    categoria: f.get("categoria").trim(),
    estoque: parseInt(f.get("estoque"), 10),
    icone: f.get("icone").trim() || "📦",
    descricao: f.get("descricao").trim()
  };
  const erro = $("#erro-produto");
  if (dados.nome.length < 3 || !(dados.preco > 0) || !dados.categoria || isNaN(dados.estoque) || dados.estoque < 0) {
    erro.textContent = "Preencha nome, preço válido, categoria e estoque (0 ou mais).";
    erro.hidden = false; return;
  }
  erro.hidden = true;
  const id = f.get("id");
  if (id) { Object.assign(produtoPorId(id), dados); toast("✏️ Produto atualizado!"); }
  else { db.produtos.push({ id: "p" + Date.now(), ...dados }); toast("✅ Produto adicionado à loja!"); }
  salvar(); limparFormProduto(); renderTudo();
});
function limparFormProduto() {
  $("#form-produto").reset();
  document.querySelector('#form-produto [name="id"]').value = "";
  $("#titulo-form-produto").textContent = "➕ Adicionar produto";
  $("#cancelar-edicao").hidden = true;
}
$("#cancelar-edicao").addEventListener("click", limparFormProduto);
$("#restaurar-dados").addEventListener("click", () => {
  if (!confirm("Restaurar os dados de demonstração? Suas alterações serão apagadas.")) return;
  db = dadosExemplo(); salvar(); limparFormProduto(); renderTudo();
  $("#detalhe-cliente").hidden = true;
  toast("♻️ Dados de demonstração restaurados!");
});

/* ---------- cliques dinâmicos ---------- */
document.addEventListener("click", (e) => {
  const add = e.target.closest("[data-adicionar]");
  if (add) { adicionarAoCarrinho(add.dataset.adicionar); $("#modal-produto").hidden = true; return; }
  const det = e.target.closest("[data-detalhe]");
  if (det) return abrirDetalhe(det.dataset.detalhe);
  const fechar = e.target.closest("[data-fechar]");
  if (fechar) { $("#" + fechar.dataset.fechar).hidden = true; return; }
  const qtd = e.target.closest("[data-qtd]");
  if (qtd) {
    const [id, delta] = qtd.dataset.qtd.split("|");
    const item = db.carrinho.find((i) => i.id === id);
    const p = produtoPorId(id);
    if (item) {
      item.qtd += parseInt(delta, 10);
      if (p && item.qtd > p.estoque) { item.qtd = p.estoque; toast("⚠️ Quantidade maior que o estoque."); }
      if (item.qtd <= 0) db.carrinho = db.carrinho.filter((i) => i.id !== id);
      salvar(); renderCarrinho();
    }
    return;
  }
  const rem = e.target.closest("[data-remover]");
  if (rem) { db.carrinho = db.carrinho.filter((i) => i.id !== rem.dataset.remover); salvar(); renderCarrinho(); return; }
  const cli = e.target.closest("[data-cliente]");
  if (cli) return verCliente(cli.dataset.cliente);
  const ed = e.target.closest("[data-editar]");
  if (ed) {
    const p = produtoPorId(ed.dataset.editar); if (!p) return;
    const form = $("#form-produto");
    const campo = (n) => form.elements.namedItem(n);
    campo("nome").value = p.nome; campo("preco").value = p.preco; campo("categoria").value = p.categoria;
    campo("estoque").value = p.estoque; campo("icone").value = p.icone; campo("descricao").value = p.descricao;
    campo("id").value = p.id;
    $("#titulo-form-produto").textContent = "✏️ Editar produto";
    $("#cancelar-edicao").hidden = false;
    form.scrollIntoView({ behavior: "smooth" });
    return;
  }
  const ex = e.target.closest("[data-excluir]");
  if (ex) {
    const p = produtoPorId(ex.dataset.excluir);
    if (p && confirm(`Remover "${p.nome}" da loja?`)) {
      db.produtos = db.produtos.filter((x) => x.id !== p.id);
      db.carrinho = db.carrinho.filter((i) => i.id !== p.id);
      salvar(); renderTudo(); toast("🗑️ Produto removido.");
    }
  }
});
document.querySelectorAll(".modal").forEach((m) =>
  m.addEventListener("click", (e) => { if (e.target === m) m.hidden = true; }));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { abrirCarrinho(false); document.querySelectorAll(".modal").forEach((m) => m.hidden = true); }
});

function renderTudo() {
  renderCategorias(); renderProdutos(); renderCarrinho();
  renderClientes(); renderPedidos(); renderAdmin(); renderCheckoutClientes();
}
renderTudo();
