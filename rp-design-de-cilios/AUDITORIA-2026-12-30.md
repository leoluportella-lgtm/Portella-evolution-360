# RP Design de Cílios — Auditoria e Homologação
Data: 30/12/2026

## Publicação
- URL: https://leoluportella-lgtm.github.io/Portella-evolution-360/rp-design-de-cilios/
- Repositório: leoluportella-lgtm/Portella-evolution-360
- Backend Supabase: kgcqnaxqrmljvsjjqhtb (sa-east-1)
- Workflow GitHub Pages #476: concluído com sucesso.
- Edge Function rp-owner-login: ACTIVE v1; PIN validado no servidor.
- Edge Function rp-design-de-cilios: ACTIVE v16 (endpoint legado/redirecionador).

## Correções entregues
- Removido handler de configuração inicial que apontava para botão inexistente.
- Edição de serviços com formulário inline e validação.
- Edição de detalhes do atendimento: valor combinado, observação da cliente e nota profissional.
- Financeiro mostra valores pendentes por atendimento, abatendo recebimentos já registrados.
- Galeria aceita foto do aparelho: redimensiona para até 1200 px e converte para WebP; limite 1,5 MB; também aceita URL HTTPS.
- RPCs protegidas por token para editar atendimento e publicar foto.
- Login profissional usa Edge Function com limite de tentativas por hash de IP (bloqueio temporário após 8 falhas).
- RPC de login não aceita mais chamadas pelo papel anon.
- Retrato original da Rebeca continua incorporado no cabeçalho; navegador confirmou imagem carregada.

## Testes executados
- JavaScript: sintaxe válida.
- Workflow #476: validação de módulos, homologação estática PWA/mídia/segurança e publicação passaram.
- Página publicada: HTTP 200.
- Perfil público, serviços e galeria: HTTP 200.
- Manifesto PWA e service worker: HTTP 200.
- Teste móvel 390 px: documento 375 px; sem overflow horizontal.
- Browser smoke test: nenhum erro JavaScript.
- PIN de teste inválido retornou 401; RPC de login direto como anon também foi negado (401); perfil público permaneceu disponível.
- Migração SQL de edição de atendimento e upload de galeria aplicada.

## Estado real dos dados comerciais
No momento da auditoria: 0 serviços, 0 dias de expediente, 0 agendamentos e 0 fotos na galeria. Não foram criados dados fictícios.
A Rebeca deve cadastrar no painel serviços, duração, preço se definido, WhatsApp e expediente. Isso é configuração de negócio, não defeito técnico.

## Pendências externas / limitações
1. Login válido e teste operacional completo no Android: requer a própria Rebeca inserir o PIN no aparelho dela; não usamos nem expusemos credenciais pessoais.
2. Web Push em segundo plano: o service worker já recebe eventos push, mas falta provisionar a chave VAPID privada de forma segura e configurar o disparo server-side. Até isso existir, alertas dependem do painel aberto e da permissão do navegador.
3. Homologação de reserva real: requer serviço e expediente reais cadastrados; nenhum agendamento foi criado durante a auditoria.
4. Teste de foto real: interface e RPC implementados, mas nenhuma foto de trabalho foi publicada sem aprovação da profissional.

## Segurança
- PIN armazenado com bcrypt.
- Sessões usam tokens aleatórios, guardados como hash e com expiração.
- Logout revoga a sessão.
- RPCs de gestão verificam token de sessão.
- RPC de login restrita a service_role e acessível ao cliente somente pelo endpoint Edge com rate limit.
- Avisos SECURITY DEFINER restantes decorrem de RPCs públicas intencionais (perfil/serviços/horários e solicitação de reserva) e operações administrativas protegidas por token. Não revogar anon em bloco: isso quebraria agendamento e painel.

## Política do produto
- Não criar preço, expediente, serviço, foto ou reserva fictícios.
- Sem gateway de pagamento, cobranças automáticas ou serviços pagos.
- Rebeca é a única profissional do aplicativo.
- Serviço divulgado: tufinhos de cílios.


## Atualização após separação do acesso da cliente — 30/12/2026
- Criada a rota pública exclusiva para clientes: https://leoluportella-lgtm.github.io/Portella-evolution-360/rp-design-de-cilios/cliente.html
- A página de cliente reutiliza os mesmos componentes de agendamento, consulta de pedido, galeria e contato, mas oculta completamente a seção profissional, o painel administrativo e o cartão/QR de divulgação interna.
- A rota profissional original permanece inalterada: https://leoluportella-lgtm.github.io/Portella-evolution-360/rp-design-de-cilios/
- Commit da nova rota: 553bd5966b94f37ec6a9fd9341633e3d7b32d712.
- GitHub Actions workflow #542: concluído com sucesso.
- Verificação direta do banco após a atualização: 1 serviço ativo (Aplicação de tufinhos, 60 min), 7 dias habilitados, agendamentos ativos no histórico: 1 pendente, agendamentos aceitos: true; galeria publicada: 0 fotos.
- A consulta de disponibilidade para 31/12/2026 retornou horários disponíveis. Um pedido pendente antigo tinha retenção temporária já expirada; não foi criado nem alterado nenhum agendamento durante esta verificação.
- Próximo teste manual: abrir a rota cliente no celular e confirmar que não aparece “Área profissional” nem “Entrar no painel”; depois verificar se serviço e horários carregam. Não finalizar uma solicitação real sem autorização.
- Limitação: o endpoint de publicação está ativo, mas a verificação HTTP externa do Pages ainda não pôde ser concluída nesta sessão; o workflow do Pages, entretanto, terminou com sucesso.


## Correção da experiência da cliente — 30/12/2026 (versão simplificada)
- A rota `cliente.html` foi reconstruída como interface independente; deixou de reutilizar o painel profissional e suas abas.
- A cliente vê somente solicitação de agendamento, acompanhamento do pedido e Atlas (ajuda guiada).
- O único serviço exibido é Aplicação de tufinhos; o sistema identifica o serviço ativo automaticamente via `get_public_services`, sem seletor ou botão de carregar serviço.
- A cliente informa nome, WhatsApp, dia desejado e tamanhos dos tufinhos (8 a 20 mm, até 8 opções). Não escolhe horário. O sistema consulta a disponibilidade do dia e usa internamente o primeiro slot disponível para criar o pedido, com observação explícita para a Rebeca combinar o horário pelo WhatsApp.
- Após o envio, número, código de consulta, dia e tamanhos ficam salvos no aparelho da cliente; o painel profissional consulta o mesmo registro no Supabase. A consulta do pedido é automática no retorno ao aparelho.
- Atlas nesta versão oferece orientação guiada sobre agendamento, tamanhos e confirmação. Não há integração com modelo de IA no repositório; não apresentar esta ajuda guiada como chat de IA generativa até existir endpoint seguro.
- A página e o novo script foram buscados externamente após a publicação e o conteúdo retornado mostrou apenas agendamento, acompanhamento e Atlas, sem abas, seletor de serviço ou seletor de horário.
- GitHub Actions run #550: publicação concluída com sucesso; validações JavaScript e homologação estática concluídas. Foi adicionada validação `node --check rp-design-de-cilios/cliente-app.js` ao workflow para impedir regressão de sintaxe no script público.
- Ainda pendente: teste operacional ponta a ponta com uma solicitação real controlada e confirmação de que o registro aparece no painel profissional e a Rebeca recebe alerta. O sistema usa o mesmo backend; notificação em segundo plano depende das permissões/configuração do navegador e não foi comprovada neste deploy.


## Correção de agenda e biblioteca — 30/12/2026
- Migração appointment_archive_and_soft_delete aplicada ao Supabase kgcqnaxqrmljvsjjqhtb: adicionada coluna appointments.deleted_at e RPC rp_owner_delete_appointment, protegida por token de sessão profissional. A exclusão pela interface é lógica: retira o agendamento da agenda e preserva o registro e vínculos financeiros para auditoria.
- RPC rp_owner_dashboard atualizada: a agenda inicial retorna somente agendamentos não excluídos com status pendente ou confirmado; atendimentos concluídos são retornados separadamente em completed_appointments; cancelados, expirados e não comparecimentos em cancelled_appointments.
- Consulta da área da cliente atualizada para não exibir agendamentos excluídos.
- Painel profissional recebeu botão Excluir com confirmação e nova aba Biblioteca, separando serviços realizados dos cancelados/expirados.
- A função de atualização de status foi verificada: faz cast explícito para public.appointment_status, corrigindo o erro de tipo observado na captura de tela.
- Alerta de novo pedido atualizado para falar “Cílios! Cílios! Novo agendamento!” usando voz pt-BR disponível no navegador, com fallback para sinal sonoro.
- Commits de código: app.js 7e12a97882449afaed718213aff716f98c623857, index.html 231b621bc96ac1cd76ba2e038d30daabe3edcc80, voz 93db2e178400556bcebf05e3d2d9ddcd35b26902.
- Validação confirmada no banco: coluna deleted_at existe e as RPCs de dashboard, atualização e exclusão estão presentes.
- Pendente de homologação: teste real no painel autenticado para concluir, cancelar e excluir; confirmar que a agenda inicial atualiza e que os registros aparecem na Biblioteca. Não foram alterados ou apagados os dois registros existentes.
