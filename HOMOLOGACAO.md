# Homologação — PORTELLA EVOLUTION 360

Atualizado em 18/12/2026 (UTC). Este documento distingue validação automatizada, verificações de infraestrutura e testes que exigem aparelhos/sessões reais.

## Resultado atual

**Estado: homologação técnica parcial; homologação funcional em dispositivos ainda pendente.**

A publicação mais recente anterior a esta rodada foi concluída com sucesso. A partir desta atualização, o pipeline também executa verificações estáticas específicas para PWA, módulos, mídia privada, backup/restauração e ausência de segredos de servidor no frontend.

## Verificações técnicas realizadas

- Projeto Supabase PORTELLA EVOLUTION 360 ativo e saudável, PostgreSQL 17.12.
- Tabelas expostas no schema public com RLS habilitado.
- Buckets `athlete-private` e `pe360-private-media` privados, limite de 10 MiB por arquivo e MIME permitidos.
- Políticas do Storage restringem leitura, upload, atualização e exclusão à pasta cujo primeiro segmento é o UUID do usuário autenticado.
- Edge Functions `infinitepay-checkout`, `infinitepay-webhook` e `delete-account` estão ativas.
- Catálogo comercial: dois planos inativos; zero pedidos, zero entitlements e zero vínculos de academia no banco no momento da verificação. Nenhuma cobrança foi criada.
- Proteção de dados Premium aplicada por RLS na tabela dedicada; validações transacionais anteriores confirmaram bloqueio sem entitlement válido e entre contas.
- Backup/exportação paginada, restauração vinculada à mesma conta e cópia de mídia privada estão implementados no código; ainda não homologados ponta a ponta no navegador.
- Fotos de atleta e professor usam tokens de caminho privado e URLs assinadas temporárias; ciclo completo de mídia ainda depende de teste real.
- Convites e aceite de academia usam funções RPC validadas.

## Correção de segurança aplicada nesta rodada

A tabela `pe360_academy_memberships` permitia escrita direta pelo cliente além das funções oficiais. Foram removidas as políticas de INSERT, UPDATE e DELETE e revogados esses privilégios para `anon` e `authenticated`.

Resultado verificado:
- SELECT autenticado: permitido.
- INSERT/UPDATE/DELETE diretos: sem privilégio.
- RPC de convidar, aceitar, recusar e revogar: EXECUTE permitido para authenticated.
- As funções privadas SECURITY DEFINER continuam sendo o único caminho de alteração e validam titularidade, estado do convite e entitlement Academia.

## Avisos identificados

- O diagnóstico de segurança ainda aponta proteção contra senhas vazadas desativada. O projeto está no plano Free; não fazer upgrade nem gerar custo sem autorização. A senha mínima e as regras de complexidade já configuradas não substituem essa proteção.
- O aviso de RLS sem políticas em `pe360_plan_catalog` é intencional: o catálogo permanece fechado para acesso direto do navegador.
- Índices sem uso são informativos em um projeto recém-criado e com pouco tráfego; não removê-los apenas para zerar o aviso.

## Testes manuais obrigatórios

Executar com a conta principal apenas para leitura e uso normal. Para exclusão, convites, troca de contas e cenários Premium, usar contas descartáveis. Nunca excluir a conta principal.

1. Android (celular): abrir o app, atualizar, fechar e reabrir; confirmar que não fica preso em versão antiga do cache.
2. Tablet Android: instalar como PWA, abrir em modo independente, navegar em todas as abas e conferir rolagem, menus e formulários.
3. Computador: conferir layout, navegação, formulários e leitura dos gráficos.
4. Autenticação: cadastro descartável, confirmação de e-mail, login, recuperação de senha e saída segura.
5. Registros e sincronização: criar treino, técnica e compromisso em um dispositivo; abrir em outro com a mesma conta; editar e excluir e conferir a propagação.
6. Fotos: carregar, substituir e remover foto do atleta e do professor; atualizar página, sair/entrar e conferir em outro dispositivo.
7. Backup: exportar JSON com mídia, conferir arquivo baixado; restaurar somente na mesma conta descartável; verificar registros e fotos sem apagar dados já existentes.
8. Isolamento: entrar com uma segunda conta no mesmo navegador e confirmar que o cache da conta anterior não é misturado.
9. Academia: com contas descartáveis e entitlement Academia de teste, convidar, aceitar, recusar e revogar; confirmar que usuário sem plano não consegue convidar e que não há alteração direta de vínculo.
10. Premium: testar conta Free, entitlement ativo, expirado e outra conta; validar bloqueio na interface e no banco.
11. Datas e acessibilidade: conferir datas locais no Brasil, teclado, foco, contraste, mensagens de erro e tamanho dos controles.

## Bloqueadores comerciais

- Não ativar os planos nem abrir vendas.
- Não criar link de checkout nem realizar pagamento ou estorno real sem autorização expressa.
- A presença do segredo `INFINITEPAY_API_KEY` no Supabase não comprova que o valor seja válido; não ler nem compartilhar o segredo.
- Completar identificação do responsável, CPF/CNPJ aplicável, endereço de notificação, suporte, canal LGPD e regras de cancelamento/reembolso; submeter documentos à revisão jurídica.
- Produto permanece restrito a maiores de 18 anos até que salvaguardas e consentimento do responsável por menores estejam concluídos.

## Critério de aprovação

A homologação só será considerada concluída depois de: (a) pipeline automatizado aprovado; (b) todos os testes manuais acima aprovados e registrados; (c) correção de todos os defeitos críticos/altos; (d) validação legal e operacional. A publicação no GitHub Pages, isoladamente, não equivale a aprovação funcional nem a autorização comercial.

## Resultado automatizado mais recente — aprovado

- GitHub Actions run: [50190100399](https://github.com/leoluportella-lgtm/Portella-evolution-360/actions/runs/50190100399)
- Commit validado: `def100666b0bfc3964e02c35bdf1ae33e649b877`
- Resultado: **success**.
- Todos os módulos JavaScript, a suíte estática de homologação, a preparação do artefato e a publicação do GitHub Pages concluíram sem falha.
- A suíte também compila o script inline do `index.html`, prevenindo que erro de sintaxe nesse trecho passe despercebido.
- Permanecem pendentes os testes físicos e funcionais com sessões reais em celular, tablet e computador.



## Força-tarefa turbo — atualização 18/12/2026

### Correções entregues nesta rodada
- O registro do Service Worker em `index.html` agora usa `sw.js?v=87`, alinhado ao cache `portella-evolution-360-v87` de `sw.js`.
- O texto do perfil foi corrigido para descrever o armazenamento privado da foto na conta conectada e a preservação da cópia local quando offline.
- A suíte automatizada agora verifica a igualdade entre a versão do script do Service Worker e a versão do cache, evitando regressão silenciosa.
- O posicionamento da faixa e dos graus acima do nome completo foi conferido no código; a foto principal do perfil permanece no resumo cadastral.

### Resultado automatizado
- Commit: `55ed3a60e4eadc42876b92cc90834c4067c3fc90`.
- GitHub Actions: [50270333664](https://github.com/leoluportella-lgtm/Portella-evolution-360/actions/runs/50270333664) — **success**.
- Validações de sintaxe, suíte estática PWA/mídia/segurança, preparação do artefato e publicação do GitHub Pages concluídas com sucesso.

### Rechecagem de infraestrutura e segurança
- Supabase PORTELLA EVOLUTION 360: `ACTIVE_HEALTHY`, região `sa-east-1`, PostgreSQL 17.12.
- Edge Functions de checkout, webhook e exclusão de conta ativas; checkout exige plano ativo no catálogo e API Key no servidor, e o webhook confere a transação independentemente antes de conceder ou revogar entitlement.
- Catálogo permanece intencionalmente fechado: Atleta Premium inativo (R$ 19,90 / 30 dias) e Academia/Professor inativo; zero pedidos e zero entitlements no banco no momento da checagem. Nenhuma cobrança foi criada.
- RLS confirmado nas tabelas de dados, Premium, perfis, pagamentos e vínculos de academia. Escrita direta em vínculos de academia está revogada e as mudanças passam pelas RPCs validadas.
- Diagnóstico atual: um aviso de segurança sobre proteção contra senhas vazadas desativada; o aviso de catálogo sem política RLS é intencional e os índices sem uso são informativos em banco recém-criado.

### Pendências que não podem ser homologadas apenas pelo código
- Ativar proteção contra senhas vazadas nas configurações de Auth do Supabase, se disponível no plano atual; não fazer upgrade nem gerar custo sem autorização.
- Testes reais com conta autenticada e dois dispositivos: login, recuperação, sincronização, edição concorrente, exclusões, fotos, backup/restauração e isolamento de contas.
- Testes com contas descartáveis para Free/Premium, expiração, acesso direto às tabelas, convites e exclusão de conta.
- Confirmar no painel InfinitePay que a API Key cadastrada é válida e realizar pagamento/estorno de teste somente com autorização expressa do titular.
- Receber identificação legal, canal de suporte e canal LGPD; concluir retenção, cancelamento/reembolso e revisão jurídica.

**Status após esta rodada: publicação e verificações automatizadas aprovadas; uso pessoal assistido pode ser iniciado com cautela, mas a homologação completa e a abertura comercial continuam bloqueadas até os testes e dependências acima.**


## Auditoria de encerramento — 18/12/2026
- Rechecagem ao vivo: GitHub Actions run `50270448135` concluído com `success`; Supabase `ACTIVE_HEALTHY`; avisos Security Advisor: proteção contra senhas vazadas desativada (WARN) e catálogo sem política RLS (INFO, intencional por acesso via Edge Functions); 11 índices sem uso (INFO, banco recém-criado, sem remoção automática).
- Correção adicional encontrada nesta auditoria: o resumo do perfil ainda injetava a foto pequena acima da faixa. Removida somente essa miniatura; o editor/preview da foto principal permanece. Faixa e graus continuam antes do nome completo.
- Cache atualizado para v88 e `modules.js?v=12`; novo teste automatizado verifica a remoção da miniatura e preservação do editor de foto.
- A nova execução de CI/publicação deve concluir antes de declarar esta correção publicada.
- Bloqueios externos permanecem: testes físicos com conta real em dois dispositivos, confirmação de segredo InfinitePay e transação autorizada, identificação/canais legais do titular, e recurso Supabase Pro para proteção nativa contra senhas vazadas.


## Certificação da força-tarefa — fechamento da rodada de código — 18/12/2026

### Evidência final de publicação
- Commit final de código/testes: `acbd4a6cf293306550aa4390609f145126b2c76d`.
- GitHub Actions: [run 50274900431](https://github.com/leoluportella-lgtm/Portella-evolution-360/actions/runs/50274900431) — **success**.
- Resultado: todos os módulos validados, JavaScript verificado, homologação estática PWA/mídia/segurança aprovada, artefato preparado e GitHub Pages publicado.

### Correção adicional aplicada nesta auditoria
- Removida a miniatura de foto do resumo do perfil do atleta; o preview/edição da foto principal continua disponível.
- Faixa, categoria e graus permanecem acima do nome completo.
- Cache PWA atualizado para `portella-evolution-360-v88`; referência do módulo para `modules.js?v=12`.
- Teste automatizado adicionado para detectar retorno da miniatura e garantir que o editor da foto principal permaneça.

### Estado do Supabase na última verificação
- Projeto `ACTIVE_HEALTHY`; organização no plano Free.
- RLS habilitado nas 13 tabelas públicas; buckets de mídia privados com limite de 10 MB e políticas por proprietário.
- Edge Functions de checkout, webhook e exclusão de conta ativas.
- Catálogo Premium e Academia/Professor inativos; zero pedidos e zero entitlements. Nenhuma cobrança foi gerada.
- Security Advisor: aviso WARN de proteção contra senhas vazadas desativada (recurso Supabase Pro+); aviso INFO de catálogo sem política RLS é intencional porque o catálogo é consultado no backend; 11 índices sem uso são INFO e não devem ser removidos antes de existir carga real.

### Itens que continuam dependendo do titular ou de homologação manual
- Teste autenticado com a conta do titular em celular e segundo dispositivo; confirmar sincronização, edição concorrente, exclusões e fotos.
- Testar exportação e restauração com conta descartável; não foi feito sobre os dados reais do titular.
- Testar planos Free/Premium, expiração e acesso negado sem entitlement usando contas descartáveis.
- Validar chave privada InfinitePay no ambiente e executar pagamento/estorno de teste somente com autorização expressa. Nenhum segredo foi lido, alterado ou exposto nesta auditoria.
- Informar dados legais e canais oficiais para completar Termos/Privacidade; revisar regras de cancelamento e reembolso antes de vendas.
- Decidir se deseja migrar o Supabase para Pro para habilitar a proteção nativa contra senhas vazadas. Não foi feito upgrade nem criado custo.

**Conclusão:** força-tarefa de código e publicação concluída e aprovada. A homologação operacional completa e a liberação comercial permanecem condicionadas aos testes reais e às ações do titular acima. Não declarar o sistema 100% pronto para venda antes dessas etapas.
