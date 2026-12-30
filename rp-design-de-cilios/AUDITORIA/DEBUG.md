# Padrão de Debug Seguro

## Identificadores de etapa
Usar códigos estáveis no cliente e no servidor:
- AUTH-OPEN: botão acionado
- AUTH-SESSION: tentativa de reaproveitar sessão
- AUTH-OPTIONS: buscar desafio de autenticação
- AUTH-SECRET: enviar palavra-chave (nunca registrar seu valor)
- AUTH-SETUP: primeiro cadastro/ativação
- AUTH-PASSKEY-CREATE: criação da credencial no dispositivo
- AUTH-PASSKEY-VERIFY: confirmação da credencial
- AUTH-DASHBOARD: carregar painel

## Campos permitidos
- código da etapa;
- data/hora;
- status HTTP;
- duração;
- mensagem de erro sanitizada;
- versão do aplicativo e do endpoint;
- identificador de correlação aleatório.

## Campos proibidos
- palavra-chave ou trecho dela;
- PIN;
- código de ativação;
- token de sessão;
- credencial WebAuthn completa;
- nome, telefone, agenda ou dados financeiros de clientes.

## Diagnóstico por status
- 400: entrada/ação inválida ou erro de validação; inspecionar mensagem sanitizada.
- 401: palavra-chave/código/credencial não validado; não presumir qual campo sem a mensagem específica.
- 404: credencial de aparelho não encontrada ou recurso ausente; verificar se primeiro cadastro foi concluído.
- 428: configuração inicial ainda necessária; orientar ativação, não pedir para trocar a palavra-chave.
- 429: limite de tentativas; interromper tentativas e aguardar o prazo informado.
- 5xx: falha de serviço; consultar logs do endpoint.

## Procedimento
1. Reproduzir uma vez, sem tentativas repetidas.
2. Registrar horário aproximado e etapa, sem segredos.
3. Consultar logs do endpoint e estado cadastral.
4. Confirmar a causa antes de alterar dados.
5. Corrigir e executar a matriz de regressão.
