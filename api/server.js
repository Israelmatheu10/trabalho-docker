// API Backend - CRUD de usuarios (R1)
// Rotas: GET /users (lista) e POST /users (cria). Respostas em JSON.

const express = require('express');
const { pool, waitForDb } = require('./db');

const app = express();
app.use(express.json());

// Log simples de cada requisicao (ajuda na demonstracao/Wireshark)
app.use((req, res, next) => {
  console.log(`[api] ${req.method} ${req.originalUrl}`);
  next();
});

// Healthcheck
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// GET /users -> lista todos os usuarios
app.get('/users', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, created_at FROM users ORDER BY id DESC'
    );
    res.status(200).json(rows);
  } catch (err) {
    console.error('[api] Erro no GET /users:', err.message);
    res.status(500).json({ error: 'Erro ao listar usuarios' });
  }
});

// POST /users -> cria um usuario
app.post('/users', async (req, res) => {
  const { name, email } = req.body || {};

  if (!name || !email) {
    return res.status(400).json({ error: 'Campos "name" e "email" sao obrigatorios' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO users (name, email) VALUES (?, ?)',
      [name, email]
    );
    res.status(201).json({ id: result.insertId, name, email });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'E-mail ja cadastrado' });
    }
    console.error('[api] Erro no POST /users:', err.message);
    res.status(500).json({ error: 'Erro ao criar usuario' });
  }
});

const PORT = process.env.PORT || 3000;

waitForDb()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`[api] Servidor ouvindo na porta ${PORT}`);
    });
  })
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
