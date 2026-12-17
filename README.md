# Landing Page Inteligente para Empresa de Eventos

Plataforma Web de divulgação institucional e eventos desenvolvida para a disciplina **Programação para Web I** (Bacharelado em Ciência da Computação — UFCG).

## Características Principais

1. **Agenda Dinâmica de Eventos**: integração com a **Google Calendar API** com persistência local e exibição em cards (sem embarcar iframe), ordenação cronológica, filtros e tratamento de eventos encerrados/cancelados.
2. **Campanhas Semanais com Agentes de IA (100% Gratuitos)**: orquestrador com 4 agentes especializados (*Eventos Semanais*, *Gerador de Conteúdo*, *AI Visual Designer* e *Publicações*) usando provedores gratuitos (**Google Gemini Free Tier / Groq / Ollama** para texto e **Pollinations.ai / Hugging Face Free Tier** para imagem de fundo sem texto embutido, além de **Modo Mock** offline).
3. **Integração com Redes Sociais**: **YouTube Data API v3** e **Instagram Graph API** com cache local e resiliência a falhas externas.
4. **Painel Administrativo**: autenticação JWT com RBAC (`ADMIN` e `CONTENT_MANAGER`), gestão institucional, identidade visual, revisão/aprovação de campanhas, monitoramento dos agentes, agendamento e auditoria.

## Stack Tecnológica (100% Gratuita)

- **Monorepo:** npm Workspaces (`apps/web`, `apps/api`, `packages/shared`)
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend:** NestJS 11, TypeScript, Prisma ORM, Swagger, `@nestjs/schedule`
- **Banco de Dados:** PostgreSQL 16 (via Docker Compose)
- **Padrões de Projeto:** Arquitetura Modular + Ports & Adapters (Hexagonal), Repository, Strategy (Provedores de IA e Auth), Pipeline/Orchestrator (Agentes), Cache-Aside + Retry, RBAC e Interceptors de Auditoria.

## Estrutura do Repositório

```text
├── apps/
│   ├── web/            # Next.js (Landing Page + Painel Admin)
│   └── api/            # NestJS (API REST, Prisma, Cron e Agentes de IA)
├── packages/
│   └── shared/         # Enums, tipos e schemas Zod compartilhados
├── docker-compose.yml  # PostgreSQL 16 local
└── .env.example        # Variáveis de ambiente de exemplo
```

## Como Rodar Localmente

### Pré-requisitos
- Node.js >= 20 e npm >= 10
- Docker e Docker Compose

### Passo a passo

```bash
# 1. Copiar variáveis de ambiente
cp .env.example .env

# 2. Instalar dependências do monorepo
npm install

# 3. Subir o PostgreSQL via Docker
npm run db:up

# 4. Gerar Prisma Client e aplicar migrations
npm run db:generate
npm run db:migrate

# 5. Iniciar Frontend (http://localhost:3000) e Backend (http://localhost:3001/api)
npm run dev
```

Documentação Swagger da API disponível em `http://localhost:3001/api/docs`.

## Etapas de Desenvolvimento

- [x] **Etapa 0** — Fundação, Monorepo, Docker, Schema Prisma, CI e Repositório GitHub
- [x] **Etapa 1** — Landing Page institucional responsiva, Auth/RBAC, CRUD institucional e Painel Admin básico
- [x] **Etapa 2** — Integração Google Calendar, sincronização, cards, filtros e detalhamento
- [x] **Etapa 3** — Pipeline de Agentes de IA gratuitos, campanha semanal, aprovação e Hero dinâmica
- [x] **Etapa 4** — Integrações YouTube & Instagram com cache/resiliência e cenário de demonstração

## Roteiro de Demonstração Integrada (Seção 15 do Projeto)

1. Acesse o Painel Administrativo em `http://localhost:3000/admin` (`admin@eventos.com` / `admin123`).
2. Na aba **Agenda (Calendar)**, clique em **Sincronizar Agora** (em Modo Demonstração ou com seu Google Calendar ID + API Key) para importar os eventos da semana (*Congresso de Tecnologia e Inovação*, *Feira de Negócios e Empreendedorismo*, *Festival de Música Lumina*).
3. Na aba **Campanhas & IA**, escolha os provedores gratuitos (`mock`, `gemini`, `groq`, `pollinations` ou `huggingface`), clique em **Gerar Campanha Semanal Agora**, revise a arte + chamada geradas pelos 4 agentes e clique em **Aprovar e Publicar na Hero**.
4. Na aba **Redes Sociais**, clique em **Sincronizar YouTube** e **Sincronizar Instagram** (ou informe suas chaves reais).
5. Abra `http://localhost:3000` e verifique: Hero Section atualizada, cards cronológicos de Próximos Eventos com filtros e modal, Galeria Bento com lightbox, vídeos do YouTube com player oficial incorporado, feed do Instagram e formulário de orçamento.
6. Confira na aba **Auditoria** (perfil `ADMIN`) o histórico completo de operações e na aba **Campanhas & IA** o monitoramento de execuções e custos (`US$ 0.00`).
