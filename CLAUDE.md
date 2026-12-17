# Mercadinho — API (back-end)

API do sistema de um mercadinho de bairro: cadastro de produtos com consulta em bases abertas, estoque por lote com validade, caixa (PDV), fiado, painel de validade e relatórios. O front-end (Angular) é outro repositório e não é feito aqui.

Os cards de tarefa (B01 a B45) estão na planilha "Mercadinho — Cards de tarefas". Trabalhe **um card por vez**, só no que o card pede.

## Stack

- Node.js + **NestJS** (TypeScript, modo strict)
- **Prisma** como ORM, banco **MySQL 8** (docker-compose em desenvolvimento)
- Autenticação **JWT** com Passport (`@nestjs/passport`, `passport-jwt`), senhas com **bcrypt**
- Validação com `class-validator` e `class-transformer`
- Configuração com `@nestjs/config` (`.env`, com `.env.example` versionado)
- Testes com **Jest** (unitários) e **Supertest** (e2e)
- Documentação com `@nestjs/swagger` em `/docs`

## Comandos

```bash
docker compose up -d          # sobe o MySQL
npm run start:dev             # API em modo watch
npx prisma migrate dev        # cria e aplica migração
npx prisma db seed            # categorias iniciais e admin
npm run test                  # testes unitários
npm run test:e2e              # testes e2e (banco de teste)
npm run lint
```

## Estrutura de pastas

```
src/
  main.ts
  app.module.ts
  common/
    decorators/      @Public, @Roles, @CurrentUser
    guards/          JwtAuthGuard (global), RolesGuard
    filters/         filtro global de exceções
    utils/
  prisma/            PrismaModule (global) e PrismaService
  modules/
    users/
    auth/
    categories/
    products/        inclui providers das bases abertas
    batches/         lotes, estoque e movimentações
    customers/
    sales/
    store-credit/    fiado
    expiration/      varredura e painel de validade
    pending-products/
    reports/
```

Cada módulo segue o mesmo formato:

```
modules/<nome>/
  dto/                    um arquivo por DTO (create-*, update-*, *-response)
  <nome>.controller.ts    só recebe, valida e devolve; nenhuma regra de negócio
  <nome>.service.ts       regras de negócio
  <nome>.repository.ts    único lugar que usa o PrismaService
  <nome>.module.ts
  <nome>.service.spec.ts
```

Regras entre módulos:

- Um módulo usa outro **pelo service exportado**, nunca pelo repository nem pelo Prisma direto.
- O módulo `auth` depende de `users`; `users` não conhece `auth`.
- Respostas sempre por DTO de resposta. O `password_hash` nunca sai da API.

## Convenções de código

- Código, nomes de arquivos, classes, variáveis, rotas e enums em **inglês**.
- Mensagens de erro para o usuário em **português** (ex.: "Usuário ou senha inválidos").
- Classes em PascalCase, métodos e variáveis em camelCase, arquivos em kebab-case.
- Rotas REST no plural: `/users`, `/products/:id/batches`.
- Sem `any`. Sem lógica no controller.
- Operações que mexem em mais de uma tabela (venda, baixa de estoque, retirada) rodam em `prisma.$transaction`.

## Banco de dados (Prisma)

- Tabelas e colunas em **inglês, minúsculas, snake_case**, mapeadas com `@@map` e `@map`. No código, camelCase.
- Toda chave primária é UUID: `id String @id @default(uuid()) @db.Char(36)`. Chaves estrangeiras também `@db.Char(36)`.
- Use tipos específicos do MySQL: `@db.VarChar(n)` com tamanho, `Boolean` (vira `tinyint(1)`), enums nativos.
- **Dinheiro:** `Decimal @db.Decimal(10, 2)`. **Quantidades e peso:** `Decimal @db.Decimal(10, 3)`. Nunca `Float` para dinheiro ou peso.
- Datas e horas: `DateTime`; validade do lote: `@db.Date`.
- Tabelas: `users`, `categories`, `products`, `batches`, `stock_movements`, `customers`, `sales`, `sale_items`, `pending_products`, `credit_payments`, `app_settings`.

## Regras de negócio

**Perfis**
- Dois perfis: `ADMIN` e `OPERATOR`. Toda restrição é aplicada no back-end (RolesGuard), não só no front.
- Toda rota exige JWT, exceto as marcadas com `@Public` (login e health).

**Usuários e autenticação**
- Login com usuário e senha; resposta com token JWT contendo id, nome e perfil.
- Senha errada e usuário inexistente devolvem a mesma mensagem.
- Usuário desativado não faz login. Usuários nunca são apagados, só desativados.
- Admin não pode desativar a si mesmo.
- O primeiro login do dia dispara a varredura de validade.

**Produtos**
- Obrigatórios: nome, categoria, tipo de venda (`UNIT` ou `KG`), preço de custo e preço de venda.
- Produto tem código de barras (EAN) ou código interno. Código interno: 5 dígitos, sequencial de 20001 a 29999, gerado em transação, nunca repete.
- Cadastro novo consulta, nesta ordem: banco do sistema → Open Food Facts → Open Beauty Facts → Open Products Facts → formulário em branco.
- Categoria com produtos não pode ser excluída, só desativada.

**Estoque**
- O estoque vive nos lotes (`batches`); estoque disponível = soma dos lotes ativos.
- Todo lote tem quantidade e validade obrigatórias.
- A venda baixa primeiro do lote que vence antes.
- Toda entrada, venda, perda e cancelamento gera um registro em `stock_movements` com usuário e horário.

**Caixa**
- O item da venda guarda `unit_price` e `unit_cost` do momento da venda.
- Produto não cadastrado vira item pendente com código provisório; o admin resolve depois.
- Formas de pagamento: `CASH`, `DEBIT_CARD`, `CREDIT_CARD`, `PIX`, `STORE_CREDIT`. O total é sempre recalculado no servidor.
- Fiado exige cliente. Não há limite de fiado.

**Fiado**
- Saldo = vendas fiado concluídas − pagamentos. Não existe coluna de saldo guardada.
- O operador só acessa um cliente por telefone ou CPF exato; a lista de devedores é só do admin.

**Validade**
- Faixas: vencido (antes de hoje), hoje, semana (até 7 dias), mês (até o fim do mês).
- Retirada de lote vencido exige a senha do usuário logado. 5 senhas erradas seguidas bloqueiam por 15 minutos.
- Fuso horário do mercadinho: `America/Fortaleza`.

## Erros

Formato único de erro, aplicado pelo filtro global:

```json
{ "statusCode": 400, "message": "Dados inválidos", "errors": [{ "field": "name", "message": "Nome é obrigatório" }] }
```

- Validação → 400. Sem token → 401. Sem permissão → 403. Não encontrado → 404. Duplicado ou estado inválido → 409.
- Erros do Prisma traduzidos: registro único (P2002) → 409, chave estrangeira (P2003) → 400.
- Erro inesperado → 500 sem stack trace na resposta.

## Como trabalhar

1. Leia o card inteiro: descrição, critérios de aceite e cenários de teste.
2. Faça só o que o card pede. Se faltar uma decisão de negócio, pergunte em vez de inventar.
3. Escreva os testes dos cenários do card (unitário no service; e2e quando o card envolve rota).
4. Rode `npm run lint` e os testes antes de dizer que terminou.
5. Mostre o que mudou e como testar manualmente (exemplo de requisição).
6. Um commit por card, com mensagem no formato `feat(users): B09 gestão de usuários`.

## Não faça

- Não instale bibliotecas fora da stack sem perguntar.
- Não altere migrações já aplicadas: crie uma nova.
- Não coloque segredos no código nem no `.env.example` (só nomes das variáveis e valores de exemplo).
- Não crie código de front-end.