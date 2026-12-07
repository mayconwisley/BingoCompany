# Publicação segura na VPS

## Ambiente provisionado

Ubuntu 24.04 LTS ARM64, runtime ASP.NET Core 10, PostgreSQL (ou PgBouncer local), Nginx e rsync. O runner usa .NET 10 e Node.js 22. Este procedimento não provisiona nem modifica a VPS automaticamente.

| Caminho | Proprietário | Permissão | Uso |
| --- | --- | --- | --- |
| /opt/bingo | root:root | 755 | Diretório pai |
| /opt/bingo/api | bingo-deploy:bingo-deploy | 755 | Binários |
| /opt/bingo/frontend | bingo-deploy:bingo-deploy | 755 | Conteúdo estático |
| /opt/bingo/.env | root:root | 600 | Ambiente lido pelo systemd |
| /var/lib/bingo | bingo:bingo | 700 | Estado persistente |

O administrador mantém o provisionamento existente. O usuário bingo não precisa ler o .env: systemd carrega o ambiente antes de trocar a identidade do processo. Não conceder acesso ao .env ao usuário de publicação. A unit de referência usa HOME=/var/lib/bingo, StateDirectory e as restrições de sandbox da produção. Não substituir a unit ativa sem revisão administrativa.

Manter API em http://127.0.0.1:5138, AllowedHosts=mcnwly.com.br;www.mcnwly.com.br, cookies __Secure- com Path=/bingo, BingoJwtKey persistente, origens HTTPS autorizadas e Database__EnsureDatabaseExists=false. O banco deve existir previamente; a aplicação não deve precisar de privilégios administrativos do sistema operacional.

## CI e identificação da versão

CI preserva restore, testes/build .NET, auditoria NuGet, npm ci, auditoria npm, ESLint, typecheck, typeformat, testes e build. Pode ser executado manualmente; filtros incluem workflows, actions locais e configurações compartilhadas.

Release resolve HEAD^{commit}, incluindo tags anotadas, consulta ci.yml com repositório e SHA explícitos, exige CI aprovado e fixa o checkout subsequente nesse SHA. Execute CI manualmente no commit caso os filtros tenham impedido uma execução automática. Atualize Version da API seguindo SemVer; uma tag selecionada deve corresponder à versão. Uma tag existente precisa apontar para o mesmo commit. AssemblyVersion e FileVersion usam X.Y.Z.0; InformationalVersion e RELEASE registram o commit efetivo. Publicação linux-arm64 framework-dependent, tar.gz e SHA256 são preservados. Nenhum push, tag ou deploy deve ser disparado sem autorização.

## Secrets do ambiente production

Configure VPS_HOST, VPS_PORT (obrigatório, sem fallback), VPS_USER=bingo-deploy, VPS_SSH_KEY, VPS_SSH_PASSPHRASE e VPS_KNOWN_HOSTS. Obtenha a chave pública do host por canal administrativo confiável e valide sua fingerprint fora do pipeline. Para porta não padrão, known_hosts deve identificar [host]:porta. Não estabelecer confiança com ssh-keyscan.

O workflow inicia ssh-agent, usa SSH_ASKPASS com a passphrase apenas no ambiente e fornece a chave via stdin ao ssh-add, sem arquivo de chave privada. Depois remove as variáveis sensíveis. O wrapper SSH exige BatchMode=yes, StrictHostKeyChecking=yes, known_hosts fornecido e a mesma porta em todas as conexões. Um trap encerra o agente e remove arquivos temporários ao sair, inclusive em falhas normais. Encerramento forçado do runner pode impedir traps; runners hospedados são efêmeros.

## Publicação e sudoers

Os destinos devem existir, ser diretórios reais, graváveis e pertencer a bingo-deploy:bingo-deploy com modo 755. O rsync não usa sudo, não preserva owner/group e não copia dispositivos especiais, links simbólicos ou arquivos conhecidos de segredos. Diretórios recebem 755; arquivos recebem leitura para serviços, escrita somente para o proprietário e execução quando necessária. Exclusões protegem .env e formatos de chaves também contra --delete. O --delete fica restrito a /opt/bingo/api/ e /opt/bingo/frontend/. /opt/bingo/.env e /var/lib/bingo nunca são sincronizados.

As únicas operações privilegiadas do deploy são:

```bash
sudo -n /usr/bin/systemctl restart bingo-api.service
sudo -n /usr/bin/systemctl is-active bingo-api.service
```

O sudoers deve permitir exatamente esses comandos sem senha. Não há dependência de journalctl privilegiado. Instalação de ferramentas e manutenção de permissões são tarefas administrativas fora do deploy.

A cópia direta com rsync não é atômica: API e frontend podem ficar temporariamente inconsistentes e falhas podem deixar arquivos parcialmente atualizados. Agendar janela sem sorteio em andamento. Não há rollback automático nem diretórios versionados; conservar pacotes e backups restauráveis. Reverter binários exige avaliar compatibilidade com migrations já aplicadas. Nunca apagar banco ou estado para corrigir publicação.

## Inicialização, saúde e proxy

MigrateAsync é aguardado antes de app.Run; falhas abortam a inicialização. Não há serviço adicional de migrations. Revisar migrations e obter backup validado por procedimento administrativo antes da release. A tarefa de adequação não executa migrations em produção.

GET /health/live retorna 200 enquanto a API responde. GET /health/ready executa o Health Check de conectividade PostgreSQL e retorna 200 ou 503. Como o servidor só inicia após migrations, readiness também pressupõe inicialização concluída. /healthz e /readyz permanecem como aliases. Respostas não incluem detalhes de conexão e são anônimas. AllowedHosts continua sendo aplicado.

```bash
curl --fail --silent --show-error --max-time 5 -H "Host: mcnwly.com.br" http://127.0.0.1:5138/health/ready
```

Após reiniciar, o workflow faz até 30 tentativas com curl limitado a 5 segundos e intervalo de 2 segundos, exigindo serviço ativo e HTTP exatamente 200. HTTP 400, 404 e redirecionamentos falham. GitHub Release só é criada/atualizada após sucesso; uma falha não desfaz a cópia nem remove uma release anterior.

TLS termina no Nginx. ForwardedHeaders aceita apenas proxies loopback explícitos e um salto, antes de autenticação e redirecionamento HTTPS. A porta HTTPS explícita é 443; Health Checks internos não são redirecionados. Nginx deve sobrescrever X-Forwarded-Proto e encaminhar Host/X-Forwarded-For, como na configuração de referência. Não houve alteração no Nginx nem exposição pública dos Health Checks.

## SignalR, cookies e persistência

VITE_API_URL=/bingo e VITE_BASE_PATH=/bingo/ são preservados: HTTP combina /bingo com /api/... e SignalR com /hubs/bingo; o proxy remove /bingo. Cookies continuam HttpOnly, Secure em produção e SameSite=Strict. SignalR mantém eventos, WebSockets e recarga por API após reconexão. O hook existente não reinscreve explicitamente o grupo após reconexão; validar esse cenário em ensaio antes da publicação, pois associações de grupo não sobrevivem a uma nova conexão. Não foi alterado comportamento de negócio nesta adequação.

A inspeção não encontrou gravações de negócio em binários ou HOME antigo. QR Codes/cartelas usam os fluxos existentes sem introdução de escrita em disco. Arquivos temporários futuros devem respeitar PrivateTmp; persistência futura deve ser configurável dentro de /var/lib/bingo.

Data Protection mantém a descoberta padrão do key ring em /var/lib/bingo/.aspnet/DataProtection-Keys por HOME. Não foram alterados ApplicationName, discriminador da aplicação ou configuração do key ring; preservar WorkingDirectory=/opt/bingo/api e o conjunto existente. Não apagar, substituir ou versionar chaves entre reinícios. O aviso de ausência de criptografia das chaves em repouso permanece: proteção atual depende de permissões e segurança do host/backups; certificados ou segredos adicionais exigem decisão específica. A autenticação atual usa JWT em cookie, cuja continuidade também depende de preservar BingoJwtKey.

## Verificação operacional e recuperação

Validações locais não substituem ensaio na VPS. Após publicação autorizada, testar login, URL pública, cartelas/QR, atualização de telão, WebSocket e reconexão em evento de teste sem dados pessoais reais. Se readiness falhar, registrar SHA/versão e solicitar diagnóstico ao administrador; o deploy não recebe acesso adicional aos logs. Conferir PostgreSQL/PgBouncer, variáveis, migration e permissões sem imprimir segredos. Rollback de banco ou restauração exige plano e autorização próprios. Em sorteio interrompido, retomar somente do estado persistido oficial.
