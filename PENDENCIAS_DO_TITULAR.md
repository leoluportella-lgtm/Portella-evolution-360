# Pendências que dependem do titular — PORTELLA EVOLUTION 360

Este documento separa as ações que exigem acesso, decisão ou validação do titular. Não ativar vendas nem cobranças até a conclusão e aprovação expressa.

## 1. InfinitePay — credencial privada
- Entrar na conta InfinitePay e gerar a API Key de integração.
- No Supabase, abrir o projeto `lauykczmfucznhbjxhvg`, acessar Edge Functions / Secrets e cadastrar:
  - Nome: `INFINITEPAY_API_KEY`
  - Valor: a chave gerada na InfinitePay.
- Nunca enviar a chave por WhatsApp, e-mail aberto, GitHub ou conversa do ChatGPT.
- Confirmar apenas que o segredo foi cadastrado; não compartilhar o valor.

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
Após a publicação da versão mais recente:
- Abrir o app no Android e atualizar a página; se estiver instalado como PWA, fechar e abrir novamente para receber o novo cache.
- Entrar com a mesma conta já utilizada no projeto.
- Registrar um treino e uma técnica; confirmar que aparecem em outro dispositivo com a mesma conta.
- Alterar e excluir um registro; confirmar que a mudança e a exclusão sincronizam.
- Enviar foto do atleta e foto do professor; verificar se aparecem após sair e entrar novamente.
- Confirmar que a conta Free não abre os módulos Premium.
- Confirmar que uma conta Premium de teste abre os módulos apenas durante a validade.
- Testar exportação JSON e exclusão de uma conta descartável. Não usar a conta principal para o teste de exclusão.

## 4. Aprovação de teste de pagamento
- Nenhum pagamento real foi executado.
- InfinitePay não oferece ambiente sandbox para este fluxo.
- Quando a credencial estiver configurada e os demais bloqueadores forem resolvidos, decidir expressamente se autoriza um teste real de baixo valor (por exemplo, R$ 1,00) e o respectivo reembolso.
- Não ativar o catálogo, checkout ou cobranças antes dessa autorização.

## 5. Escopo de idade
- O cadastro atual é restrito a maiores de 18 anos.
- Se o produto for atender atletas menores de idade, será necessário aprovar e implementar fluxo de responsável legal, consentimentos específicos e salvaguardas próprias antes de cadastrar menores.

## Estado atual
- Preços aprovados: R$ 19,90 por 30 dias no lançamento; R$ 29,90 por 30 dias depois da validação.
- Planos e cobranças continuam inativos.
- Não compartilhar segredos nem dados pessoais neste arquivo.
