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
