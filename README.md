# Painel de Tarefas — Starter Full Stack React

Monorepo com **API Node.js (Express 5 + Prisma + PostgreSQL + JWT)**, **Web (React + Vite)** e **Mobile (React Native + Expo)**.

## Estrutura

```
.
├── docker-compose.yml      # PostgreSQL local
├── backend/                # API REST
│   ├── prisma/             # schema.prisma + seed.js
│   └── src/ (app, server, db, middleware/, routes/)
├── web/                    # React + Vite
│   └── src/ (pages/, components/, context/, services/)
└── mobile/                 # Expo + React Navigation
    └── src/ (screens/, context/, services/)
```

## Pré-requisitos
Node.js 20+, Docker (ou PostgreSQL 14+ instalado), celular com **Expo Go** ou emulador Android.

## 1. Backend
```bash
docker compose up -d              # sobe o PostgreSQL
cd backend
cp .env.example .env              # ajuste JWT_SECRET
npm install
npx prisma generate
npm run db:push                   # cria as tabelas
npm run seed                      # dados de teste
npm run dev                       # http://localhost:3333/api/health
```

## 2. Web
```bash
cd web
cp .env.example .env
npm install
npm run dev                       # http://localhost:5173
```

## 3. Mobile (Expo)
```bash
cd mobile
cp .env.example .env              # coloque o IP da SUA máquina na rede (ex.: 192.168.0.10)
npm install
npx expo install --fix            # alinha versões das libs ao SDK do Expo
npx expo start                    # escaneie o QR code com o Expo Go
```
- **Emulador Android:** sem `.env`, usa `http://10.0.2.2:3333/api`.
- **Celular físico:** celular e PC na mesma rede Wi-Fi; libere a porta 3333 no firewall.
- Se hospedar a web em outro domínio, adicione-o ao `CORS_ORIGIN` do backend.

## Credenciais de teste (criadas pelo seed)

| Perfil  | E-mail              | Senha         | Permissões                                          |
|---------|---------------------|---------------|-----------------------------------------------------|
| ADMIN   | `admin@teste.com`   | `Admin@123`   | Vê tarefas de todos os usuários e total de usuários |
| CLIENT  | `cliente@teste.com` | `Cliente@123` | Vê e gerencia apenas as próprias tarefas            |

## Endpoints

| Método       | Rota                   | Auth | Descrição                 |
|--------------|------------------------|------|---------------------------|
| POST         | `/api/auth/login`      | —    | Retorna `{ token, user }` |
| POST         | `/api/auth/register`   | —    | Cria usuário CLIENT       |
| GET          | `/api/auth/me`         | JWT  | Usuário logado            |
| GET          | `/api/dashboard/stats` | JWT  | Indicadores               |
| GET/POST     | `/api/tasks`           | JWT  | Lista / cria tarefas      |
| PATCH/DELETE | `/api/tasks/:id`       | JWT  | Atualiza / remove         |

Teste rápido:
```bash
curl -X POST http://localhost:3333/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@teste.com","password":"Admin@123"}'
```

## Deploy no Render

**Rápido (Blueprint):** suba o repositório no GitHub → Render → *New → Blueprint* → selecione o repo.
O `render.yaml` cria o PostgreSQL, a API e a web. Informe quando solicitado:
`CORS_ORIGIN` = URL da web (sem barra final) e `VITE_API_URL` = `https://SUA-API.onrender.com/api`.

**Seed em produção** (plano gratuito não tem shell): do seu computador,
```bash
cd backend
DATABASE_URL="<External Database URL do Render>" npm run seed
```

Observações: o plano gratuito "dorme" após 15 min sem uso (1º acesso demora ~1 min) e o banco gratuito expira.
Depois, ajuste `mobile/eas.json` com a URL da API e gere o APK.

## Gerando o APK

### Opção A — EAS Build (recomendada, na nuvem)
```bash
cd mobile
npm install -g eas-cli
eas login                          # conta gratuita em expo.dev
eas build:configure                # 1ª vez: vincula o projeto
# edite eas.json → build.preview.env.EXPO_PUBLIC_API_URL com a URL/IP acessível pelo celular
eas build -p android --profile preview
```
Ao final, o EAS exibe um link/QR para baixar o `.apk` e instalar no Android.

> A API precisa estar acessível pelo celular via **HTTPS** (ex.: Render). Para testar com `http://`
> numa rede local, adicione o plugin `expo-build-properties` com `usesCleartextTraffic: true`.

### Opção B — Build local
Requer JDK 17 e Android SDK configurados (`ANDROID_HOME`).
```bash
cd mobile
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
# APK em: android/app/build/outputs/apk/release/app-release.apk
```
Ou, com o EAS CLI: `eas build -p android --profile preview --local`.
