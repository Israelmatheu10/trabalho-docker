# Trabalho Prático — Infraestrutura Moderna com Docker, MySQL, Nginx e Wireshark

Pequena infraestrutura de aplicação totalmente containerizada: uma **API Node.js/Express**
faz o CRUD de usuários em um **MySQL**, um **front-end** estático consome essa API e o
**Nginx** atua como **proxy reverso** e único ponto de entrada público. Todo o ambiente é
orquestrado com **Docker Compose**.

## Arquitetura

```
                          HOST (porta 8080)
                                │
                                ▼
        ┌──────────────────────────────────────────┐
        │                  NGINX                     │
        │            (proxy reverso :80)             │
        │   /      → arquivos estáticos (front-end)  │
        │   /api/  → proxy_pass para a API           │
        └───────────────┬───────────────────────────┘
                         │ HTTP interno (rede app_net)
                         ▼
        ┌──────────────────────────────────────────┐
        │             API (Node/Express :3000)       │
        │       GET /users   ·   POST /users         │
        └───────────────┬───────────────────────────┘
                         │ TCP/SQL :3306 (rede app_net)
                         ▼
        ┌──────────────────────────────────────────┐
        │                MySQL :3306                 │
        │         volume mysql_data (persiste)       │
        └──────────────────────────────────────────┘
```

Apenas o Nginx publica porta para o host (`8080:80`). API e MySQL ficam acessíveis
somente pela rede interna `app_net`.

## Estrutura do projeto

```
trabalho-docker/
├── docker-compose.yml      # orquestração dos 3 serviços
├── .env.example            # variáveis de ambiente (copiar para .env)
├── api/
│   ├── Dockerfile          # imagem da API (node:20-slim)
│   ├── package.json
│   ├── server.js           # rotas GET/POST /users
│   └── db.js               # pool de conexão MySQL + retry
├── db/
│   └── init.sql            # cria tabela users no 1º boot
├── nginx/
│   └── default.conf        # configuração do proxy reverso
└── frontend/
    └── index.html          # página com formulário + listagem
```

## Como executar

Pré-requisito: **Docker** e **Docker Compose** instalados.

```bash
# 1. Entrar na pasta do projeto
cd trabalho-docker

# 2. Criar o arquivo de variáveis de ambiente
cp .env.example .env        # Windows PowerShell: copy .env.example .env

# 3. Subir todo o ambiente
docker compose up --build    # (ou: docker-compose up --build)
```

Aguarde o MySQL inicializar (o healthcheck garante que a API só sobe depois).
Acesse no navegador:

- **Aplicação (front-end):** http://localhost:8080
- **API via proxy:** http://localhost:8080/api/users

Para parar: `Ctrl+C` e depois `docker compose down`.
Para apagar também os dados do banco: `docker compose down -v`.

## Testando a API (sem o front-end)

```bash
# Listar usuários
curl http://localhost:8080/api/users

# Criar usuário
curl -X POST http://localhost:8080/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Ana Pereira","email":"ana@exemplo.com"}'
```

## Endpoints

| Método | Rota         | Descrição                  | Status de sucesso |
|--------|--------------|----------------------------|-------------------|
| GET    | `/users`     | Lista todos os usuários    | 200 OK            |
| POST   | `/users`     | Cria um usuário            | 201 Created       |
| GET    | `/health`    | Healthcheck da API         | 200 OK            |

Erros: `400` (campos faltando), `409` (e-mail duplicado), `500` (erro interno).

## Tecnologias

- Docker / Docker Compose
- Node.js 20 + Express + mysql2
- MySQL 8.0
- Nginx 1.27 (alpine)
- HTML/CSS/JS puro no front-end

## Análise de tráfego (Wireshark)

A comunicação HTTP entre o host e o Nginx (porta 8080) pode ser capturada na interface
de loopback. O tráfego interno entre containers trafega na bridge `app_net` (interface
`docker0`/`br-*` no Linux). Veja a seção 6 da documentação para a análise dos pacotes.
