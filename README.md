<p align="center">
  <img src="BingoCompany.Frontend/public/assets/bingo-company-logo.png" width="150" alt="Logo do Bingo Company">
</p>

<h1 align="center">Bingo Company</h1>

<p align="center">
  Plataforma corporativa de bingo em tempo real, com sorteios auditáveis e experiências para organização, participantes, operação e telão.
</p>

<p align="center">
  <a href="https://github.com/mayconwisley/BingoCompany/actions/workflows/ci.yml"><img src="https://github.com/mayconwisley/BingoCompany/actions/workflows/ci.yml/badge.svg?branch=master" alt="CI"></a>
  <a href="https://github.com/mayconwisley/BingoCompany/actions/workflows/release.yml"><img src="https://github.com/mayconwisley/BingoCompany/actions/workflows/release.yml/badge.svg" alt="Deploy de produção"></a>
  <a href="https://github.com/mayconwisley/BingoCompany/releases/latest"><img src="https://img.shields.io/github/v/release/mayconwisley/BingoCompany?display_name=tag&sort=semver" alt="Versão"></a>
  <a href="https://mcnwly.com.br/bingo/"><img src="https://img.shields.io/website?url=https%3A%2F%2Fmcnwly.com.br%2Fbingo%2F&label=deploy" alt="Aplicação em produção"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet&logoColor=white" alt=".NET 10">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=20232A" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/SignalR-tempo%20real-512BD4" alt="SignalR">
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white" alt="Docker Compose">
</p>

## Visão geral

O Bingo Company organiza eventos de bingo corporativo com cartelas digitais e impressas. A plataforma mantém o backend como fonte de verdade para cartelas, sequência de pedras, marcações, elegibilidade, vencedores e auditoria.

- Eventos com várias rodadas e etapas progressivas de prêmio.
- Inscrição pública por link ou QR Code.
- Cartelas digitais e físicas com rastreabilidade.
- Marcação automática, manual obrigatória ou manual assistida.
- Operação em tempo real via SignalR e telão público.
- Auditoria de sequência, rodadas, cartelas e vencedores.
- Fluxo de sorteio validado no núcleo da aplicação com 1.000 cartelas elegíveis e 1.000 empates simultâneos.

## Garantias do produto

O Bingo Company foi desenhado para que o resultado não dependa do navegador, da rapidez de uma pessoa ao clicar ou da ordem em que as telas recebem atualizações. Estas são as garantias que devem orientar a operação e qualquer integração:

| Garantia | Como é aplicada | Impacto prático |
| --- | --- | --- |
| Backend como fonte de verdade | Cartelas, pedras, marcações, elegibilidade, vencedores e auditoria são decididos e persistidos no backend. | Nunca use uma tela local ou uma conferência manual como resultado oficial. |
| Sequência auditável | Cada rodada gera as 75 pedras sem repetição com fonte criptograficamente segura e publica o hash antes da primeira pedra. | A auditoria permite verificar, ao término, que a sequência já estava definida. |
| Elegibilidade congelada | Ao iniciar a rodada, a lista de cartelas ativas e associadas é capturada em um snapshot. | Ativar ou associar uma cartela depois do início não a inclui na rodada corrente. |
| Marcação conforme o modo | Em `Automatic`, a pedra sorteada vale automaticamente. Nos modos manuais, somente a marca persistida pela API vale. | Uma marca feita apenas no papel ou em uma interface desatualizada não cria vencedor. |
| Sorteio serializado | O estado da rodada possui controle de concorrência e a persistência impede a repetição de número ou posição na sequência. | Dois comandos simultâneos não devem revelar duas pedras válidas; em conflito, recarregue a operação. |
| Privacidade no telão | Antes da revelação, o telão recebe somente contagens agregadas. | O nome do vencedor e o desempate só aparecem após a ação explícita do operador. |

## Antes do evento: checklist operacional

Faça esta preparação antes de abrir o local ao público. Ela reduz os problemas que não podem ser corrigidos quando a rodada já começou.

1. Confirme que o ambiente de produção responde ao health check de prontidão e que o banco está acessível.
2. Abra o evento, defina o modo de marcação e teste o link/QR Code de inscrição em um celular fora da conta administrativa.
3. Para cartelas impressas, gere um lote de teste, imprima uma unidade, confira QR Code e código, registre/associe o participante e ative a cartela.
4. Crie as rodadas e todos os prêmios. Revise nomes, ordem efetiva das regras e imagens antes de iniciar; rodadas não podem ser editadas após o início.
5. Em uma rede e dispositivo semelhantes aos do evento, abra o telão e a operação. Verifique que ambos mostram o mesmo estado e que o indicador da operação está como **Conectado**.
6. Defina quem será o organizador, quem poderá operar o sorteio e como será confirmada a retirada de cada prêmio. Mantenha um segundo dispositivo apenas para monitorar o telão/auditoria.

Durante a rodada, clique uma única vez em cada ação. Se a interface perder conexão, estiver processando ou retornar conflito, não tente “compensar” sorteando novamente: espere a reconexão e recarregue o estado oficial.

## Status de qualidade e publicação

| Item | Status | O que valida |
| --- | --- | --- |
| CI | [![CI](https://github.com/mayconwisley/BingoCompany/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/mayconwisley/BingoCompany/actions/workflows/ci.yml) | Testes, build, ESLint, tipos, formatação e auditoria de dependências. |
| Deploy | [![Deploy](https://github.com/mayconwisley/BingoCompany/actions/workflows/release.yml/badge.svg)](https://github.com/mayconwisley/BingoCompany/actions/workflows/release.yml) | Publicação versionada na VPS após aprovação do CI. |
| Produção | [![Produção](https://img.shields.io/website?url=https%3A%2F%2Fmcnwly.com.br%2Fbingo%2F&label=online)](https://mcnwly.com.br/bingo/) | Disponibilidade da aplicação pública. |

Os badges são atualizados pelo GitHub Actions e pelo monitoramento do endereço público; verde indica a última execução ou verificação bem-sucedida.

## Arquitetura

| Projeto | Responsabilidade |
| --- | --- |
| `BingoCompany.Domain` | Entidades, enums e invariantes de negócio. |
| `BingoCompany.Application` | Casos de uso puros: geração segura, avaliação de padrões e regras da rodada. |
| `BingoCompany.Infrastructure` | EF Core, PostgreSQL e mapeamento de persistência. |
| `BingoCompany.Api` | API REST, SignalR, autenticação e inicialização. |
| `BingoCompany.Frontend` | React + TypeScript + Vite para participantes, organização, operação, telão e auditoria. |
| `BingoCompany.Tests` | Testes unitários e de integração do backend. |

## Tecnologias

| Camada | Recursos |
| --- | --- |
| Backend | .NET 10, ASP.NET Core, EF Core, JWT, OpenAPI/Swagger |
| Frontend | React 19, TypeScript, Vite, React Router, Vitest, Testing Library |
| Tempo real | ASP.NET Core SignalR |
| Dados | PostgreSQL |
| Operação | Docker Compose, Nginx, systemd e GitHub Actions |

## Começar rapidamente

### Pré-requisitos

- .NET SDK 10.
- Node.js 22 ou superior e npm.
- PostgreSQL acessível.
- Docker Desktop opcional para a demonstração completa.

### Desenvolvimento local

1. Configure as credenciais locais do PostgreSQL e a chave JWT:

   ```powershell
   $env:DBBingoUser = "bingo"
   $env:DBBingoPass = "uma-senha-local"
   $env:BingoJwtKey = "uma-chave-aleatoria-com-pelo-menos-32-caracteres"
   ```

2. Inicie a API:

   ```powershell
   dotnet run --project .\BingoCompany.Api
   ```

3. Em outro terminal, inicie o frontend:

   ```powershell
   cd .\BingoCompany.Frontend
   npm ci
   npm run dev
   ```

O frontend fica disponível em `http://localhost:5173`; a API em `http://localhost:5138`; o Swagger, apenas em desenvolvimento, em `http://localhost:5138/swagger`.

Para verificar a aplicação localmente sem depender do frontend:

```powershell
Invoke-WebRequest http://localhost:5138/healthz
Invoke-WebRequest http://localhost:5138/readyz
```

`/healthz` verifica apenas se o processo está vivo. `/readyz` também verifica se o PostgreSQL aceita conexão; use este último antes de liberar tráfego para uma instância.

### Demonstração com Docker Compose

```powershell
Copy-Item .env.example .env
# Edite .env e informe segredos locais.
docker compose up --build
```

Abra `http://localhost:8080`. O Compose atende o frontend, a API em `/api`, o SignalR em `/hubs/bingo` e o Swagger em `/swagger`.

Para encerrar:

```powershell
docker compose down
```

> Para remover também os dados locais da demonstração, use `docker compose down -v`.

## Fluxo de uso

1. Cadastre a empresa e entre na administração.
2. Crie o evento e escolha o modo de marcação.
3. Abra as inscrições e compartilhe o link público ou QR Code.
4. Gere, imprima, registre ou associe e ative cartelas impressas quando necessário.
5. Configure a rodada e as etapas de prêmio.
6. Inicie o sorteio, revele os vencedores, confirme a entrega dos prêmios e acompanhe o telão em tempo real.
7. Finalize o evento e disponibilize a auditoria pública.

## Qualidade

Na raiz da solução:

```powershell
dotnet test BingoCompany.sln --no-restore -v minimal
dotnet build BingoCompany.Api/BingoCompany.Api.csproj --no-restore -v minimal
```

No frontend:

```powershell
cd .\BingoCompany.Frontend
npm test
npm run lint
npm run typecheck
npm run typeformat
npm run build
```

Antes de uma publicação, execute as validações acima em um checkout limpo e confira também a migration pendente:

```powershell
$env:Database__EnsureDatabaseExists = "false"
dotnet ef migrations has-pending-model-changes --no-build --project .\BingoCompany.Infrastructure --startup-project .\BingoCompany.Api
```

O comando deve informar que não há mudanças pendentes. Ele não substitui o backup do banco nem a revisão da migration que será aplicada no ambiente de produção.

### Capacidade de rodada

O núcleo do sorteio possui teste de regressão para 1.000 cartelas elegíveis na mesma rodada, incluindo a detecção de 1.000 vencedores simultâneos e o respectivo desempate. O desempate atribui posições únicas por embaralhamento criptograficamente seguro e não é limitado às 75 pedras.

O lote de cartelas impressas aceita até 1.000 unidades por requisição; novos lotes podem ser gerados para o mesmo evento. A capacidade efetiva em produção também depende do PostgreSQL, da infraestrutura de rede e da quantidade de conexões SignalR, que devem ser testadas no ambiente de implantação antes de um evento de grande porte.

## Documentação

- [Guia de uso](docs/GUIA-DE-USO.md)
- [Referência da API e SignalR](docs/API.md)
- [Exemplos HTTP](BingoCompany.Api/http)
- [Publicação na VPS](deploy/vps/README.md)

O [guia de uso](docs/GUIA-DE-USO.md) é a referência para organizadores, operadores e participantes. A tela **Ajuda** no sistema resume o mesmo fluxo e inclui os cuidados de conexão durante o sorteio.

## Segurança e auditoria

- A sequência é gerada no backend com fonte criptograficamente segura e publicada com hash antes da revelação.
- O frontend não decide vencedores, elegibilidade, marcações ou pedras sorteadas.
- Dados sensíveis de colaboradores não são expostos pelas rotas públicas.
- Todas as ações relevantes são registradas para auditoria.
- Uma etapa só é concluída quando o operador confirma a entrega do prêmio; se não houver retirada, a rodada segue com a mesma regra e sem a cartela já recusada.
- O aplicativo instalável (PWA) pode manter a interface estática disponível após uma visita, mas não armazena respostas de API, conexão SignalR ou ações de jogo. Para jogar, marcar ou operar é necessária conexão com o backend.

## Licença

Consulte [LICENSE.txt](LICENSE.txt).


## Sorteio de números

A administração oferece a modalidade em `/admin/sorteios`, independente das cartelas e rodadas de bingo.
Configure um intervalo inclusivo de números positivos (capacidade máxima: 10.000) e até 100 prêmios. Cada prêmio tem nome, foto opcional e posição explícita na ordem de extração. O editor permite subir e descer os prêmios; as fotos acompanham o respectivo prêmio. São aceitos JPEG, PNG e WebP de até 2 MB por foto e 8 MB no conjunto.
O QR Code abre `/sorteios/{codigo}`. A empresa define de 1 a 100 números por participante. Após autenticar, o participante recebe automaticamente o lote aleatório completo e recupera os mesmos números em `/meus-numeros` ou relendo o QR Code. Se não houver números suficientes para todo o lote, nenhum número é emitido. Se a empresa aumentar a quantidade antes do fechamento, o participante pode completar o lote.
O limite digital é por **conta**, não uma comprovação de vínculo empregatício. Distribua o link somente ao público pretendido; validação de cadastro corporativo/convites individuais não faz parte desta versão.

Fluxo do operador: abra **Área do operador** na lista de eventos ou **Abrir área do operador** na preparação. A operação fica em `/admin/sorteios/{codigo}/operador`, separada do telão público. Use **Iniciar evento → Confirmar início do evento → Sortear próximo número → Revelar vencedor**. A confirmação encerra a distribuição e inicia o sorteio em uma única transação, preservando os dois registros de auditoria. Repita extração/revelação para os demais prêmios. Eventos com distribuição já encerrada continuam oferecendo **Iniciar sorteio**.
Antes do fechamento, a empresa pode editar nome, quantidade por participante, regra de repetição, fotos e ordem dos prêmios. A revisão da configuração impede que operadores sobrescrevam uma edição concorrente. Não é permitido reduzir a quantidade abaixo do que já foi emitido para qualquer participante. Depois do fechamento não é possível reabrir inscrições ou alterar configuração, elegibilidade, prêmios e sequência.
Somente números distribuídos concorrem. Por padrão, cada participante ganha no máximo um prêmio: seus outros números são ignorados nas extrações seguintes, sem reembaralhar a sequência. A empresa pode permitir novas vitórias no mesmo evento; um mesmo número nunca se repete. Para fechar a distribuição são necessários tantos participantes distintos quanto prêmios, ou tantos números quanto prêmios quando a repetição estiver habilitada. O último vencedor revelado finaliza o sorteio automaticamente.

Para quem está sem celular, siga **gerar lote → imprimir → ler QR Code → registrar e ativar**. A geração reserva de 1 a 1.000 números por requisição, sem informar nomes. Os números reservados não são entregues pelo QR Code digital e ainda não concorrem. Cada comprovante impresso contém número, código e QR Code próprio. Na administração, leia o QR Code pela câmera ou informe seu código, escolha um participante presencial existente ou cadastre um novo e confirme o registro. Só então o número passa a concorrer. Para entregar vários números à mesma pessoa, selecione a participação já cadastrada em cada leitura; o backend aplica o limite do evento. Após fechar as inscrições, novos registros e gerações ficam bloqueados. A impressão permite filtrar o último lote e exibe até 100 comprovantes por página. O código impresso não concede acesso à administração.
Cancelamentos exigem uma justificativa pública e ficam registrados. O telão fica em `/sorteios/{codigo}/telao`, e a auditoria em `/sorteios/{codigo}/auditoria`.

### Segurança e auditoria da modalidade

- Distribuição e extrações são persistidas em transação PostgreSQL com bloqueio da linha do sorteio (`FOR UPDATE`), compartilhado por todas as mutações. Índices únicos impedem números e posições de extração duplicados. O bloqueio serializa a emissão de lotes e protege o limite por participante; uma chave idempotente permite repetir uma emissão presencial sem criar novos números.
- Uma extração exige chave idempotente (`requestId`) e posição esperada (`expectedPosition`). Repetir a mesma chave recupera a extração existente; operadores com estado desatualizado recebem conflito.
- O fechamento embaralha os números elegíveis com `RandomNumberGenerator` e Fisher–Yates. O snapshot público da versão 2 contém versão, ID do sorteio, intervalo, prêmios em ordem, hashes das fotos, quantidade por participante, regra de repetição, números elegíveis e sua associação a identificadores anônimos de participação, sem contas ou nomes. Esses identificadores permitem verificar a exclusão dos demais números de um ganhador. Comprovantes históricos da versão 1 continuam verificáveis.
- O compromisso é `SHA-256(UTF8(JSON))`, com hexadecimal maiúsculo, sobre o texto exato de `snapshotPayload`. `verificationPayload` contém versão, hash do snapshot, sequência completa e segredo aleatório de 256 bits. Seu hash é publicado em `sequenceHash` antes de iniciar o sorteio.
- A sequência e o segredo são públicos apenas após finalização/cancelamento. A verificação usa os textos JSON exatos recebidos, sem reserializar. A página confere hashes, conjunto elegível, fotos e correspondência das extrações com a sequência, aplicando a regra de repetição comprometida no fechamento. Guarde o hash publicado antes do sorteio para comparação independente.
- O nome de cada vencedor só é retornado após revelação explícita. E-mail, conta, credenciais e identidade interna dos operadores não são expostos nos contratos públicos.
- Notificações `RaffleChanged` usam `/hubs/number-raffles`, sem resultados privados. Clientes entram novamente no grupo e recarregam a API após reconexão, com consulta periódica de recuperação a cada 15 segundos.
- A trilha registra responsável interno, horário UTC, distribuição, fechamento, hashes, extrações, revelações e cancelamentos. Não é um log externo inviolável: administradores do banco continuam sendo parte da fronteira de confiança.

A migration `AddNumberRaffles` adiciona tabelas próprias e preserva os dados do bingo. A migration `ExpandNumberRafflePrizesAndTickets` adiciona fotos, configuração e identidade de participação; preenche os prêmios e identificadores dos registros legados, mantendo o padrão de um número e uma vitória por participante, sem alterar comprovantes já publicados. A API aplica migrations no início, conforme o mecanismo existente. Não é necessário recriar o banco.


### Testes de integração em PostgreSQL real

No Windows, execute da raiz, informando a pasta `bin` da instalação local do PostgreSQL quando necessário:

```powershell
./BingoCompany.Tests/scripts/Test-NumberRafflesPostgres.ps1 -PostgresBin 'C:\Programas\PostgreSQL\18\bin'
```

O script inicializa um cluster novo em `.build-raffle-postgres/{id}`, escolhe uma porta local livre, usa uma senha aleatória e executa apenas a categoria `PostgreSQL`. Ele encerra sua instância ao terminar e restaura as variáveis de ambiente do processo. O serviço PostgreSQL do sistema e o banco da aplicação não são usados. Os dados e logs de teste são preservados na pasta informada ao final; a senha temporária de inicialização é removida.

A suíte aplica as migrations anteriores, grava um bingo e aplica `AddNumberRaffles`, verificando a preservação dos dados. Também cobre inscrições concorrentes, recuperação idempotente de números, extrações simultâneas, conflito de operadores desatualizados, fechamento concorrente com inscrição, isolamento por empresa, rollback e publicação somente depois do commit.

Sem `BINGO_TEST_POSTGRES`, esses testes são explicitamente ignorados na suíte padrão. Para executar em outro ambiente, forneça essa variável apontando para um banco **novo e exclusivo de testes**, local, com nome iniciado por `bingo_raffle_tests`. A fixture recusa bancos que já possuem migrations aplicadas, evitando qualquer downgrade. Nunca aponte a conexão de testes para o banco da aplicação.


A auditoria de sorteios numéricos usa uma sequência crescente persistida por sorteio, independente do relógio e da ordenação dos GUIDs. Isso preserva a ordem de revelação e encerramento mesmo quando ocorrem no mesmo instante. A migration `OrderNumberRaffleAudit` preenche a sequência do histórico existente sem remover registros; empates legados de horário recebem ordenação determinística, com criação primeiro e encerramento por último. Novas ações continuam a partir do último registro persistido.


Para homologação no navegador, confira o acesso pelo link do QR Code, cadastro em viewport de celular, recuperação do mesmo número em “Meus números”, fechamento da distribuição, extrações, ocultação do nome antes da revelação, conclusão e verificação do comprovante. O cadastro de participante permanece visível em telas pequenas e mantém o retorno ao sorteio após autenticação. Com a aplicação aberta no depurador, use `-Configuration Homologation` no script PostgreSQL para separar os arquivos de build dos usados pela aplicação em execução.


A central de eventos em `/admin` permite alternar entre **Bingo** e **Sorteios de números**. Cada modalidade possui formulário e listagem próprios, com o mesmo padrão visual de cartões: situação, código público, data de criação e atalhos de gerenciamento, telão e auditoria. A listagem de sorteios em `/admin/sorteios` informa a quantidade da página atual, sem apresentar esse valor como total geral. Eventos finalizados ou cancelados continuam acessíveis para consulta e auditoria.


A migration `AddPrintedRaffleNumberRegistration` adiciona o inventário dos números impressos e converte as emissões presenciais anteriores em comprovantes ativos com QR Code. As participações, números e comprovantes de auditoria existentes são preservados.
