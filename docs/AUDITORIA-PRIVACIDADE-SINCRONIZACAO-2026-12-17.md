# Auditoria técnica — privacidade, contas e sincronização
Data: 17/12/2026
Repositório: leoluportella-lgtm/Portella-evolution-360
Escopo: todos os arquivos de aplicação identificados na árvore principal.

## Resultado executivo
A versão auditada é uma PWA estática. Não há implementação de autenticação, banco remoto, API de dados, isolamento por usuário ou sincronização entre dispositivos. Os registros são gravados no armazenamento local do navegador.

## Evidências por arquivo
- index.html: funções load/save usam localStorage com prefixo pe360_; a própria interface informa que dados ficam neste navegador/dispositivo e que contas/sincronização serão etapa futura.
- advanced.js: leitura e gravação dos módulos avançados usam localStorage.
- modules.js: perfil, foto, presença, graduação, competições, financeiro e relatórios usam localStorage; a foto é guardada como data URL local.
- evolution.js: módulos complementares e históricos usam localStorage.
- social.js: posts, comunidades, parceiros, encontros, mensagens, avisos e segurança usam localStorage com prefixo pe360_social_; o próprio módulo informa que as interações são locais e que mensagens entre pessoas exigem contas e servidor.
- sw.js: service worker faz cache dos arquivos estáticos; isso não é banco de dados nem sincronização de dados pessoais.
- README.md: declara expressamente que autenticação real, contas individuais, banco remoto e sincronização segura ainda não estão concluídos.

## Achados críticos
1. CRÍTICO — Sem autenticação: não há cadastro/login, sessão autenticada ou recuperação de senha.
2. CRÍTICO — Sem isolamento de aluno: dados locais não têm proprietário autenticado; qualquer pessoa usando o mesmo perfil de navegador pode abrir os registros existentes.
3. CRÍTICO — Sem sincronização: localStorage é isolado por origem e perfil de navegador/dispositivo; outro aparelho não recupera os registros.
4. ALTO — Sem autorização no servidor: não existe backend que valide se o usuário pode ler ou alterar determinado registro.
5. ALTO — Fotos e anexos locais: foto do perfil fica no navegador, não em armazenamento remoto.
6. ALTO — Social não é multiusuário: mural, comunidades, parceiros, avisos e mensagens são locais; mensagens são rascunhos, não entregues.
7. ALTO — Sem backup automático em nuvem, trilha de auditoria ou recuperação centralizada.
8. MÉDIO — Service worker armazena o shell estático em cache. Cache de arquivos do aplicativo não deve ser confundido com persistência segura de dados de usuário.
9. MÉDIO — Dados antigos estão em chaves locais pe360_* e pe360_social_* sem user_id. Uma migração precisa associá-los à conta correta, com confirmação explícita, antes de qualquer envio ao servidor.

## Requisitos obrigatórios para a próxima arquitetura
- Autenticação individual com confirmação de e-mail e recuperação de senha.
- Banco de dados remoto e armazenamento de mídia.
- Cada registro deve ter owner_id derivado da sessão autenticada, nunca confiado a um valor enviado pelo navegador.
- Regras de autorização no servidor para negar leitura, edição e exclusão entre alunos.
- Políticas de acesso por linha (RLS ou mecanismo equivalente) e testes negativos com duas contas distintas.
- Sincronização automática após login e após cada gravação; estados de carregamento/erro e resolução de conflito.
- Fotos, certificados e mídias em armazenamento privado com URLs temporárias ou autorização equivalente.
- Backup automático, exportação e plano de restauração.
- Logout deve encerrar sessão e limpar dados pessoais em memória/cache local compartilhado; dados offline devem ser criptografados e vinculados à conta, se suportados.
- Perfis e permissões separados para aluno, professor e administrador, com compartilhamento explícito para dados que o professor pode ver.
- Proteções para menores, consentimento, minimização de dados e política de privacidade/LGPD.

## Plano de implementação seguro
Fase 1: escolher e provisionar backend de autenticação, banco e arquivos.
Fase 2: desenhar modelo de dados e políticas de isolamento; revisar todas as tabelas/coleções.
Fase 3: criar camada única de acesso a dados para substituir gravações locais dos módulos sem remover funcionalidades.
Fase 4: migrar dados locais para a conta do proprietário, após prévia e consentimento; manter cópia de segurança e nunca mesclar dados de pessoas diferentes.
Fase 5: integrar foto e arquivos, Social do Tatame e sincronização.
Fase 6: testes com contas A e B, dois dispositivos, logout/login, recuperação, offline, conflitos, exclusão e backup.

## Critérios de aceite
- Conta A nunca lê, altera ou exclui dados privados da conta B, inclusive tentando chamadas diretas à API.
- Conta A acessa em dispositivo 2 exatamente os registros confirmados no dispositivo 1 após login.
- Edições feitas em um dispositivo aparecem nos demais sem recadastrar.
- Logout impede acesso aos dados privados da sessão anterior.
- Foto de perfil e graduação permanecem consistentes entre dispositivos.
- Falhas de rede não são apresentadas como salvamento concluído.
- Todos os módulos existentes continuam presentes e passam por testes de regressão.

## Limite desta auditoria
Esta é uma auditoria estática do código e da documentação do repositório. Não foram realizados testes dinâmicos com contas reais, testes de invasão, testes em aparelhos, nem validação de infraestrutura externa. Nenhuma sincronização ou proteção multiusuário deve ser anunciada como concluída até passar pelos critérios de aceite.
