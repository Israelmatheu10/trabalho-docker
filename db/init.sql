-- Script executado automaticamente pelo container MySQL no primeiro boot
-- (montado em /docker-entrypoint-initdb.d/). Cria a tabela de usuários.

CREATE TABLE IF NOT EXISTS users (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(120)  NOT NULL,
    email      VARCHAR(160)  NOT NULL UNIQUE,
    created_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

-- Dados de exemplo (opcional) para a listagem não começar vazia
INSERT INTO users (name, email) VALUES
    ('Maria Silva',  'maria.silva@exemplo.com'),
    ('Joao Souza',   'joao.souza@exemplo.com')
ON DUPLICATE KEY UPDATE name = VALUES(name);
