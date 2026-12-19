# 🤖 Bayer Tech Store — Loja online de demonstração

Loja virtual completa de tecnologia e robótica feita com **HTML, CSS e JavaScript puro** (sem framework e sem backend), como projeto de portfólio.

> ⚠️ **Projeto de demonstração:** nenhuma venda é real, os pagamentos são simulados e nenhum dado sai do navegador — tudo é salvo no `localStorage`.

## 🛍️ Acesse a loja

**▶️ https://mattheusbayer.github.io/bayer-tech-store/**

Funciona no celular e no computador.

## ✨ Funcionalidades

### Loja
- Vitrine de produtos com **busca**, **filtro por categoria** e **ordenação por preço/nome**
- **Detalhe do produto** em janela modal, com estoque em tempo real
- Aviso de estoque baixo e produto esgotado

### Carrinho
- Adicionar, remover e alterar quantidades (respeitando o estoque)
- Subtotal, **frete simulado** (grátis acima de R$ 299) e total
- **Cupom de desconto**: tente `BAYER10` (10%) ou `ROBOTICA15` (15%)

### Clientes
- **Cadastro de novos clientes** (nome, e-mail, telefone e endereço) com validação
- **Consulta de clientes** com busca por nome, e-mail ou telefone
- Ficha do cliente com dados e **histórico de pedidos**

### Checkout e pagamentos (simulados)
- **Pix** com código fictício de demonstração (claramente marcado, não pague)
- **Cartão de crédito** com máscara e validação — os dados não são enviados nem salvos
- **Boleto** fictício com vencimento simulado
- Ao finalizar: gera **número do pedido**, status e **baixa automática de estoque**

### Pedidos
- Consulta de pedidos com busca por número/cliente e **filtro por status**

### Painel administrativo
- **Adicionar, editar e remover produtos** (nome, preço, categoria, estoque, ícone e descrição)
- Resumo com total de produtos, clientes, pedidos e receita simulada
- Pedidos recentes e botão para **restaurar os dados de demonstração**

## 🧪 Como testar

1. Abra a loja, busque um produto e adicione ao carrinho 🛒
2. Aplique o cupom `BAYER10`
3. Cadastre um cliente na aba **Clientes** 👥
4. Finalize a compra escolhendo Pix, cartão ou boleto (tudo simulado)
5. Veja o pedido na aba **Pedidos** 📦 e o estoque atualizado no **Admin** ⚙️

## 🗂️ Estrutura do projeto

```
bayer-tech-store/
├── index.html      # estrutura da página (loja, clientes, pedidos, admin, checkout)
├── css/
│   └── style.css   # visual responsivo
├── js/
│   └── app.js      # toda a lógica: produtos, carrinho, clientes, pedidos, pagamentos simulados
└── README.md
```

## 🛠️ Tecnologias

- HTML5 semântico
- CSS3 (grid, flexbox, responsivo, sem imagens externas — só emoji e gradientes)
- JavaScript puro (ES6+), com persistência em `localStorage`

## 👨‍🏫 Autor

**Matheus Bayer** — professor de robótica, IA e programação, de Ibaiti-PR, Brasil.

🔗 Meus links: https://mattheusbayer.github.io/links/
