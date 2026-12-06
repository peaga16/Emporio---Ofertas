const express = require('express');
const session = require('express-session');
const { randomBytes } = require('node:crypto');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const app = express();
const db = new DatabaseSync(path.join(__dirname, 'emporio.db'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));
app.use(session({
    secret: randomBytes(32).toString('hex'),
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'strict' }
}));

app.use('/pages', express.static(path.join(__dirname, '..', 'pages')));

app.get('/produtos', (req, res) => {
    const consulta = db.prepare('SELECT id, nome, preco, img, estoque FROM produtos');
    res.json(consulta.all());
});

app.post('/login', (req, res) => {
    const { usuario, senha } = req.body || {};
    if (!usuario || !senha || usuario !== process.env.ADMIN_USUARIO || senha !== process.env.ADMIN_SENHA) {
        return res.status(401).send('Usuário ou senha incorretos. Volte e tente novamente.');
    }
    req.session.admin = true;
    res.redirect(303, '/painel');
});

function exigirAdmin(req, res, next) {
    if (!req.session.admin) return res.redirect(303, '/admin.html');
    next();
}

app.get('/painel', exigirAdmin, (req, res) => {
    res.sendFile(path.join(__dirname, 'painel.html'));
});

app.post('/produtos', exigirAdmin, (req, res) => {
    const { nome, preco, img, estoque } = req.body || {};
    const campos = [nome, preco, img, estoque];
    if (!campos.every(campo => typeof campo === 'string' && campo.trim())) {
        return res.status(400).send('Preencha todos os campos do produto.');
    }
    const valor = Number(preco);
    const quantidade = Number(estoque);
    if (!Number.isFinite(valor) || valor < 0 || !Number.isSafeInteger(quantidade) || quantidade < 0) {
        return res.status(400).send('Confira o preço e a quantidade em estoque.');
    }
    db.prepare('INSERT INTO produtos (nome, preco, img, estoque) VALUES (?, ?, ?, ?)')
        .run(nome.trim(), valor, img.trim(), quantidade);
    res.redirect(303, '/');
});

app.listen(3000, () => console.log('Servidor rodando na porta 3000'));
