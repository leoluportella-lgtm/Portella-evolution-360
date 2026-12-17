# Pendências que dependem do titular — PORTELLA EVOLUTION 360

Este documento separa apenas o que exige informação, decisão, acesso ou teste físico do titular. As tarefas técnicas seguem sendo executadas sem pedir confirmações a cada etapa. Vendas e cobranças permanecem desativadas.

## 1. InfinitePay — validação final da credencial e pagamento
- A API Key foi criada e o segredo INFINITEPAY_API_KEY aparece cadastrado no Supabase.
- A presença do nome do segredo não comprova que o valor esteja correto. O checkout agora exige essa chave no servidor para gerar links de pagamento único com validade de 24 horas; se estiver ausente ou inválida, a função falha fechada e não gera link. Não compartilhar a chave em conversas, GitHub, e-mail aberto ou mensagens.
- O catálogo está desativado: Atleta Premium tem R$ 19,90 configurados, mas permanece inativo; Academia/Professor está sem preço e inativo. O checkout exige plano ativo e, por isso, não gera links nem cobranças.
- Quando segurança, documentos e testes forem concluídos, será necessária autorização expressa para qualquer teste com pagamento real e eventual reembolso.
- O webhook foi corrigido: após confirmação independente por payment_check, a concessão de 30 dias é transacional e idempotente. Isso foi testado com pedido temporário e rollback, sem transação real.

## 2. Identificação legal e atendimento
Fornecer para publicação nos Termos e na Política de Privacidade:
- Nome civil ou razão social do responsável pelo serviço.
- CPF ou CNPJ aplicável.
- Endereço para notificações.
- E-mail oficial de suporte.
- Canal de privacidade / solicitações LGPD.
- Política comercial de cancelamento, arrependimento e reembolso, para revisão jurídica.

Não publicar documentos com campos pendentes e não abrir vendas antes da revisão.

## 3. Validação manual no aparelho
Depois de abrir a versão mais recente no Android:
- Fechar e reabrir o aplicativo/PWA ou atualizar a página para receber o cache novo.
- Entrar com a mesma conta já utilizada no projeto.
- Exportar um backup JSON e confirmar que o arquivo foi baixado.
- Em uma conta/dispositivo de teste, restaurar o backup da mesma conta e conferir registros e fotos.
- Criar duas contas descartáveis: com plano Academia de teste, enviar convite para a segunda conta, aceitar e depois revogar o vínculo; confirmar que a conta sem plano não consegue convidar.
- Registrar um treino e uma técnica; confirmar que aparecem em outro dispositivo com a mesma conta.
- Alterar e excluir um registro; confirmar que a mudança e a exclusão sincronizam.
- Enviar foto do atleta e foto do professor; verificar se aparecem após sair e entrar novamente.
- Confirmar que a conta Free não abre módulos Premium e que o acesso Premium respeita validade.

Não usar a conta principal para teste de exclusão. A restauração não importa entitlements nem pagamentos; esses dados são controlados no servidor.

## 4. Escopo de idade
- O cadastro atual é restrito a maiores de 18 anos.
- Se o produto for atender atletas menores de idade, será necessário aprovar e implementar fluxo de responsável legal, consentimentos específicos e salvaguardas próprias antes de cadastrar menores.

## 5. Decisões comerciais
- Preço de lançamento aprovado: R$ 19,90 por 30 dias.
- Preço planejado após validação: R$ 29,90 por 30 dias.
- Preço do plano Academia/Professor ainda não definido.
- Recorrência automática não está implementada; o Checkout Integrado da InfinitePay gera links avulsos, não cobranças recorrentes. Para recorrência, será necessário escolher outro provedor ou manter renovação manual.
- Não ativar catálogo, checkout ou cobranças sem autorização expressa.

## Estado atual
- A aplicação e as correções técnicas seguem em publicação contínua.
- O webhook de pagamento está implantado, mas não houve pagamento real.
- A proteção contra senhas vazadas continua indisponível na configuração/plano atual do Supabase; manter senha forte e não prometer proteção contra senhas comprometidas.
- A validação manual em aparelho, a identificação legal, o canal de suporte e a autorização para teste real de pagamento continuam sendo dependências externas.
- Nunca compartilhar segredos nem dados pessoais neste arquivo.
