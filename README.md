# Organization

Controle de contas a pagar. Angular + NestJS + MySQL.

## Como rodar

```bash
cp -n .env.example .env     # não sobrescreve um .env existente; troque as senhas
docker compose up -d --wait # MySQL em 127.0.0.1:3307 e e-mails em http://localhost:8025
```

API, em um terminal (http://localhost:3000):

```bash
cd organization-api
npm install
npm run start:dev
```

Front, em outro terminal (http://localhost:4200):

```bash
cd organization-front
npm install
npm start
```

Planejamento em [docs/project-plan.md](docs/project-plan.md).
