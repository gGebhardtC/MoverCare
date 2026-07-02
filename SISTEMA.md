# MoverCare — Dicionário do Sistema

> Sistema hospitalar de gerenciamento de transporte interno de pacientes. Conecta Enfermagem, Maqueiros e Coordenação em tempo real via Supabase.

---

## Índice

1. [Visão Geral](#visão-geral)
2. [Arquitetura](#arquitetura)
3. [Estrutura de Pastas](#estrutura-de-pastas)
4. [Tecnologias e Dependências](#tecnologias-e-dependências)
5. [Backend — Supabase](#backend--supabase)
6. [Banco de Dados — Tabelas](#banco-de-dados--tabelas)
7. [Banco de Dados — Enums](#banco-de-dados--enums)
8. [Funções RPC — Catálogo Completo](#funções-rpc--catálogo-completo)
9. [Edge Functions](#edge-functions)
10. [Módulo Enfermagem](#módulo-enfermagem-movercare-enfermagem)
11. [Módulo Coordenador](#módulo-coordenador-movercare-coordenador-starter)
12. [Papéis e Permissões](#papéis-e-permissões)
13. [Fluxo do Chamado de Transporte](#fluxo-do-chamado-de-transporte)
14. [SLA — Cálculo e Regras](#sla--cálculo-e-regras)
15. [Realtime — Canais Supabase](#realtime--canais-supabase)
16. [Auditoria](#auditoria)
17. [Escala de Maqueiros](#escala-de-maqueiros)
18. [Configurações do Coordenador](#configurações-do-coordenador)
19. [Tipos de Transporte](#tipos-de-transporte)
20. [Precauções de Infecção](#precauções-de-infecção)
21. [Setup e Deploy](#setup-e-deploy)
22. [Glossário](#glossário)

---

## Visão Geral

O MoverCare é uma plataforma web/PWA para hospitais que centraliza e agiliza o transporte interno de pacientes. O sistema conecta três atores:

| Ator | Descrição |
|---|---|
| **Enfermeira** | Solicita chamados de transporte a partir de qualquer setor |
| **Maqueiro** | Recebe, aceita e executa os chamados de transporte |
| **Coordenador / Admin** | Supervisiona toda a operação em tempo real, gerencia equipes e setores |

A comunicação em tempo real entre as partes é feita via **Supabase Realtime** (subscriptions em WebSocket).

---

## Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                             │
│                                                             │
│  ┌──────────────────────┐   ┌──────────────────────────┐   │
│  │  movercare-enfermagem │   │  movercare-coordenador   │   │
│  │  React + TypeScript  │   │  React (JSX)             │   │
│  │  Vite                │   │  Vite                    │   │
│  └──────────┬───────────┘   └───────────┬──────────────┘   │
└─────────────┼─────────────────────────── ┼────────────────────┘
              │  Supabase JS v2             │
              ▼                             ▼
┌─────────────────────────────────────────────────────────────┐
│                    SUPABASE (Backend)                       │
│                                                             │
│  ┌──────────────┐  ┌────────────┐  ┌────────────────────┐  │
│  │  Auth        │  │  Realtime  │  │  Edge Functions    │  │
│  │  (JWT)       │  │  (WS)      │  │  (Deno/TypeScript) │  │
│  └──────────────┘  └────────────┘  └────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  PostgreSQL                                          │  │
│  │  profiles · sectors · transport_calls                │  │
│  │  maqueiro_statuses · call_history                    │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## Estrutura de Pastas

```
MoverCare/
├── README.md
├── SISTEMA.md                         ← este arquivo
│
├── movercare-enfermagem/              ← Painel da Enfermagem (TypeScript)
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── src/
│       ├── App.tsx                    ← raiz da aplicação, gerencia sessão
│       ├── main.tsx
│       ├── lib/supabase.ts            ← cliente Supabase
│       ├── types/movercare.ts         ← todos os tipos TypeScript
│       ├── schemas/createCallSchema.ts← validação Zod do formulário
│       ├── services/movercareService.ts← todas as chamadas ao Supabase
│       ├── screens/
│       │   ├── LoginScreen.tsx
│       │   ├── NursingDashboard.tsx   ← layout principal, navegação
│       │   ├── CreateCallScreen.tsx   ← formulário de novo chamado
│       │   └── CallsPanel.tsx         ← lista e detalhe de chamados
│       └── styles/                    ← CSS modular por feature
│
├── movercare-coordenador-starter/     ← Painel do Coordenador (JavaScript)
│   ├── package.json
│   └── src/
│       ├── main.jsx                   ← aplicação inteira (SPA monolítica)
│       ├── supabaseClient.js          ← cliente Supabase
│       ├── styles.css
│       └── styles/                    ← CSS modular por feature
│
└── movercare-coordenador-starter/
    └── supabase/
        ├── functions/
        │   └── coordinator-admin-users/
        │       └── index.ts           ← Edge Function para gestão de usuários
        └── sql/
            ├── coordenador_funcoes.sql          ← RPCs do coordenador
            ├── 09_funcionarios_coordenador.sql  ← migração da tabela profiles
            └── criar_usuario_coordenador_exemplo.sql
```

---

## Backend — Supabase

### Tabelas Principais

#### `profiles`
Perfil de cada usuário do sistema. Vinculado ao `auth.users` pelo `id`.

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | `uuid` | PK, igual ao `auth.users.id` |
| `full_name` | `text` | Nome completo |
| `name` | `text` | Nome alternativo (legado) |
| `email` | `text` | E-mail |
| `phone` | `text` | Telefone |
| `role` | `user_role` | `ENFERMEIRA \| MAQUEIRO \| COORDENADOR \| ADMIN` |
| `active` | `boolean` | Conta ativa |
| `sector_id` | `uuid` | Setor fixo do usuário |
| `current_sector_id` | `uuid` | Setor atual (maqueiro) |
| `avatar_url` | `text` | Foto de perfil |
| `created_at` | `timestamptz` | Data de criação |
| `updated_at` | `timestamptz` | Última atualização (trigger automático) |

#### `sectors`
Setores do hospital (UTI, CC, Pronto-Socorro, etc.).

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | `uuid` | PK |
| `name` | `text` | Nome do setor |
| `order_position` | `int` | Ordem de exibição |
| `active` | `boolean` | Setor ativo |
| `qr_token` | `text` | Token para leitura QR |

#### `transport_calls`
Chamados de transporte de pacientes.

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | `uuid` | PK |
| `number` | `int` | Número sequencial |
| `patient_code` | `text` | Identificação do paciente + leito |
| `origin_sector_id` | `uuid` | Setor de origem |
| `destination_sector_id` | `uuid` | Setor de destino |
| `transport_type` | `transport_type` | Tipo de transporte (22 opções) |
| `priority` | `call_priority` | `NORMAL \| URGENTE \| CRITICO` |
| `risk` | `transport_risk` | `BAIXO \| MEDIO \| ALTO` |
| `status` | `call_status` | Status atual do chamado |
| `requester_id` | `uuid` | Enfermeira que abriu o chamado |
| `assigned_maqueiro_id` | `uuid` | Maqueiro designado |
| `destination_communicated` | `boolean` | Destino comunicado |
| `team_confirmed` | `boolean` | Equipe confirmada |
| `equipment_confirmed` | `boolean` | Equipamento confirmado |
| `infection_precaution` | `text` | Precaução de infecção |
| `observation` | `text` | Observações livres |
| `accepted_at` | `timestamptz` | Quando o maqueiro aceitou |
| `qr_origin_read_at` | `timestamptz` | Leitura QR na origem |
| `qr_destination_read_at` | `timestamptz` | Leitura QR no destino |
| `completed_at` | `timestamptz` | Conclusão do transporte |
| `cancelled_at` | `timestamptz` | Data de cancelamento |
| `cancellation_reason` | `text` | Motivo do cancelamento |
| `created_at` | `timestamptz` | Data de criação |
| `updated_at` | `timestamptz` | Última atualização |

#### `maqueiro_statuses`
Status operacional em tempo real de cada maqueiro.

| Coluna | Tipo | Valores |
|---|---|---|
| `maqueiro_id` | `uuid` | FK para `profiles` |
| `status` | `maqueiro_status` | `DISPONIVEL \| EM_DESLOCAMENTO \| EM_PAUSA \| OFFLINE \| SEM_STATUS` |
| `updated_at` | `timestamptz` | Última atualização |

#### `call_history`
Trilha de auditoria de todas as mudanças de status dos chamados.

| Coluna | Tipo | Descrição |
|---|---|---|
| `call_id` | `uuid` | FK para `transport_calls` |
| `actor_id` | `uuid` | Usuário que realizou a ação |
| `from_status` | `call_status` | Status anterior |
| `to_status` | `call_status` | Novo status |
| `description` | `text` | Descrição textual da ação |

---

## Módulo Enfermagem (`movercare-enfermagem`)

### Stack
- **React 18** + **TypeScript**
- **Vite 5** como bundler
- **Supabase JS v2** para dados e autenticação
- **react-hook-form** + **Zod** para validação de formulários
- **lucide-react** para ícones

### Fluxo de Autenticação

```
App.tsx → getMyProfile()
  ├── Sessão inválida → LoginScreen
  ├── Role inválido (MAQUEIRO) → erro + LoginScreen
  └── ENFERMEIRA | COORDENADOR | ADMIN → NursingDashboard
```

### Telas

| Tela | Componente | Acesso |
|---|---|---|
| Login | `LoginScreen.tsx` | Público |
| Dashboard principal | `NursingDashboard.tsx` | Autenticado |
| Novo chamado | `CreateCallScreen.tsx` | Autenticado |
| Lista de chamados | `CallsPanel.tsx` | Autenticado |

### Funcionalidades

- **Dashboard** com filtros: Todos / Aguardando / Aceitos / Em trânsito / Concluído
- **Criação de chamados** com seleção de setor, tipo de transporte, prioridade, risco, precauções de infecção e maqueiro pré-selecionado opcional
- **Lista de chamados** com timeline de progresso visual (5 etapas)
- **Cancelamento** de chamados ativos
- **Modo claro/escuro** (Dark Mode)
- **Atualização em tempo real** via Supabase Realtime
- **Indicadores SLA** por chamado

---

## Módulo Coordenador (`movercare-coordenador-starter`)

### Stack
- **React 18** (JSX, sem TypeScript)
- **Vite** como bundler
- **Supabase JS v2**
- **lucide-react** para ícones
- **qrcode** para geração de QR Codes
- **jsPDF** para exportação em PDF

### Páginas do Menu

| ID | Label | Descrição |
|---|---|---|
| `overview` | Dashboard | KPIs, chamados ativos, alertas |
| `calls` | Chamados | Lista completa com filtros |
| `newcall` | Novo Chamado | Abrir chamado como coordenador |
| `maqueiros` | Maqueiros | Status operacional em tempo real |
| `schedule` | Escala | Escala da equipe de maqueiros |
| `employees` | Funcionários | CRUD de funcionários (via Edge Function) |
| `map` | Mapa | Mapa visual dos setores do hospital |
| `sectors` | Setores | CRUD de setores |
| `qrcodes` | QR Codes | Geração e exportação de QR Codes por setor |
| `settings` | Configurações | SLA, alertas e preferências |
| `profile` | Perfil | Dados do coordenador logado |

### Funcionalidades Exclusivas do Coordenador

- **Reatribuição manual** de chamados para outro maqueiro disponível (RPC `coordinator_reassign_call`)
- **Geração de QR Codes** por setor com exportação em PDF
- **Auditoria local** das ações do coordenador (salvo no `localStorage`)
- **Alertas configuráveis** (novos chamados, chamados atrasados, chamados sem maqueiro)
- **Auto-refresh** configurável (padrão: 10 segundos)
- **Mapa de setores** com visualização de carga por setor

---

## Papéis e Permissões

| Papel | Acesso ao Painel de Enfermagem | Acesso ao Painel do Coordenador |
|---|---|---|
| `ENFERMEIRA` | ✅ Total | ❌ |
| `MAQUEIRO` | ❌ | ❌ (app mobile próprio) |
| `COORDENADOR` | ✅ Total | ✅ Total |
| `ADMIN` | ✅ Total | ✅ Total |

A validação de papel é feita em dois níveis:
1. **Frontend**: checagem do `profile.role` após login
2. **Banco de dados**: todas as RPCs verificam `auth.uid()` e o `role` em `profiles` antes de executar

---

## Modelo de Dados

### Enums

```sql
-- Papéis de usuário
user_role: ENFERMEIRA | MAQUEIRO | COORDENADOR | ADMIN

-- Status do chamado
call_status: ABERTO | AGUARDANDO_MAQUEIRO | ENVIADO | ACEITO
           | A_CAMINHO_ORIGEM | EM_TRANSITO | CONCLUIDO
           | CANCELADO | ATRASADO

-- Prioridade
call_priority: NORMAL | URGENTE | CRITICO

-- Risco de transporte
transport_risk: BAIXO | MEDIO | ALTO

-- Status do maqueiro
maqueiro_status: DISPONIVEL | EM_DESLOCAMENTO | EM_PAUSA | OFFLINE | SEM_STATUS
```

---

## Fluxo do Chamado de Transporte

```
Enfermeira cria chamado
        │
        ▼
   ABERTO / AGUARDANDO_MAQUEIRO
        │
        │  Sistema ou coordenador designa maqueiro
        ▼
    ENVIADO ──────────── (notificação push para maqueiro)
        │
        │  Maqueiro aceita no app mobile
        ▼
    ACEITO
        │
        │  Maqueiro lê QR Code do setor de origem
        ▼
  A_CAMINHO_ORIGEM
        │
        │  Maqueiro chega e inicia o transporte
        ▼
   EM_TRANSITO
        │
        │  Maqueiro lê QR Code do setor de destino
        ▼
   CONCLUIDO
```

Estados paralelos de exceção:
- **ATRASADO**: chamado ultrapassou o SLA configurado sem progressão
- **CANCELADO**: cancelado pela enfermeira ou pelo coordenador

---

## Funções RPC (Supabase)

Todas as funções são `SECURITY DEFINER` e validam o papel do usuário autenticado.

| Função | Caller | Descrição |
|---|---|---|
| `create_transport_call(...)` | Enfermagem | Cria um novo chamado de transporte |
| `assign_call_to_selected_maqueiro(p_call_id, p_maqueiro_id)` | Enfermagem | Atribui o chamado a um maqueiro específico |
| `get_available_maqueiros_for_call(p_origin, p_destination)` | Enfermagem | Retorna maqueiros disponíveis, priorizando por setor |
| `coordinator_get_available_maqueiros_for_call(...)` | Coordenador | Versão coordenador do mesmo select |
| `coordinator_reassign_call(p_call_id, p_maqueiro_id)` | Coordenador | Reatribui chamado, atualiza status do maqueiro e grava histórico |

### Regras de negócio da `coordinator_reassign_call`

1. Valida que o usuário é `COORDENADOR` ou `ADMIN`
2. Bloqueia reatribuição de chamados `CONCLUIDO` ou `CANCELADO`
3. Verifica que o maqueiro alvo está `DISPONIVEL`
4. Verifica que o maqueiro alvo não tem outro chamado ativo (`ENVIADO`, `A_CAMINHO_ORIGEM`, `EM_TRANSITO`)
5. Atualiza o chamado para `ENVIADO` e o maqueiro para `EM_DESLOCAMENTO`
6. Registra a ação em `call_history`

---

## Edge Functions

### `coordinator-admin-users`

Roda em **Deno** (TypeScript), acessível apenas para `COORDENADOR` e `ADMIN`.

**Ações disponíveis:**

| `action` | Payload esperado | Descrição |
|---|---|---|
| `list` | — | Lista todos os funcionários de `profiles` |
| `create` | `{ email, password, full_name, role, phone? }` | Cria usuário no Supabase Auth + insere em `profiles` |
| `update` | `{ id, full_name?, role?, phone? }` | Atualiza dados do funcionário |
| `reset-password` | `{ id, password }` | Redefine a senha (mínimo 6 caracteres) |
| `set-active` | `{ id, active: boolean }` | Ativa ou desativa a conta |

**Papéis permitidos no `create`/`update`:** `MAQUEIRO`, `ENFERMEIRA`, `COORDENADOR`, `ADMIN`

---

## Configurações do Coordenador

Salvas no `localStorage` com a chave `movercare_coord_settings_v1`.

| Configuração | Padrão | Descrição |
|---|---|---|
| `acceptDeadlineMinutes` | `8` | SLA: tempo máximo para maqueiro aceitar o chamado |
| `originDeadlineMinutes` | `15` | SLA: tempo máximo para chegar à origem |
| `transportLongMinutes` | `45` | Alerta de transporte demorado |
| `idleAlertMinutes` | `90` | Alerta de maqueiro ocioso |
| `sectorAlertMinCalls` | `3` | Quantidade de chamados para alertar setor congestionado |
| `autoRefreshSeconds` | `10` | Intervalo de atualização automática |
| `priorityDefault` | `'NORMAL'` | Prioridade padrão ao abrir chamado |
| `notifyNewCalls` | `true` | Notificação de novos chamados |
| `notifyDelayedCalls` | `true` | Notificação de chamados atrasados |
| `notifyUnassignedCalls` | `true` | Notificação de chamados sem maqueiro |
| `criticalSectorIds` | `[]` | IDs de setores críticos monitorados com prioridade |

---

## Tipos de Transporte

| Valor | Exibição |
|---|---|
| `MACA` | Maca |
| `CADEIRA_RODAS` | Cadeira de rodas |
| `ACOMPANHAMENTO` | Acompanhamento |
| `AMBULANTE` | Paciente deambulando |
| `LEITO_HOSPITALAR` | Leito hospitalar |
| `POLTRONA` | Poltrona |
| `INCUBADORA` | Incubadora |
| `BERCO_COMUM` | Berço comum |
| `BERCO_AQUECIDO` | Berço aquecido |
| `MACA_BARIATRICA` | Maca bariátrica |
| `CADEIRA_BARIATRICA` | Cadeira bariátrica |
| `PRANCHA_RIGIDA` | Prancha rígida |
| `ISOLAMENTO` | Isolamento |
| `OXIGENIO` | Com oxigênio |
| `MONITORIZADO` | Monitorizado |
| `BOMBA_INFUSAO` | Com bomba de infusão |
| `VENTILACAO_MECANICA` | Ventilação mecânica |
| `UTI_MOVEL` | UTI móvel interna |
| `NEONATAL` | Neonatal |
| `PEDIATRICO` | Pediátrico |
| `OBESO_BARIATRICO` | Obeso / bariátrico |
| `OUTRO` | Outro |

---

## Setup e Deploy

### Pré-requisitos

- Projeto ativo no [Supabase](https://supabase.com)
- Node.js 18+
- Variáveis de ambiente: `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`

> **Importante:** Use sempre a `anon key` no frontend. **Nunca** use `service_role` no app.

### Painel de Enfermagem

```bash
cd movercare-enfermagem
npm install
cp .env.example .env   # preencher VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
npm run dev
```

### Painel do Coordenador

```bash
cd movercare-coordenador-starter
npm install
# criar .env com VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
npm run dev
```

### Banco de Dados (ordem de execução)

1. `supabase/sql/09_funcionarios_coordenador.sql` — adiciona colunas na tabela `profiles`
2. `supabase/sql/coordenador_funcoes.sql` — cria as RPCs do coordenador
3. `supabase/sql/criar_usuario_coordenador_exemplo.sql` — cria usuário de exemplo (opcional)

### Edge Function

```bash
supabase functions deploy coordinator-admin-users
```

### Cadastro de Usuário Coordenador

O usuário precisa existir em `auth.users` **e** em `public.profiles` com:

```sql
role = 'COORDENADOR'  -- ou 'ADMIN'
active = true
```
