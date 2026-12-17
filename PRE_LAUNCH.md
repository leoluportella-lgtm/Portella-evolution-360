# PORTELLA EVOLUTION 360 — Liberação comercial

Este guia separa o que já está implementado do que precisa ser aprovado pelo titular antes de receber dinheiro de clientes.

## Estratégia comercial aprovada
- Plano Atleta Premium — preço de lançamento aprovado: **R$ 19,90 por 30 dias** (pagamento único).
- Preço regular planejado após validação do lançamento: **R$ 29,90 por 30 dias** (pagamento único). A mudança será feita manualmente quando houver decisão de encerrar o preço de lançamento; não há reajuste automático.
- A estratégia de preços foi aprovada, mas **as cobranças permanecem desativadas**.
- No catálogo Supabase, o plano `athlete_premium` está configurado em 1990 centavos, duração de 30 dias e `active = false`. O estado inativo impede a oferta de checkout pelo catálogo.
- O plano Academia / Professor permanece desativado e não deve ser vendido.

## Já implementado
- Página pública de apresentação em `vendas.html`.
- Cadastro/login por Supabase Auth, recuperação de senha, exportação de dados e exclusão de conta com reautenticação.
- Consentimento de Termos/Privacidade e confirmação de maioridade no cadastro.
- Tabelas de pedidos, catálogo de planos, permissões e registros de aceite com RLS.
- Checkout InfinitePay no servidor, validação de pagamento via `payment_check`, ativação de acesso por prazo, tratamento de estorno/cancelamento e bloqueio visual dos módulos Premium.
- Links de checkout configurados para pagamento único e expiração em 24 horas, desde que a API Key esteja configurada.
- Correção aplicada nas funções `infinitepay-checkout` e `delete-account`: normalização do cabeçalho Bearer para que a validação do token funcione corretamente. As funções foram redeployadas e estão ativas.
- Cinco índices de chave estrangeira adicionados para reduzir custo de consultas em tabelas de academia, pedidos, eventos, reações e denúncias.

## Configurações obrigatórias do titular

### 1. Criar e guardar a API Key da InfinitePay
1. Abra as Configurações do Checkout na conta InfinitePay que usa a InfiniteTag `@portellareis`.
2. Crie uma API Key para a integração e confirme que pertence à mesma conta.
3. No Supabase Dashboard do projeto, abra Edge Functions → Secrets.
4. Cadastre o segredo com o nome exato `INFINITEPAY_API_KEY` e cole o valor da chave.
5. Nunca envie essa chave pelo chat, WhatsApp, GitHub ou frontend.

Sem esse segredo, o checkout recusa criar link. A chave é exigida para ativar `single_payment` e `valid_until`, impedindo links reutilizáveis sem expiração.

### 2. Ativação comercial — ainda não autorizada
O preço de lançamento e a duração já foram aprovados e configurados, mas o plano está intencionalmente inativo (`active = false`). **Não alterar para ativo, não publicar checkout e não realizar cobranças até autorização explícita do titular.**

Quando o titular autorizar a abertura das vendas, confirmar antes todos os bloqueadores deste documento. O preço regular de R$ 29,90 só deve substituir o preço de lançamento mediante nova decisão operacional, após validação do lançamento.

### 3. Completar dados comerciais e legais
Preencher nos documentos `termos.html` e `privacidade.html`:
- identificação do responsável pelo serviço (nome civil ou razão social);
- CPF/CNPJ, conforme a forma de operação;
- endereço para notificações e canal eletrônico de atendimento;
- canal para solicitações de privacidade;
- política objetiva de cancelamento, arrependimento, reembolso e prazo de suporte.

Revisar os documentos com profissional habilitado antes de vender. A InfinitePay informa que o comprovante da venda online exibe identificação do vendedor e dados de contato.

### 4. Validar configuração do Supabase Auth
No painel Supabase, confirmar Site URL e Redirect URLs com o endereço publicado do GitHub Pages. Testar cadastro, confirmação de e-mail, login, recuperação e exclusão usando uma conta descartável.

### 5. Testes antes de abrir vendas
- Duas contas distintas e dois dispositivos: isolamento de dados, sincronização, exclusões e Social.
- Exportação JSON e exclusão de uma conta descartável.
- Foto de perfil, upload e remoção no bucket privado quando essa integração for concluída.
- Checkout: criação do link, pagamento confirmado, ativação, expiração, estorno e revogação. Não executar pagamento real sem autorização explícita do titular.
- Conferir no painel InfinitePay o recebimento e os estornos.

A InfinitePay não oferece sandbox para Checkout Integrado. O teste exige pagamento real (mínimo informado pela documentação: R$ 1,00). Não faça esse teste sem autorização explícita do titular.

## Auditoria técnica — 17/12/2026
- Supabase: projeto ativo e saudável; verificações de segurança, desempenho e saúde concluídas.
- Nenhum achado crítico de segurança foi retornado pelo diagnóstico; verificações de segurança, desempenho e saúde concluíram sem falha crítica.
- As 18 ocorrências de otimização das políticas RLS foram corrigidas usando avaliação estável de auth.uid().
- A política permissiva redundante de eventos sociais foi dividida em permissões específicas de criação, edição e exclusão; a leitura permanece disponível para usuários autenticados. O aviso de políticas permissivas duplicadas desapareceu.
- Os cinco índices de chaves estrangeiras foram criados e a verificação não aponta mais chaves estrangeiras sem índice. Como o projeto ainda tem pouco uso, alguns índices aparecem como ainda não utilizados; isso é informativo, não falha de segurança.
- A barreira Premium continua principalmente na interface. É necessário implementar e testar autorização no servidor para qualquer operação ou dado Premium antes de vender acesso como protegido.
- As funções de checkout e exclusão de conta foram redeployadas com a correção de extração do token Bearer. Ainda precisam de teste funcional com conta descartável autenticada.\n- O webhook InfinitePay foi atualizado para a versão 7: eventos não autenticados de cancelamento/falha não alteram mais pedidos; estornos exigem evento explícito de reembolso e confirmação independente via `payment_check`. O fluxo ainda precisa de teste real autorizado pelo titular.

## Estado de apresentação comercial\n- A página pública `vendas.html` apresenta o preço de lançamento aprovado e informa que as vendas estão fechadas.\n- A central `comercial.js` apresenta os preços aprovados e mantém o botão de contratação desativado.\n- O catálogo `athlete_premium` está em 1990 centavos, 30 dias e `active = false`; a função de checkout consulta somente planos ativos.\n- Não foram gerados links de pagamento nem iniciadas cobranças.\n\n## Bloqueadores atuais
- API Key InfinitePay ainda precisa ser cadastrada como segredo no Supabase.
- Identificação legal e canal de atendimento ainda não informados.
- Testes ponta a ponta com usuários reais ainda não executados.
- Autorização server-side do Premium ainda não concluída.
- A sincronização genérica de listas ainda precisa de resolução de conflitos e validação com dois dispositivos.
- IA Sensei ainda é local/determinística; não anunciar como IA conversacional.
- O Social é parcial; comunidades privadas, bloqueios, grupos e moderação administrativa ainda não estão concluídos.
- Fotos de perfil e mídia ainda precisam de fluxo completo de upload/remoção em armazenamento privado.

**Não abrir vendas até que todos os bloqueadores acima estejam resolvidos, os testes concluídos e o titular autorize expressamente a ativação comercial.**

## Rechecagem técnica — 17/12/2026 (continuação)

### Infraestrutura de mídia — infraestrutura existente, integração pendente
- Os buckets privados `athlete-private` e `pe360-private-media` já existem no Storage.
- Ambos estão configurados como privados, com limite de 10 MiB por arquivo e tipos MIME permitidos.
- As políticas RLS de Storage já permitem que usuários autenticados leiam, enviem, atualizem e removam somente objetos cujo primeiro diretório seja o próprio UUID, no bucket correspondente.
- Portanto, **não é necessário criar buckets nem repetir as políticas**. A pendência real é integrar os formulários do aplicativo ao upload/download com URLs assinadas, salvar apenas o caminho do objeto em `profiles.avatar_path` e migrar as fotos atualmente gravadas como Base64 no navegador.
- A foto do professor também é gravada em Base64 dentro de `pe360_professor_profile`; a migração deve abranger esse perfil e mídias associadas, sem perder dados existentes.

### Proteção Premium — diagnóstico mais preciso
- `pe360_entitlements` tem RLS habilitado e a política de leitura limita cada usuário ao próprio registro. Não há política de escrita para usuários comuns; os privilégios SQL de INSERT/UPDATE, isoladamente, não liberam escrita quando RLS não autoriza.
- O aplicativo consulta a permissão para exibir ou ocultar módulos, mas os registros funcionais dos módulos continuam sincronizados na tabela genérica `user_records`, namespace `app`. Essa tabela aceita operações do próprio usuário e não distingue registros Free de Premium.
- Assim, **a barreira visual não constitui autorização de servidor para os dados Premium**. Antes de vender, mapear cada chave de dados por módulo, separar registros Premium em armazenamento dedicado e aplicar RLS que valide uma assinatura ativa e não expirada. Não aplicar bloqueio genérico na tabela atual sem mapear e migrar as chaves, pois isso pode interromper dados legítimos do usuário.

### Sincronização — limitações confirmadas no código
- A sincronização atual percorre chaves `pe360_*` e usa tombstones para exclusões.
- A união de arrays usa a serialização JSON do objeto inteiro como identidade. Se um mesmo item for editado em dois dispositivos, versões diferentes podem coexistir; não existe resolução robusta de conflito por ID/versão por registro.
- A correção exige mapear os módulos e seus identificadores, datas de atualização e regras de exclusão; depois implementar merge por registro e testar com duas contas/dispositivos. Não fazer substituição em massa nem apagar dados existentes como parte da correção.

### Próxima sequência técnica aprovada para execução
1. Mapear chaves e operações de cada módulo e preparar a separação dos dados Premium, preservando o conteúdo atual.
2. Integrar fotos do atleta e do professor aos buckets privados existentes, usando caminhos por usuário e URLs assinadas.
3. Implementar sincronização por registro com resolução de conflitos e tombstones consistentes.
4. Rodar testes automatizados e manuais de isolamento, autorização, sincronização e mídia.
5. Concluir configuração comercial, documentação legal e testes de pagamento somente após autorização expressa para qualquer pagamento real.

**Restrições mantidas:** não ativar o catálogo `athlete_premium`, não criar links de cobrança, não realizar pagamentos reais e não ativar o plano Academia/Professor.


## Execução técnica adicional — 17/12/2026

### Armazenamento e autorização Premium — primeira etapa implementada
- Criada a tabela dedicada `public.pe360_premium_records`, com RLS habilitado e políticas separadas de SELECT, INSERT, UPDATE e DELETE.
- As quatro políticas exigem o próprio usuário autenticado e uma assinatura `athlete_premium` ativa, iniciada e ainda não expirada. A autorização é verificada no banco, não apenas na interface.
- O conjunto inicial de chaves Premium foi mapeado e roteado no sincronizador para a tabela protegida: mapa técnico, preparação física, recuperação, mentalidade, biblioteca, marcos da jornada, desafios, lutas, conquistas do Hall, diário de aulas, mensalidades, financeiro e competições.
- As quatro políticas da tabela genérica `user_records` agora recusam essas chaves Premium, inclusive em operações de leitura e escrita.
- O sincronizador atualiza o entitlement antes da sincronização e, quando o acesso Premium está ativo, lê/grava os registros Premium na tabela protegida. Sem acesso ativo, preserva os dados Premium locais e não tenta enviá-los para a tabela Free.
- O arquivo `index.html` foi atualizado para carregar `cloud-sync.js?v=12`, evitando reutilização do arquivo antigo em cache.
- A auditoria encontrou zero registros em `user_records` e zero em `pe360_premium_records` no momento da mudança; nenhuma linha existente precisou ser migrada ou removida.
- Verificação pós-migração confirmou RLS habilitado, quatro políticas Premium e quatro políticas genéricas. O catálogo dos planos Atleta Premium e Academia/Professor continua com `active = false`.
- Diagnóstico Supabase posterior: verificações de segurança, desempenho e saúde concluídas; nenhum achado de severidade warning ou critical retornado.

### O que ainda falta validar nesta etapa
- Testar a leitura e escrita com uma conta Premium ativa real e com uma conta Free, incluindo expiração e tentativa de acesso direto à tabela.
- Validar em dois dispositivos o comportamento de sincronização e exclusão. A resolução de conflitos de edição simultânea por ID/versão ainda não está concluída.
- A proteção de dados está preparada no banco, mas não declarar o fluxo Premium ponta a ponta pronto para venda antes dos testes com contas reais.
- Não foram ativadas cobranças, links de pagamento ou qualquer plano.


### Fotos privadas — integração implementada, validação pendente
- O aplicativo agora migra fotos Base64 existentes do atleta e do professor para o bucket privado `pe360-private-media`, somente depois de confirmar o login.
- Uploads aceitam JPG, PNG e WebP, respeitam o limite de 10 MiB do bucket e usam diretórios iniciados pelo UUID do próprio usuário.
- O aplicativo guarda o caminho do objeto, não a URL assinada. As imagens são exibidas por URLs assinadas temporárias; a renovação ocorre ao carregar/sincronizar.
- Se o upload falhar, o Base64 original permanece no dispositivo; a rotina não apaga a foto original antes da confirmação do upload.
- A remoção de fotos tenta excluir o objeto privado antes de remover a referência local.
- Dados de imagem em Base64 não são enviados para a tabela genérica durante a migração.
- Ainda é necessário validar upload, exibição em outro aparelho, remoção e comportamento offline com contas de teste.

### Isolamento local entre contas
- O sincronizador passou a vincular o cache local ao UUID da conta autenticada.
- Se uma pessoa tentar entrar com outra conta no mesmo navegador enquanto houver dados locais vinculados à conta anterior, o aplicativo interrompe a sincronização e pede que a pessoa volte à conta anterior e use a saída segura. Isso evita misturar dados de contas diferentes.
- A saída segura sincroniza e limpa o cache local, inclusive a identificação da conta. A exportação de dados não inclui esse identificador interno.
- Validar o fluxo com duas contas de teste no mesmo navegador antes de abrir ao público.

### Limites ainda não resolvidos
- A união de listas continua usando identidade JSON integral; edição simultânea do mesmo item em dois dispositivos pode gerar versões duplicadas. A migração para IDs estáveis, timestamps por item e tombstones versionados ainda está pendente.
- A integração de mídias está implementada no código, mas ainda depende de teste funcional com sessão autenticada e aparelhos reais.


### Ajuste de autorização Premium — compatibilidade com o webhook
- A leitura do webhook confirmou que o pedido de catálogo `athlete_premium` é convertido para `plan_code = 'premium'` na tabela `pe360_entitlements`.
- Corrigi as quatro políticas RLS de `pe360_premium_records` para exigir exatamente `plan_code = 'premium'`, status ativo, início já ocorrido e expiração futura. Isso alinha a autorização do banco ao valor efetivamente gravado pelo webhook.
- A saída segura agora também preserva o cache local quando fotos ainda estão em Base64 por falha temporária de upload. O acesso offline fica bloqueado enquanto os dados permanecem vinculados à conta anterior.


### Exclusão de conta e arquivos privados
- A função `delete-account` foi atualizada para localizar e remover arquivos do usuário nos dois buckets privados existentes: `pe360-private-media` e `athlete-private`, antes de excluir a conta Auth.
- A função está ativa na versão 3 e mantém validação JWT e reautenticação por senha.
- Ainda falta teste funcional com conta descartável contendo arquivos em ambos os buckets; não executar exclusão de conta real como teste.


### Sincronização por registro — melhoria implementada
- O sincronizador agora identifica itens de listas por ID, data de criação ou chave determinística derivada do registro.
- Ao editar um item, o cliente atualiza `updated_at`; ao excluir um item de uma lista, registra um tombstone com `__pe360_deleted`, `deleted_at` e `updated_at`.
- O merge escolhe a versão mais recente do mesmo item e mantém tombstones para que exclusões sejam propagadas entre dispositivos. Os módulos ocultam tombstones da interface.
- Registros legados sem ID utilizam campos de criação existentes ou uma identidade determinística baseada no conteúdo. Itens legados sem identidade estável ainda exigem atenção especial.
- A melhoria foi validada pelo pipeline de sintaxe JavaScript; ainda falta teste funcional de edição simultânea e exclusão em dois dispositivos para confirmar o comportamento real sob concorrência.


### Correção de acesso aos módulos Premium
- A auditoria de navegação encontrou um desvio: alguns módulos são identificados com prefixos `pea-` e `pev-`, enquanto a lista de bloqueio usava somente os nomes-base.
- Corrigi a normalização dos IDs para aplicar a mesma regra Premium aos módulos avançados e de evolução, incluindo Diário de Aula, Analytics, Preparação Física, Mapa Técnico, Biblioteca, Desafios, Competitor Mode, Hall e os demais módulos avançados.
- O IA Sensei gratuito agora consulta somente registros Free quando a assinatura Premium não está ativa.
- O modo offline também é bloqueado após uma conta ter sido vinculada ao aparelho, inclusive depois de recarregar a página sem sessão, para impedir que outra pessoa acesse os dados locais da conta anterior.
- A validação funcional da navegação com contas Free e Premium continua pendente.


### Financeiro 360 protegido
- A auditoria confirmou que o módulo Financeiro 360 usa a família de chaves `pe360_f360_*`. Essas chaves agora são classificadas como Premium no sincronizador e bloqueadas na tabela genérica por RLS; o sincronizador as direciona à tabela protegida `pe360_premium_records`.
- O acesso ao painel Financeiro 360 permanece submetido ao bloqueio Premium da navegação. A validação com conta Free e Premium ainda é necessária.


### Separação do painel financeiro administrativo
- A auditoria identificou que `financeiro-360.js` injeta um painel de gestor (receitas, planos e estratégia de negócio) sobre a página de finanças do atleta. Como ainda não existe autorização administrativa por papel/usuário, removi esse script do carregamento público para não expor controles de gestão a assinantes comuns.
- O arquivo foi preservado no repositório para futura integração em uma área administrativa protegida. A tela de custos do atleta permanece disponível sob a regra Premium.


### Consentimento específico para dados de saúde
- O módulo Saúde e Recuperação agora exige autorização específica antes de gravar dados de sono, fadiga, dores, desconfortos e bem-estar.
- O aceite é consultado e registrado na tabela `pe360_user_consents`, com versão `health-2026-12-17-v1`, separado do aceite geral de Termos/Privacidade.
- Se a consulta ou o registro do aceite falhar, o novo registro de saúde não é salvo.
- A Política de Privacidade foi atualizada para explicar a autorização específica e o armazenamento privado das fotos do atleta e professor.
- Ainda falta publicar um canal efetivo para revogação/solicitações, revisar a base legal e testar o fluxo com conta autenticada. A revisão jurídica continua sendo bloqueador comercial.


### PWA e cache offline
- A auditoria encontrou o service worker pré-carregando versões antigas dos módulos, inclusive o painel financeiro administrativo removido da área pública. Atualizei a lista de arquivos do app shell, removi o script administrativo e incrementei o cache para `portella-evolution-360-v38`.
- O teste de instalação/atualização do PWA em Android ainda precisa ser realizado no aparelho físico.


### Alinhamento da validade Premium
- O frontend agora exige `plan_code` conhecido (`premium` ou `academy`), status ativo, início preenchido e já ocorrido, e expiração preenchida e futura.
- Essa regra coincide com as políticas RLS da tabela Premium; planos sem início/expiração não são tratados como acesso pago válido.
- O webhook mapeia o plano de catálogo `athlete_premium` para entitlement `premium`, conforme a regra RLS aplicada. O plano Academia continua inativo.


### Portabilidade de dados Premium após expiração
- A leitura e exclusão de registros Premium próprios agora continuam disponíveis mesmo após o fim da assinatura; criação e atualização continuam exigindo Premium ativo.
- O sincronizador consulta os registros Premium próprios para manter a cópia local e a exportação JSON inclui a tabela `pe360_premium_records`.
- A exclusão de uma chave Premium local, quando a assinatura expirou, remove o registro remoto usando a permissão de DELETE do próprio usuário; isso não libera acesso aos módulos Premium.


### Registro dos aceites de cadastro
- Ajustei o registro de Termos, Privacidade e maioridade para consultar os aceites existentes e inserir somente os que faltam, respeitando as políticas RLS INSERT/SELECT sem depender de UPDATE.
