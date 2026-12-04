<p align="center">
  <img src="docs/banner.svg" alt="À Mesa — pedidos por QR code, da mesa à cozinha" width="100%">
</p>

<p align="center">
  <a href="https://github.com/monjanecarlos9-eng/a-mesa/actions/workflows/ci.yml"><img src="https://github.com/monjanecarlos9-eng/a-mesa/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/testes-139%20a%20passar-2ea44f?style=flat-square" alt="139 testes">
  <img src="https://img.shields.io/badge/npm%20audit-0%20vulnerabilidades-2ea44f?style=flat-square" alt="0 vulnerabilidades">
  <img src="https://img.shields.io/badge/idiomas-PT%20%7C%20EN-9a3a1d?style=flat-square" alt="PT e EN">
  <img src="https://img.shields.io/badge/licen%C3%A7a-todos%20os%20direitos%20reservados-7c311e?style=flat-square" alt="Todos os direitos reservados">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React_19-20232a?style=for-the-badge&logo=react&logoColor=61dafb" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Tailwind_CSS-0f172a?style=for-the-badge&logo=tailwindcss&logoColor=38bdf8" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/Node.js-5fa04e?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express">
  <img src="https://img.shields.io/badge/Socket.IO-010101?style=for-the-badge&logo=socketdotio&logoColor=white" alt="Socket.IO">
  <img src="https://img.shields.io/badge/PostgreSQL-4169e1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Prisma-2d3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma">
  <img src="https://img.shields.io/badge/Docker-2496ed?style=for-the-badge&logo=docker&logoColor=white" alt="Docker">
</p>

<p align="center">
  <b>O cliente lê o QR code da mesa, escolhe os pratos e envia o pedido pelo telemóvel.<br>
  A cozinha recebe-o ao vivo, e o cliente acompanha cada passo até chegar à mesa.</b><br>
  <sub>Demonstração com o restaurante fictício <i>Tasca do Zé</i></sub>
</p>

<p align="center">
  <a href="#como-funciona">Como funciona</a> ·
  <a href="#funcionalidades">Funcionalidades</a> ·
  <a href="#experimentar">Experimentar</a> ·
  <a href="#arquitetura">Arquitetura</a> ·
  <a href="#seguranca">Segurança</a> ·
  <a href="#por-dentro">Por dentro</a>
</p>

---

<a id="como-funciona"></a>

## ✨ Como funciona

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/02-menu-telemovel.png" alt="Menu da mesa no telemóvel" width="240"><br>
      <b>1. Lê o QR e escolhe</b><br>
      <sub>Menu da mesa, com filtros de dieta e alergénios, em PT ou EN</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/03-carrinho-telemovel.png" alt="Carrinho" width="240"><br>
      <b>2. Envia o pedido</b><br>
      <sub>Carrinho com quantidades e observações, como "sem cebola"</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/04-estado-pedido-telemovel.png" alt="Estado do pedido" width="240"><br>
      <b>3. Acompanha ao vivo</b><br>
      <sub>Do "Pendente" ao "Entregue", e no fim pede a conta</sub>
    </td>
  </tr>
</table>

### 👨‍🍳 Do outro lado, a cozinha recebe tudo em tempo real

<p align="center">
  <img src="docs/screenshots/05-cozinha.png" alt="Painel da cozinha em tempo real" width="100%">
</p>

Cada pedido novo chega com **aviso sonoro**. Muda-se o estado com **um clique**, e o telemóvel do cliente atualiza-se na hora.

---

<a id="funcionalidades"></a>

## 🎯 Funcionalidades

<table>
  <tr>
    <td valign="top" width="50%">

### 📱 Cliente — sem login
- Menu da mesa a partir do **QR code**
- **Filtros**: 🌱 vegetariano, 🌾 sem glúten e os **14 alergénios da UE**
- **Português / English**, com tradução própria de cada prato
- Carrinho com **observações** por prato
- **Estado do pedido ao vivo**
- 🙋 Botão **"Chamar empregado"**
- 🧾 **Conta da mesa**: vê o total da mesa toda, **pede a conta** e **divide-a** por várias pessoas
- 🌙 **Modo escuro**
- Também se pode **ver o menu como convidado**, sem mesa

</td>
    <td valign="top" width="50%">

### 🔔 Cozinha
- Quadro ao vivo: **Pendente → Em preparação → Pronto → Entregue**
- Aviso sonoro para pedidos novos e chamadas de empregado
- Destaque das **observações**, dos pedidos **atrasados** e dos **já pagos**
- Botão para recuar se houver engano

### 🧾 Contas
- Mesas com conta aberta: total e **em falta**
- Destaque e aviso sonoro quando uma mesa **pede a conta**
- **Fechar a conta** em dinheiro, cartão ou MB WAY, com talão e divisão por pessoas; a mesa fica livre para os próximos clientes

### 🛠️ Administração
- **Menu**: categorias, pratos, fotos, preços, esgotados, alergénios
- **Mesas e QR codes**: descarregar, imprimir todos, gerar novos
- 📊 **Vendas**: faturação do dia, últimos 7 dias, pratos mais pedidos
- 👥 **Equipa**: aprovar contas, papéis, suspender, recuperar senhas

</td>
  </tr>
</table>

<details>
<summary><b>📸 Ver mais capturas de ecrã</b></summary>
<br>

| Gestão do menu | Mesas e QR codes |
|---|---|
| ![Gestão do menu](docs/screenshots/06-admin-pratos.png) | ![Mesas e QR codes](docs/screenshots/07-admin-mesas.png) |
| **Vendas** | **Página inicial** |
| ![Vendas](docs/screenshots/08-estatisticas.png) | ![Início](docs/screenshots/01-inicio.png) |
| **Entrada da equipa** | **Modo escuro** |
| ![Login](docs/screenshots/09-login.png) | <img src="docs/screenshots/10-menu-modo-escuro.png" alt="Menu em modo escuro" width="260"> |
| **Contas das mesas** | **Fechar a conta** |
| ![Contas](docs/screenshots/11-contas.png) | ![Fechar a conta](docs/screenshots/12-fechar-conta.png) |
| **Conta da mesa no telemóvel** | |
| <img src="docs/screenshots/13-conta-telemovel.png" alt="Conta da mesa no telemóvel" width="260"> | |

</details>

---

<a id="experimentar"></a>

## 🚀 Experimentar

### Com Docker — um só comando

```bash
docker compose up --build
```

Abre **http://localhost:8080**. Arrancam os 3 serviços (site, API e base de dados), com o menu, 10 mesas, contas de teste e vendas dos últimos 7 dias já preenchidos.

### Sem Docker — para desenvolver

Só precisas do **Node.js 20+**. O PostgreSQL vem incluído.

```bash
npm run setup     # instala tudo (só da primeira vez)
npm run dev       # base de dados + API + site, com recarga automática
```

Abre **http://localhost:5180**.

### 🔑 Contas de teste

| Papel | Email | Palavra-passe | Acesso |
|---|---|---|---|
| 🛠️ Admin | `admin@tascadoze.pt` | `admin123` | tudo: menu, mesas e QR, vendas, equipa, cozinha |
| 👨‍🍳 Cozinha | `cozinha@tascadoze.pt` | `cozinha123` | painel da cozinha |
| 📱 Cliente | — | — | sem login: abre o QR de uma mesa em **Admin → Mesas e QR**, ou **"Ver como convidado"** |

> Estas contas só existem localmente. Num site público as palavras-passe são aleatórias, e sem elas a **primeira conta registada** fica admin.

<details>
<summary><b>📱 Testar com o telemóvel</b></summary>
<br>

1. Liga o PC e o telemóvel à mesma rede Wi-Fi.
2. O `npm run dev` mostra um endereço "Network", por exemplo `http://192.168.1.20:5180`.
3. Em **Admin → Mesas e QR**, põe esse endereço no campo "Endereço usado nos QR codes".
4. Lê o QR code com a câmara do telemóvel.

</details>

<details>
<summary><b>💳 Pagamento pelo telemóvel (desligado)</b></summary>
<br>

Por agora, o cliente **paga no fim da refeição**: pede a conta no telemóvel e a equipa regista o pagamento (dinheiro, cartão ou MB WAY) ao fechar a conta.

O pagamento pelo telemóvel existe, mas é **simulado** e está **desligado**: sem um processador de pagamentos real, qualquer pessoa podia marcar um pedido como pago. Enquanto estiver desligado, a API recusa-o (403).
Para o ligar numa demonstração, define `PAGAMENTO_ONLINE=1` na API e `VITE_PAGAMENTO_ONLINE=1` no site. Para testar com cartão, usa `4242 4242 4242 4242`, uma validade futura e qualquer CVV.

</details>

<details>
<summary><b>⚙️ Portas, dados e npm 11</b></summary>
<br>

- Portas: site `5180`, API `4000`, PostgreSQL local `5433`.
- Os dados ficam em `server/.pgdata/`. Apaga essa pasta para recomeçar do zero.
- Com outro PostgreSQL em `server/.env`: `npm run dev -- --sem-db`.
- **npm 11 (allow-scripts):** as aprovações necessárias estão nos `package.json`. Em macOS ou Linux, corre `npm approve-scripts --allow-scripts-pending` depois do `npm run setup`.

</details>

---

<a id="arquitetura"></a>

## 🏗️ Arquitetura

```mermaid
flowchart LR
    subgraph Browser
        C["📱 Cliente<br/>(menu, carrinho, estado)"]
        E["👨‍🍳 Cozinha / 🛠️ Admin"]
    end
    subgraph web["🌐 web — nginx"]
        SPA["React + TypeScript<br/>(Vite, Tailwind)"]
    end
    subgraph api["⚙️ api — Node.js"]
        REST["Express 5<br/>API REST /api"]
        WS["Socket.IO<br/>tempo real"]
        PR["Prisma ORM"]
    end
    subgraph db["🗄️ db"]
        PG[("PostgreSQL 17")]
    end
    C & E -->|HTTP| SPA
    C & E -->|"/api (JSON + JWT)"| REST
    C & E <-->|"WebSocket: novo_pedido,<br/>estado_atualizado, ..."| WS
    REST --> PR --> PG
    REST -. emite eventos .-> WS
```

- **Site** (`client/`): React, servido como ficheiros estáticos (nginx no Docker).
- **API** (`server/`): Express com validação Zod em todas as entradas, login com JWT e Socket.IO no mesmo servidor. Cada mudança (pedido novo, estado, menu) é enviada só a quem a deve ver.
- **Base de dados**: PostgreSQL via Prisma, com **migrações versionadas** em `server/prisma/migrations/`.

<details>
<summary><b>🗄️ Modelo de dados</b></summary>
<br>

```mermaid
erDiagram
    UTILIZADOR ||--o{ RECUPERACAO_SENHA : pede
    CATEGORIA ||--o{ PRATO : agrupa
    MESA ||--o{ PEDIDO : faz
    PEDIDO ||--|{ ITEM_PEDIDO : contem
    PRATO ||--o{ ITEM_PEDIDO : "aparece em"

    UTILIZADOR {
        int id PK
        string nome
        string email UK
        string password_hash "bcrypt"
        enum papel "admin | cozinha"
        bool aprovado
        int sessao_versao "invalida sessoes"
    }
    RECUPERACAO_SENHA {
        int id PK
        int utilizador_id FK
        string token_hash UK "SHA-256"
        datetime expira_em
        datetime usado_em
    }
    SESSAO_TERMINADA {
        string jti PK "token apos logout"
        datetime expira_em
    }
    CATEGORIA {
        int id PK
        string nome
        string nome_en
        int ordem
    }
    PRATO {
        int id PK
        int categoria_id FK
        string nome
        string descricao
        decimal preco
        string imagem_url
        bool disponivel "esgotado = false"
        bool vegetariano
        bool sem_gluten
        string_array alergenios "14 da UE"
    }
    MESA {
        int id PK
        int numero UK
        string qr_token UK "vai no QR code"
        datetime conta_pedida_em "pediu a conta"
    }
    PEDIDO {
        int id PK
        int mesa_id FK
        enum estado "pendente > em_preparacao > pronto > entregue"
        decimal total
        datetime criado_em
        enum metodo_pagamento "mbway | cartao | dinheiro"
        datetime pago_em
        bool pago_online "pago no telemovel"
        datetime fechado_em "conta fechada"
    }
    ITEM_PEDIDO {
        int id PK
        int pedido_id FK
        int prato_id FK
        int quantidade
        decimal preco_unitario "preco no momento do pedido"
        string observacoes
    }
```

**Porquê PostgreSQL?** Os dados são relacionais: um pedido pertence a uma mesa, tem itens, e cada item aponta para um prato. As chaves estrangeiras e as transações garantem a consistência (não se apaga um prato já pedido, e um pedido grava-se inteiro ou não se grava). O `DECIMAL` evita erros de arredondamento nos preços, e as vendas são consultas de agregação, onde o SQL é forte. O `preco_unitario` fica em cada item, para que mudar um preço não altere os pedidos antigos.

| Migração | O que muda |
|---|---|
| `20261126000000_init` | utilizadores, categorias, pratos, mesas, pedidos, itens |
| `20261126141621_contas_e_recuperacao` | aprovação de contas, versão de sessão, recuperação de senha |
| `20261126142359_alergenios_idiomas_pagamento` | traduções EN, dieta, alergénios, pagamento |
| `20261126200000_sessoes_terminadas` | logout no servidor |
| `20261204190000_fechar_conta` | conta da mesa: pedir a conta, pagamento em dinheiro, contas fechadas |

</details>

---

<a id="seguranca"></a>

## 🔒 Segurança

Pensado desde o início para resistir aos ataques mais comuns. Destaques:

| | |
|---|---|
| 🔐 **Senhas** | bcrypt (custo 12), mínimo de 8 caracteres com letras e números |
| 🚦 **Força bruta** | limites por IP **e** por conta, que travam ataques vindos de muitos IPs |
| 🎫 **Sessões** | JWT verificado na base de dados a cada pedido; o logout invalida-o mesmo que tenha sido copiado |
| 💶 **Preços** | vêm sempre da base de dados, nunca do telemóvel do cliente |
| 🖼️ **Uploads** | só imagens verdadeiras, confirmadas pelos primeiros bytes do ficheiro |
| 🛡️ **Navegador** | Helmet, CSP sem scripts inline, HSTS, `X-Frame-Options: DENY`, CORS restrito |

<details>
<summary><b>Ver a tabela completa de ameaças e proteções</b></summary>
<br>

| Ameaça | Proteção |
|---|---|
| Adivinhar senhas | 10 tentativas **falhadas** por IP a cada 15 min e 20 por **conta** a cada hora. Tempo de resposta igual quer o email exista quer não. |
| Ficar dono do site no lançamento | Num site novo, a 1.ª conta (admin) exige o `CODIGO_CONFIGURACAO` secreto do servidor |
| Fugir aos limites com IPs falsos | O `X-Forwarded-For` só é aceite atrás de um proxy real (`TRUST_PROXY`) |
| Descobrir quem tem conta | "Recuperar senha" responde sempre o mesmo |
| Alguém registar-se e entrar na cozinha | Contas novas ficam pendentes até o admin aprovar |
| Sessões roubadas ou antigas | Mudar a senha, o papel ou suspender **termina todas as sessões** e **corta logo o tempo real** |
| Links de recuperação | Token de 256 bits; só o hash SHA-256 é guardado. Uso único, 30 min de validade. |
| Ver pedidos de outras mesas | Acompanhar um pedido exige o token do QR da mesa |
| Pedidos falsos em massa | Limite por mesa, para as mesas não se bloquearem umas às outras no mesmo Wi-Fi |
| URLs perigosos nas imagens | Só `https://`, `http://` ou `/uploads/…` (bloqueia `javascript:` e `data:`) |
| Ataques sem rasto | Registo `[seguranca]` com logins falhados, bloqueios, contas e papéis alterados, sem nunca registar senhas |
| Erros que revelam o interior | Mensagens genéricas, sem stack traces. Pedidos gigantes recebem 413. |
| Má configuração em produção | O servidor recusa arrancar sem `JWT_SECRET` (32+ caracteres) e sem `FRONTEND_URL` |
| Pagamentos falsos | O pagamento pelo telemóvel está desligado na API (403): ninguém marca um pedido como pago sem pagar. Dados de cartão nunca são aceites. |

</details>

---

<a id="por-dentro"></a>

## 🔬 Por dentro

<details>
<summary><b>🧪 Testes e CI — 139 testes automáticos</b></summary>
<br>

```bash
npm run lint            # ESLint em todo o projeto
npm test                # todos os testes
npm run test:backend    # 120 testes da API, contra servidores reais
npm run test:frontend   # 19 testes do front-end (Vitest + Testing Library)
```

| Onde | O que testa |
|---|---|
| `testes/1-funcionalidades.test.mjs` | menu, pedidos e cozinha em tempo real, preços, pagamento, administração |
| `testes/2-contas.test.mjs` | conta da mesa: pedir a conta, dividir, pagamentos ao balcão, fechar a conta |
| `testes/3-seguranca.test.mjs` | permissões, tokens forjados, login/logout, contas, uploads maliciosos, limites |
| `testes/4-producao.test.mjs` | configuração da 1.ª conta, CORS, HTTPS, ataque distribuído a uma conta |
| `client/src/**/*.test.ts(x)` | cliente da API, validação de pagamentos, dividir a conta, formatação, componentes |

Os testes da API usam uma base de dados temporária, que é apagada no fim.
A **CI no GitHub Actions** corre o lint, os tipos, os 139 testes, o build e um `docker compose up` real em cada push e em cada Pull Request.

</details>

<details>
<summary><b>📚 API REST</b></summary>
<br>

A documentação completa, com pedidos prontos a executar, está em **[docs/api.http](docs/api.http)** (VS Code + extensão *REST Client*).
Os erros vêm sempre como `{ "erro": "mensagem legível" }`, com o código HTTP certo.

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/api/auth/login` · `/api/auth/sair` | público · equipa | entrar / terminar sessão |
| POST | `/api/auth/registar` · `/api/auth/recuperar` | público | criar conta / recuperar senha |
| GET | `/api/menu` | público | categorias e pratos (PT/EN, alergénios) |
| POST | `/api/mesas/:token/chamar` | público | chama o empregado |
| POST | `/api/pedidos` | público | cria o pedido → `novo_pedido` |
| GET | `/api/pedidos/:id?token=` | público, com token da mesa | estado do pedido |
| POST | `/api/pedidos/:id/pagar` | público, com token da mesa | pagamento simulado |
| PATCH | `/api/pedidos/:id/estado` | cozinha/admin | muda o estado → `estado_atualizado` |
| CRUD | `/api/pratos` · `/api/categorias` · `/api/mesas` | admin | gestão do menu e das mesas |
| GET | `/api/mesas/:token/conta` | público, com token da mesa | conta da mesa (todos os telemóveis) |
| POST | `/api/mesas/:token/pedir-conta` | público, com token da mesa | pede a conta → `conta_pedida` |
| GET | `/api/contas` | cozinha/admin | mesas com conta aberta |
| POST | `/api/contas/:mesaId/fechar` | cozinha/admin | fecha a conta (dinheiro, cartão, MB WAY) → `conta_fechada` |
| GET | `/api/estatisticas` · `/api/utilizadores` | admin | vendas / equipa |

</details>

<details>
<summary><b>📁 Estrutura do projeto</b></summary>
<br>

```
client/                     site (React + Vite + Tailwind)
  src/pages/                menu, estado do pedido, cozinha, administração, contas
  src/lib/                  API, tempo real, idiomas PT/EN, pagamentos
  Dockerfile, nginx.conf    imagem do site
server/                     API (Express + Prisma + Socket.IO)
  prisma/                   esquema, migrações e dados de exemplo
  src/routes/               auth, menu, mesas, pedidos, pratos, categorias, estatísticas, equipa, upload
  src/seguranca.ts          senhas, validação, limites de tentativas
  Dockerfile                imagem da API
testes/                     testes da API
docs/                       API (.http), capturas de ecrã e banner
docker-compose.yml          os 3 serviços: web, api, db
render.yaml                 deploy no Render com um clique
.github/workflows/ci.yml    lint + testes + Docker em cada push
```

</details>

<details>
<summary><b>☁️ Pôr online (Render)</b></summary>
<br>

O [render.yaml](render.yaml) cria os 3 serviços de uma vez: base de dados, API e site, com https automático.

1. Abre **https://render.com/deploy?repo=https://github.com/monjanecarlos9-eng/a-mesa** e entra com o GitHub.
2. Carrega em **Apply** e espera que os 3 serviços fiquem **Live** (5 a 10 minutos da primeira vez).
3. Se o Render tiver acrescentado letras aos nomes, acerta `FRONTEND_URL` (na API) e `VITE_API_URL` (no site) e faz **Manual Deploy**.
4. As palavras-passe das contas de teste são **aleatórias**. Estão em `a-mesa-tasca-api` → **Environment** → `DEMO_SENHA_ADMIN` e `DEMO_SENHA_COZINHA`.

> No plano grátis, a API adormece ao fim de 15 min sem uso e o primeiro pedido seguinte demora cerca de 1 minuto. A base de dados grátis expira ao fim de cerca de 30 dias. Para guardar as fotos dos pratos entre deploys, define `CLOUDINARY_URL`.

</details>

---

## 🎬 Demonstração em 5 minutos

1. 📱 Abre o QR code de uma mesa no telemóvel, mostra o botão **EN** e os filtros de alergias, e faz um pedido.
2. 🔔 Com a **cozinha** aberta noutro ecrã e o som ativado, o pedido aparece com aviso sonoro.
3. 👨‍🍳 Avança o pedido. O telemóvel mostra "Em preparação…" e depois "Pronto".
4. 🧾 No telemóvel, carrega em **"Pedir a conta"** e divide-a por pessoas. A equipa recebe o aviso e fecha a conta em **Contas**.
5. 🙋 Carrega em **"Chamar empregado"**, e a cozinha recebe o alerta.
6. 📊 No **admin**, esgota um prato: o menu no telemóvel atualiza-se logo. Termina no painel de **Vendas**.

---

<p align="center">
  <img src="client/public/logo.svg" alt="" width="48"><br>
  <b>À Mesa</b> · © 2026 Carlos Monjane · Todos os direitos reservados<br>
  <sub>É proibido copiar, modificar, distribuir ou usar este projeto sem autorização escrita do autor. Ver <a href="LICENSE">LICENSE</a>.<br>
  As bibliotecas de código aberto usadas mantêm as suas próprias licenças.</sub>
</p>
