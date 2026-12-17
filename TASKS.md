# Tarefas do back-end

Cards de B01 a B45, na ordem de execução. Faça um card por vez, respeitando "Depende de".
Ao concluir um card, marque o `[x]` no índice abaixo no mesmo commit.

Prioridade: **Alta** = mínimo para o mercadinho vender · **Média** = logo depois · **Baixa** = extra.

## Decisões em aberto

Não invente estas regras: pergunte antes de implementar.

- **Produto sem estoque no caixa** (B24): bloquear a venda, ou permitir e deixar o estoque negativo até o admin lançar a entrada?
- **Cancelar venda já finalizada** (B29): é permitido? Só para admin?

## Índice

| | Card | Funcionalidade | Prioridade | Depende de |
|---|---|---|---|---|
| [x] | B01 Inicializar o projeto NestJS | Fundação | Alta | — |
| [x] | B02 MySQL com Docker e Prisma | Fundação | Alta | B01 |
| [x] | B03 Schema: usuários, categorias, produtos e lotes | Fundação | Alta | B02 |
| [x] | B04 Schema: vendas, clientes, fiado, pendências e movimentações | Fundação | Alta | B03 |
| [ ] | B05 Seed inicial | Fundação | Alta | B04 |
| [ ] | B06 Validação e padrão de erros | Fundação | Alta | B01 |
| [ ] | B07 Login com JWT | Autenticação | Alta | B05, B06 |
| [ ] | B08 Guards de autenticação e perfil | Autenticação | Alta | B07 |
| [ ] | B09 Gestão de usuários | Usuários | Alta | B08 |
| [ ] | B10 Gestão de categorias | Categorias | Alta | B08 |
| [ ] | B11 Provider Open Food Facts | Produtos | Alta | B01 |
| [ ] | B12 Providers Open Beauty Facts e Open Products Facts | Produtos | Alta | B11 |
| [ ] | B13 Consulta em cascata nas bases abertas | Produtos | Alta | B12 |
| [ ] | B14 Iniciar cadastro pelo código de barras | Produtos | Alta | B10, B13 |
| [ ] | B15 Criar e editar produto | Produtos | Alta | B14 |
| [ ] | B16 Gerar código interno de 5 dígitos | Produtos | Alta | B15 |
| [ ] | B17 Registrar entrada de lote | Estoque | Alta | B15 |
| [ ] | B18 Estoque disponível e baixa pela validade | Estoque | Alta | B17 |
| [ ] | B19 Listar e buscar produtos | Produtos | Alta | B15, B18 |
| [ ] | B20 Histórico de movimentações | Estoque | Média | B18 |
| [ ] | B21 Cadastro de clientes | Clientes | Alta | B08 |
| [ ] | B22 Sugestão e busca exata de clientes | Clientes | Alta | B21 |
| [ ] | B23 Abrir venda | Caixa | Alta | B04, B08 |
| [ ] | B24 Adicionar item à venda | Caixa | Alta | B18, B19, B23 |
| [ ] | B25 Remover item da venda aberta | Caixa | Alta | B24 |
| [ ] | B26 Item pendente (produto sem cadastro) | Caixa | Alta | B24 |
| [ ] | B27 Finalizar venda | Caixa | Alta | B24 |
| [ ] | B28 Venda no fiado | Caixa | Alta | B21, B27 |
| [ ] | B29 Cancelar venda | Caixa | Alta | B24, B26 |
| [ ] | B30 Saldo do cliente | Fiado | Alta | B28 |
| [ ] | B31 Registrar pagamento de fiado | Fiado | Alta | B30 |
| [ ] | B32 Lista de devedores | Fiado | Média | B30 |
| [ ] | B33 Histórico do cliente | Fiado | Média | B30 |
| [ ] | B34 Varredura no primeiro login do dia | Validade | Alta | B07, B18 |
| [ ] | B35 Painel de validade | Validade | Alta | B34 |
| [ ] | B36 Retirada de lote vencido com senha | Validade | Alta | B35 |
| [ ] | B37 Listar pendências | Pendências | Média | B26 |
| [ ] | B38 Resolver pendência | Pendências | Média | B15, B18, B37 |
| [ ] | B39 Faturamento, lucro e quantidade de vendas | Relatórios | Média | B27, B38 |
| [ ] | B40 Mais vendidos e vendas por categoria | Relatórios | Média | B39 |
| [ ] | B41 Formas de pagamento e vendas por horário | Relatórios | Média | B39 |
| [ ] | B42 Fiado em aberto e perdas | Relatórios | Média | B32, B36 |
| [ ] | B43 Documentação Swagger | Entrega | Média | B08 |
| [ ] | B44 Testes e2e dos fluxos críticos | Entrega | Média | B31, B36 |
| [ ] | B45 Deploy e backup | Entrega | Baixa | B44 |

---

## Fundação

### B01 · Inicializar o projeto NestJS
**Prioridade:** Alta · **Depende de:** —

Criar o repositório do back-end com NestJS e TypeScript, com um módulo por domínio (auth, users, categories, products, batches, customers, sales, store-credit, expiration, pending-products, reports) e configuração por variáveis de ambiente com @nestjs/config.

**Critérios de aceite**
- Projeto sobe com `npm run start:dev`
- Um módulo vazio por domínio
- Variáveis lidas do .env, com .env.example versionado
- ESLint e Prettier configurados

**Cenários de teste**
- Subir sem uma variável obrigatória → erro dizendo qual falta
- `GET /health` → 200

### B02 · MySQL com Docker e Prisma
**Prioridade:** Alta · **Depende de:** B01

docker-compose com MySQL 8 para desenvolvimento e Prisma instalado, com um PrismaService injetável que conecta e desconecta junto com o ciclo de vida do Nest.
O diagrama das entidades está em /docs/diagrams/database-diagram.png.

**Critérios de aceite**
- `docker compose up` sobe o MySQL com volume persistente
- PrismaService disponível em todos os módulos
- DATABASE_URL vem do .env

**Cenários de teste**
- Banco desligado → aplicação registra o erro de conexão e não sobe
- Reiniciar o container → os dados continuam lá

### B03 · Schema: usuários, categorias, produtos e lotes
**Prioridade:** Alta · **Depende de:** B02

Models User, Category, Product e Batch conforme o diagrama de entidades: ids UUID char(36), enums Role, SaleUnit, ProductSource e BatchStatus, decimal(10,2) para reais e decimal(10,3) para quantidades, nomes em snake_case com @map e @@map.

**Critérios de aceite**
- barcode e internal_code únicos e opcionais
- category_id obrigatório (chave estrangeira não nula)
- cost_price e sale_price obrigatórios
- Migração gerada e aplicada

**Cenários de teste**
- Produto sem categoria → banco recusa
- Dois produtos com o mesmo barcode → banco recusa
- Lote com quantidade 1,250 → gravado sem perder casas

### B04 · Schema: vendas, clientes, fiado, pendências e movimentações
**Prioridade:** Alta · **Depende de:** B03

Models Sale, SaleItem, PendingProduct, StockMovement, Customer e CreditPayment, com os enums PaymentMethod, SaleStatus, PendingStatus e MovementType. Incluir uma tabela de configurações (app_settings) para guardar a data da última varredura de validade.

**Critérios de aceite**
- sale_items guarda unit_price e unit_cost
- product_id do item aceita nulo (item pendente)
- Telefone do cliente único; CPF único e opcional
- Itens apagados junto com a venda (composição)
- Migração aplicada

**Cenários de teste**
- Item com product_id nulo → aceito
- Dois clientes com o mesmo telefone → banco recusa
- Apagar uma venda de teste → os itens somem junto

### B05 · Seed inicial
**Prioridade:** Alta · **Depende de:** B04

Script `prisma db seed` que cria as categorias iniciais (Alimentos industrializados, Padaria e produção própria, Bebidas, Higiene pessoal, Limpeza) e um usuário administrador, com a senha vinda do .env.

**Critérios de aceite**
- Rodar o seed duas vezes não duplica nada (upsert)
- Senha do admin gravada com bcrypt

**Cenários de teste**
- Seed em banco vazio → 5 categorias e 1 admin
- Seed de novo → continuam 5 categorias e 1 admin

### B06 · Validação e padrão de erros
**Prioridade:** Alta · **Depende de:** B01

ValidationPipe global com class-validator (whitelist e transform) e um filtro global de exceções que devolve sempre o mesmo formato `{ statusCode, message, errors }`, traduzindo os erros do Prisma (registro duplicado, chave estrangeira) para 409 e 400.

**Critérios de aceite**
- Campo fora do DTO é ignorado
- Registro duplicado → 409 com mensagem legível
- Erro inesperado → 500 sem expor stack trace

**Cenários de teste**
- POST sem um campo obrigatório → 400 listando o campo
- Código de barras repetido → 409 "Código de barras já cadastrado"

## Autenticação e usuários

### B07 · Login com JWT
**Prioridade:** Alta · **Depende de:** B05, B06

`POST /auth/login` recebe usuário e senha, confere com bcrypt e devolve um token JWT com id, nome e perfil. Usuário desativado não entra. O tempo de expiração vem do .env. O login dispara a varredura de validade do dia (B34; até lá, deixe um ponto de extensão).

**Critérios de aceite**
- Senha errada e usuário inexistente têm a mesma mensagem
- Token expira no tempo configurado
- Resposta nunca traz o hash da senha

**Cenários de teste**
- Credenciais certas → 200 com token e perfil
- Senha errada → 401 "Usuário ou senha inválidos"
- Usuário desativado → 401
- Token expirado numa rota protegida → 401

### B08 · Guards de autenticação e perfil
**Prioridade:** Alta · **Depende de:** B07

JwtAuthGuard global, com o decorator @Public liberando só o login, e RolesGuard com @Roles('ADMIN'). Decorator @CurrentUser para obter o usuário logado nos controllers.

**Critérios de aceite**
- Toda rota exige token, menos as marcadas @Public
- Rotas de admin devolvem 403 ao operador

**Cenários de teste**
- Rota protegida sem token → 401
- Operador numa rota de admin (ex.: `GET /users`) → 403
- Admin na mesma rota → 200

### B09 · Gestão de usuários
**Prioridade:** Alta · **Depende de:** B08

Endpoints de admin para listar, criar, editar e desativar usuários, com nome, usuário, senha e perfil. Desativar não apaga, para manter o histórico de vendas e retiradas no nome de cada um.

**Critérios de aceite**
- Usuário (login) único
- Senha com no mínimo 6 caracteres, gravada com bcrypt
- password_hash nunca sai na resposta
- Admin não pode desativar a si mesmo

**Cenários de teste**
- Criar operador → 201 sem o hash
- Usuário repetido → 409
- Admin tentando se desativar → 400
- Operador chamando → 403

## Categorias

### B10 · Gestão de categorias
**Prioridade:** Alta · **Depende de:** B08

Listar categorias (todos os perfis); criar, renomear e desativar (admin). Excluir só quando a categoria não tiver produtos.

**Critérios de aceite**
- Nome único, sem diferenciar maiúsculas
- Categoria desativada sai da lista do cadastro, mas continua nos produtos que já a usam
- Exclusão com produtos é bloqueada

**Cenários de teste**
- Criar "Bebidas" já existente → 409
- Excluir categoria com produtos → 409 "Categoria possui produtos"
- Excluir categoria vazia → 204
- Operador criando → 403

## Produtos

### B11 · Provider Open Food Facts
**Prioridade:** Alta · **Depende de:** B01

Criar a interface ExternalProductProvider e o OpenFoodFactsProvider, que consulta a API pelo código de barras e converte a resposta em ExternalProductData: nome, marca, URL da foto e categoria sugerida, com um mapa das categorias do Open Food Facts para as do sistema.

**Critérios de aceite**
- Timeout configurável (sugestão: 3 s)
- Produto inexistente devolve null, sem erro
- Envia um User-Agent identificando o sistema, como a API pede

**Cenários de teste**
- Código de um produto conhecido → dados preenchidos
- Código inexistente → null
- API fora do ar ou lenta → null e log de aviso

### B12 · Providers Open Beauty Facts e Open Products Facts
**Prioridade:** Alta · **Depende de:** B11

Os outros dois providers, reaproveitando o cliente HTTP do B11, já que as três APIs têm o mesmo formato. Mapear as categorias de higiene e limpeza.

**Critérios de aceite**
- Mesmo contrato e mesmo tratamento de erro do B11

**Cenários de teste**
- Shampoo conhecido → encontrado no Open Beauty Facts
- Produto de limpeza conhecido → encontrado no Open Products Facts
- Código inexistente → null nos dois

### B13 · Consulta em cascata nas bases abertas
**Prioridade:** Alta · **Depende de:** B12

ExternalLookupService recebe a lista de providers e consulta um de cada vez, na ordem Food → Beauty → Products, parando no primeiro que encontrar e informando a origem (OFF, OBF ou OPF).

**Critérios de aceite**
- Ordem definida pela injeção de dependência
- Falha de um provider não impede os seguintes

**Cenários de teste**
- Encontrado no primeiro → os outros não são chamados
- Só o terceiro encontra → origem OPF
- Nenhum encontra → null
- Primeiro dá timeout e o segundo encontra → origem OBF

### B14 · Iniciar cadastro pelo código de barras
**Prioridade:** Alta · **Depende de:** B10, B13

`GET /products/lookup/:barcode` (admin). Se o código já existe no banco, devolve o produto para edição. Se não, consulta as bases abertas e devolve um rascunho preenchido. Sem resultado, devolve um rascunho vazio só com o código.

**Critérios de aceite**
- Resposta indica a situação: EXISTING, FOUND_EXTERNAL ou NOT_FOUND
- Não grava nada no banco

**Cenários de teste**
- Código já cadastrado → EXISTING com o produto
- Código achado no Open Food Facts → FOUND_EXTERNAL com nome, marca, foto e categoria sugerida
- Código desconhecido → NOT_FOUND
- Operador chamando → 403

### B15 · Criar e editar produto
**Prioridade:** Alta · **Depende de:** B14

`POST` e `PATCH /products` (admin) com nome, marca, categoria, tipo de venda, preço de custo, preço de venda, foto e origem. O produto precisa ter código de barras ou código interno.

**Critérios de aceite**
- Nome, categoria, tipo de venda, custo e venda obrigatórios
- Categoria precisa existir e estar ativa
- Preços maiores que zero
- Mudar o preço não altera vendas antigas

**Cenários de teste**
- Produto completo → 201
- Sem categoria → 400
- Categoria desativada → 400
- Sem código de barras e sem código interno → 400
- Preço de venda 0 → 400

### B16 · Gerar código interno de 5 dígitos
**Prioridade:** Alta · **Depende de:** B15

Gera o próximo código entre 20001 e 29999 para produtos sem código de barras, dentro de uma transação, para nunca repetir mesmo com dois cadastros ao mesmo tempo.

**Critérios de aceite**
- Sequencial, começando em 20001
- Nunca repete
- Faixa esgotada → erro claro

**Cenários de teste**
- Primeiro código → 20001
- Duas gerações simultâneas → códigos diferentes
- 29999 já usado → 409 "Faixa de códigos internos esgotada"

### B19 · Listar e buscar produtos
**Prioridade:** Alta · **Depende de:** B15, B18

`GET /products` com busca por nome, código de barras ou código interno, filtro por categoria e paginação, trazendo o estoque disponível de cada produto. `GET /products/by-code/:code` é a busca rápida do caixa (todos os perfis).

**Critérios de aceite**
- Busca sem diferenciar maiúsculas e acentos
- by-code aceita código de barras e código interno
- Produtos desativados ficam fora da busca do caixa

**Cenários de teste**
- Buscar "cafe" → encontra "Café torrado"
- by-code 20014 → Banana prata
- by-code inexistente → 404

## Estoque

### B17 · Registrar entrada de lote
**Prioridade:** Alta · **Depende de:** B15

`POST /products/:id/batches` (admin) com quantidade e data de validade. Cria o lote ACTIVE e um stock_movement ENTRY. `GET` lista os lotes do produto.

**Critérios de aceite**
- Quantidade e validade obrigatórias
- Produto por unidade só aceita quantidade inteira
- Produto por quilo aceita até 3 casas
- Validade no passado é recusada

**Cenários de teste**
- 24 un com validade 14/06/2027 → lote criado e movimentação ENTRY
- 2,5 em produto por unidade → 400
- Sem validade → 400
- Validade de ontem → 400

### B18 · Estoque disponível e baixa pela validade
**Prioridade:** Alta · **Depende de:** B17

Serviço interno do BatchesService. `availableStock` soma os lotes ACTIVE. `deductByExpiration` baixa a quantidade começando pelo lote que vence primeiro, passando para o próximo se precisar, com uma movimentação SALE por lote. `reverse` devolve aos mesmos lotes.

**Critérios de aceite**
- Roda dentro da transação da venda
- Lote zerado passa a DEPLETED
- Estorno reativa o lote

**Cenários de teste**
- Lotes de 5 (vence dia 10) e 10 (dia 20), vender 7 → 5 do primeiro e 2 do segundo
- Estornar essa venda → lotes voltam a 5 e 10, e o primeiro volta a ACTIVE
- Vender 0,350 kg → baixa exata com 3 casas

### B20 · Histórico de movimentações
**Prioridade:** Média · **Depende de:** B18

`GET /products/:id/movements` (admin) lista entradas, vendas, perdas e cancelamentos com quantidade, lote, usuário e data, para investigar diferenças de estoque.

**Critérios de aceite**
- Do mais recente para o mais antigo
- Paginado e com filtro por tipo

**Cenários de teste**
- Produto com uma entrada e duas vendas → 3 linhas na ordem certa
- Filtro EXPIRATION_LOSS → só retiradas
- Operador chamando → 403

## Clientes

### B21 · Cadastro de clientes
**Prioridade:** Alta · **Depende de:** B08

`POST /customers` (todos os perfis) para o cadastro rápido no caixa, com nome e telefone. `PATCH /customers/:id` (admin) para completar CPF e endereço.

**Critérios de aceite**
- Nome e telefone obrigatórios
- Telefone guardado só com dígitos, e único
- CPF opcional, único e validado pelos dígitos verificadores

**Cenários de teste**
- Nome e telefone → 201
- Telefone já cadastrado → 409 com o cliente existente
- CPF inválido → 400
- Operador editando o CPF → 403

### B22 · Sugestão e busca exata de clientes
**Prioridade:** Alta · **Depende de:** B21

`GET /customers/suggest?term=` devolve até 5 clientes por nome ou telefone, para evitar duplicados no cadastro rápido. `GET /customers/lookup?value=` faz a busca exata por telefone ou CPF usada na tela de fiado do operador.

**Critérios de aceite**
- suggest a partir de 3 caracteres
- lookup devolve um cliente só, nunca uma lista
- lookup não traz o saldo (rota própria, B30)

**Cenários de teste**
- suggest "mar" → Maria das Graças e outras
- lookup com o telefone exato → o cliente
- lookup com parte do telefone → 404
- suggest com 2 letras → 400

## Caixa

### B23 · Abrir venda
**Prioridade:** Alta · **Depende de:** B04, B08

`POST /sales` cria uma venda OPEN para o operador logado. Se ele já tiver uma venda aberta, devolve essa em vez de criar outra, para não perder a venda ao recarregar a tela.

**Critérios de aceite**
- Uma venda aberta por operador
- Venda guarda operador e horário

**Cenários de teste**
- Abrir venda → 201 OPEN
- Abrir de novo → a mesma venda
- Outro operador → venda diferente

### B24 · Adicionar item à venda
**Prioridade:** Alta · **Depende de:** B18, B19, B23

`POST /sales/:id/items` com o código e a quantidade ou o peso. Busca o produto, confere o tipo de venda, copia sale_price e cost_price para o item, calcula o subtotal e baixa o estoque pelo B18, tudo numa transação.

**Critérios de aceite**
- Produto por quilo exige peso com até 3 casas
- Produto por unidade exige quantidade inteira
- Só em venda OPEN do próprio operador
- Subtotal arredondado em 2 casas
- Produto sem estoque: **decisão em aberto** (ver topo do arquivo)

**Cenários de teste**
- Leite, 2 un a R$ 5,49 → subtotal R$ 10,98
- Banana, 0,350 kg a R$ 6,99/kg → R$ 2,45
- 1,5 un de leite → 400
- Item numa venda finalizada → 409
- Código inexistente → 404 (o front oferece o item pendente)

### B25 · Remover item da venda aberta
**Prioridade:** Alta · **Depende de:** B24

`DELETE /sales/:id/items/:itemId` para corrigir um item passado errado antes de finalizar. A quantidade volta aos mesmos lotes.

**Critérios de aceite**
- Só em venda OPEN
- Estoque volta aos lotes de onde saiu

**Cenários de teste**
- Remover o item de 2 leites → estoque do leite volta
- Remover numa venda finalizada → 409

### B26 · Item pendente (produto sem cadastro)
**Prioridade:** Alta · **Depende de:** B24

`POST /sales/:id/pending-items` com o código lido e o valor cobrado. Gera um código provisório (sugestão: P + 4 dígitos), cria o item sem produto e o pending_product com operador e horário. Não mexe no estoque.

**Critérios de aceite**
- Código provisório único
- Valor maior que zero
- Resposta traz o código para o operador anotar no caderno

**Cenários de teste**
- Código 7898357410015 e R$ 5,63 → item pendente com código P0012
- Valor 0 → 400
- Dois pendentes seguidos → códigos diferentes

### B27 · Finalizar venda
**Prioridade:** Alta · **Depende de:** B24

`POST /sales/:id/complete` com a forma de pagamento e, no dinheiro, o valor recebido. Recalcula o total no servidor, calcula o troco e muda a venda para COMPLETED.

**Critérios de aceite**
- Venda precisa ter pelo menos um item
- Dinheiro exige valor recebido maior ou igual ao total
- Total = soma dos subtotais, nunca vindo do front

**Cenários de teste**
- Total R$ 47,85, dinheiro R$ 50,00 → troco R$ 2,15
- Dinheiro R$ 40,00 → 400
- Pix → COMPLETED sem troco
- Venda sem itens → 400

### B28 · Venda no fiado
**Prioridade:** Alta · **Depende de:** B21, B27

Na finalização com STORE_CREDIT, exige customer_id e liga a venda ao cliente. O valor passa a fazer parte do saldo devedor. Não há limite de fiado.

**Critérios de aceite**
- Fiado sem cliente é recusado
- Cliente precisa existir

**Cenários de teste**
- Fiado com cliente → COMPLETED e saldo do cliente aumenta
- Fiado sem cliente → 400
- Cliente inexistente → 404

### B29 · Cancelar venda
**Prioridade:** Alta · **Depende de:** B24, B26

`POST /sales/:id/cancel`, usado quando o cliente não paga. Muda para CANCELLED, devolve o estoque com movimentações CANCELLATION e cancela as pendências da venda.

**Critérios de aceite**
- Operador cancela só venda OPEN (cancelar venda finalizada: **decisão em aberto**)
- Estoque volta aos mesmos lotes

**Cenários de teste**
- Cancelar venda com 3 itens → estoque restaurado
- Cancelar venda já cancelada → 409
- Venda com item pendente → a pendência sai da lista

## Fiado

### B30 · Saldo do cliente
**Prioridade:** Alta · **Depende de:** B28

`GET /customers/:id/balance` calcula a soma das vendas fiado concluídas menos a soma dos pagamentos. Não existe coluna de saldo guardada.

**Critérios de aceite**
- Vendas canceladas não contam
- Disponível para operador e admin

**Cenários de teste**
- Duas compras de R$ 100 e um pagamento de R$ 50 → R$ 150,00
- Compra fiado cancelada → não entra
- Cliente sem fiado → R$ 0,00

### B31 · Registrar pagamento de fiado
**Prioridade:** Alta · **Depende de:** B30

`POST /customers/:id/credit-payments` com o valor e a forma (dinheiro, débito, crédito ou Pix), guardando quem recebeu.

**Critérios de aceite**
- Valor maior que zero e no máximo igual ao saldo
- Forma de pagamento não pode ser fiado

**Cenários de teste**
- Saldo R$ 186,40, pagar R$ 50 → saldo R$ 136,40
- Pagar R$ 200 → 400
- Forma STORE_CREDIT → 400
- Operador registrando → 201 no nome dele

### B32 · Lista de devedores
**Prioridade:** Média · **Depende de:** B30

`GET /store-credit/debtors` (admin) devolve os clientes com saldo maior que zero, do maior para o menor, com busca por nome ou telefone e paginação.

**Critérios de aceite**
- Só admin
- Cliente quitado não aparece

**Cenários de teste**
- 3 devedores → ordenados por saldo
- Operador → 403
- Cliente que quitou → fora da lista

### B33 · Histórico do cliente
**Prioridade:** Média · **Depende de:** B30

`GET /customers/:id/credit-history` (admin) devolve as compras fiado (data, itens, total) e os pagamentos (data, valor, forma, quem recebeu), em ordem cronológica.

**Critérios de aceite**
- Itens de cada compra incluídos
- Só admin

**Cenários de teste**
- Cliente com 2 compras e 1 pagamento → 3 entradas na ordem
- Operador → 403

## Validade

### B34 · Varredura no primeiro login do dia
**Prioridade:** Alta · **Depende de:** B07, B18

No login, se a data guardada em app_settings for anterior a hoje (fuso America/Fortaleza), classifica todos os lotes ACTIVE e grava a data de hoje. Faixas: vencido (antes de hoje), hoje, semana (até 7 dias) e mês (até o fim do mês).

**Critérios de aceite**
- Usa o fuso do mercadinho
- Só uma varredura por dia, mesmo com dois logins ao mesmo tempo
- Não deixa o login lento

**Cenários de teste**
- Primeiro login do dia → varredura roda e a data é gravada
- Segundo login → não roda de novo
- Dois logins simultâneos → roda uma vez só
- Lote que vence amanhã → faixa semana

### B35 · Painel de validade
**Prioridade:** Alta · **Depende de:** B34

`GET /expiration/dashboard` (admin e operador) devolve os contadores por faixa e a lista de lotes com produto, quantidade, entrada, validade e faixa, com filtro por faixa.

**Critérios de aceite**
- Lotes com validade além do mês não aparecem
- Ordenado pela validade, do mais urgente

**Cenários de teste**
- Filtro EXPIRED → só vencidos
- Contadores batem com a lista
- Operador chamando → 200

### B36 · Retirada de lote vencido com senha
**Prioridade:** Alta · **Depende de:** B35

`POST /batches/:id/remove` com a senha do usuário logado. Confere a senha, marca o lote REMOVED e grava stock_movement EXPIRATION_LOSS com a quantidade que sobrava, no nome de quem confirmou.

**Critérios de aceite**
- Só lotes vencidos
- 5 senhas erradas seguidas bloqueiam por 15 minutos (failed_attempts e locked_until)
- Senha certa zera o contador

**Cenários de teste**
- Senha certa → lote sai do estoque e a perda é registrada
- Senha errada → 401 e contador +1
- 5ª senha errada → 423 com o horário do desbloqueio
- Lote ainda válido → 400
- Retirar o mesmo lote de novo → 409

## Pendências

### B37 · Listar pendências
**Prioridade:** Média · **Depende de:** B26

`GET /pending-products` (admin) com código provisório, código lido, valor cobrado, operador e horário, com filtro por status e por dia.

**Critérios de aceite**
- Só admin
- Pendências de vendas canceladas não aparecem

**Cenários de teste**
- 3 pendências no dia → 3 linhas
- Operador → 403

### B38 · Resolver pendência
**Prioridade:** Média · **Depende de:** B15, B18, B37

`POST /pending-products/:id/resolve` com o produto já cadastrado. Liga o item da venda ao produto, preenche unit_cost com o custo atual, baixa o estoque pela validade e marca a pendência como RESOLVED, com quem e quando.

**Critérios de aceite**
- O valor cobrado no caixa (unit_price) não muda
- A venda passa a contar no lucro

**Cenários de teste**
- Resolver com produto existente → item ligado e pendência RESOLVED
- Resolver de novo → 409
- Produto inexistente → 404
- Estoque do produto baixa a quantidade vendida

## Relatórios

### B39 · Faturamento, lucro e quantidade de vendas
**Prioridade:** Média · **Depende de:** B27, B38

`GET /reports/summary?period=week|month|year` (admin) com faturamento (vendas concluídas), lucro (soma de (unit_price − unit_cost) × quantidade) e quantidade de vendas, mais a série por dia ou mês para os gráficos.

**Critérios de aceite**
- Períodos no fuso do mercadinho
- Vendas canceladas ficam fora
- Itens pendentes sem custo ficam fora do lucro e são sinalizados

**Cenários de teste**
- Vendas de R$ 10 e R$ 20 no mês → faturamento R$ 30,00
- Venda cancelada → não conta
- Venda de 31/12 às 23h → entra em dezembro

### B40 · Mais vendidos e vendas por categoria
**Prioridade:** Média · **Depende de:** B39

`GET /reports/top-products` e `/reports/by-category` por período, por quantidade e por valor.

**Critérios de aceite**
- Produtos por quilo somam kg, separados das unidades
- Mesmo filtro de período do B39

**Cenários de teste**
- Ranking certo com dados de exemplo
- Categoria sem vendas → 0

### B41 · Formas de pagamento e vendas por horário
**Prioridade:** Média · **Depende de:** B39

`GET /reports/by-payment-method` (valor e percentual) e `/reports/by-hour` (vendas por hora do dia e dia da semana, para o mapa de calor).

**Critérios de aceite**
- Horário no fuso do mercadinho
- Percentuais somam 100%

**Cenários de teste**
- Venda às 18h40 → hora 18
- Venda num sábado → coluna de sábado

### B42 · Fiado em aberto e perdas
**Prioridade:** Média · **Depende de:** B32, B36

`GET /reports/store-credit-open` (total devido hoje) e `/reports/losses` por período (valor ao preço de custo das retiradas por vencimento, por produto). Avaliar guardar o custo na própria movimentação, para a perda não mudar quando o custo mudar.

**Critérios de aceite**
- Total de fiado igual à soma da lista de devedores
- Perdas agrupadas por produto

**Cenários de teste**
- Retirada de 6 iogurtes a R$ 1,80 de custo → perda R$ 10,80
- Período sem retiradas → R$ 0,00

## Entrega

### B43 · Documentação Swagger
**Prioridade:** Média · **Depende de:** B08

`@nestjs/swagger` em `/docs` com todos os DTOs, exemplos e o botão de autenticar com JWT, para o front consumir a API.

**Critérios de aceite**
- Todas as rotas documentadas, com as respostas de erro

**Cenários de teste**
- `/docs` abre e o Try it out do login devolve o token

### B44 · Testes e2e dos fluxos críticos
**Prioridade:** Média · **Depende de:** B31, B36

Testes com Jest e Supertest num banco de teste cobrindo login e perfis, venda com peso, item pendente, venda fiado e pagamento, cancelamento com estorno e retirada com senha.

**Critérios de aceite**
- Rodam com `npm run test:e2e`
- Banco limpo a cada execução

**Cenários de teste**
- Fluxo completo: cadastrar produto → lançar lote → vender → conferir estoque
- Fluxo fiado: vender fiado → pagar parte → conferir saldo

### B45 · Deploy e backup
**Prioridade:** Baixa · **Depende de:** B44

Dockerfile de produção, variáveis de ambiente, migrações aplicadas no deploy e backup diário do MySQL.

**Critérios de aceite**
- Deploy sem passo manual além das variáveis
- Backup diário guardado fora do servidor

**Cenários de teste**
- Restaurar um backup num banco limpo → sistema funciona