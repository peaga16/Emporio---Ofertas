const express = require('express');
const app = express(); 

app.use(express.urlencoded({ extended: false }));


const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync(path.join(__dirname, 'emporio.db'));
app.use(express.static(path.join(__dirname, 'public')));

function listrarProdutos(req, res) {
    const consulta = db.prepare('SELECT id, nome, preco, img, estoque FROM produtos');
    const produtos = consulta.all();
    res.json(produtos);
}

app.get('/produtos', listrarProdutos);

function verificarLogin(req, res) {
    const { usuario, senha } = req.body;
        if (usuario === process.env.ADMIN_USUARIO &&
        senha === process.env.ADMIN_SENHA) {
        return res.send('Credenciais corretas.');
    }

    return res.status(401).send('Usuário ou senha incorretos.');
}

app.post('/login', verificarLogin);

app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000');
});
