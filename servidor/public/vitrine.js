async function carregarProdutos() {
    const resposta = await fetch('/produtos');
  

if(!resposta.ok) {
    console.error('Erro ao carregar produtos:', resposta.status);
    return;
}
const produtos = await resposta.json();
const ofertas = document.querySelector('.ofertas');
for (const produto of produtos) {
    const card = criarCardProduto(produto);
    ofertas.append(card);
}

}  

function criarCardProduto(produto) {
    const card = document.createElement('article');
    card.className = 'produto';

    const img = document.createElement('img');
    img.src = produto.img;
    img.alt = produto.nome;

    const nome = document.createElement('h2');
    nome.textContent = produto.nome;

    const preco = document.createElement('p');
    preco.textContent = `R$ ${produto.preco.toFixed(2)}`;
    preco.className = 'preco';

    const estoque = document.createElement('p');
    estoque.textContent = `Estoque: ${produto.estoque}`;

    card.append(img,nome,preco,estoque);
    return card;
}
carregarProdutos();

