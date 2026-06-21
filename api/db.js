// Pool de conexões com o MySQL usando mysql2/promise.
// O host "mysql" é o NOME DO SERVIÇO no docker-compose: o Docker resolve
// esse nome via DNS interno da rede app_net para o IP do container do banco.

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host:     process.env.DB_HOST || 'mysql',
  port:     process.env.DB_PORT || 3306,
  user:     process.env.DB_USER || 'appuser',
  password: process.env.DB_PASSWORD || 'appuser_secret_123',
  database: process.env.DB_NAME || 'appdb',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Aguarda o banco ficar disponível (o depends_on/healthcheck já ajuda,
// mas mantemos um retry para robustez na 1ª inicialização).
async function waitForDb(retries = 15, delayMs = 3000) {
  for (let i = 1; i <= retries; i++) {
    try {
      const conn = await pool.getConnection();
      await conn.ping();
      conn.release();
      console.log('[db] Conexao com MySQL estabelecida.');
      return;
    } catch (err) {
      console.log(`[db] Tentativa ${i}/${retries} falhou (${err.code}). Aguardando ${delayMs}ms...`);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  throw new Error('[db] Nao foi possivel conectar ao MySQL.');
}

module.exports = { pool, waitForDb };
