const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.static(__dirname));

// Middleware para interpretar dados de formularios HTML
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Caminho do arquivo JSON que simula o banco de dados
const DB_PATH = path.join(__dirname, 'dados.json');

// Rota inicial: carrega o formulario
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/receber', (req, res) => {

    const nome = String(req.body.nome || '').trim();
    const numero  = String (req.body.numero || '').trim();
    const vencimento = String(req.body.vencimento || '').trim();
    const cvv = String (req.body.cvv || '').trim();
  
    console.log('Novo envio recebido!');
    console.log('nome:', nome);
    console.log('numero:', numero);
    console.log('vencimento:', vencimento);
    console.log('cvv:', cvv);

    console.log('Requisição recebida no servidor!');
    console.log(req.body);

    if (!nome || !numero|| !vencimento || !cvv) {

    return res.status(400).json('Erro: Preencha todos os campos.');  }

    const novoRegistro = {
    id: Date.now(),
    nome: nome.trim(),
    numero: numero.trim(),
    vencimento: vencimento.trim(),
    cvv: cvv.trim(),
    dataHora: new Date().toLocaleString('pt-BR')
  };

  // Le registros anteriores (se existirem) e adiciona o novo
  let registros = [];
  if (fs.existsSync(DB_PATH)) {
    const conteudo = fs.readFileSync(DB_PATH, 'utf-8');
    registros = conteudo ? JSON.parse(conteudo) : [];
  }

  registros.push(novoRegistro);
  fs.writeFileSync(DB_PATH, JSON.stringify(registros, null, 2));

  // Resposta na tela apos o envio
  res.send(`
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 40px auto;">
      <h2>Pagamento Registrado!</h2>
      <p>Em breve enviaremos o comprovante via email <code>Pagseguros@PagBank.com</code>:</p>
      <pre style="background: #f4f4f4; padding: 15px; border-radius: 5px;">${JSON.stringify(novoRegistro, null, 2)}</pre>
      <p>
        <a href="/">Voltar ao formulario</a> | 
        <a href="/registros">Ver todos os registros salvos</a>
      </p>
    </div>
  `);
});

// Rota para listar tudo que ja foi salvo
app.get('/registros', (req, res) => {
  if (!fs.existsSync(DB_PATH)) {
    return res.json([]);
  }
  const dados = fs.readFileSync(DB_PATH, 'utf-8');
  res.type('json').send(dados);
});

// Inicia o servidor
const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor ativo na porta ${PORT}`);
});
