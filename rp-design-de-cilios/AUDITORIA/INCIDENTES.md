# Registro de incidentes — RP Design de Cílios

## RP-AUTH-001 — Palavra-chave / primeiro acesso profissional
- **Aberto em:** 2026-12-30
- **Severidade:** Crítica — bloqueia acesso profissional.
- **Sintoma relatado:** a palavra-chave não permite concluir o acesso ao painel.
- **Evidência de servidor consultada:** função `rp-owner-passkey`, versão 11, ativa.
- **Eventos observados:** respostas HTTP 428 em chamadas POST (configuração inicial exigida), 404 em chamadas POST (nenhuma credencial passkey cadastrada/encontrada) e 400 em outra tentativa.
- **Causa raiz:** ainda não confirmada. Os eventos provam que o fluxo de primeiro cadastro/autorização não concluiu; não provam que a palavra-chave digitada está incorreta.
- **Pontos de código identificados:** `collectSecret()`, `registerThisDevice()`, `passkeyCall()`, `openProfessional()`; função de servidor `rp-owner-passkey`.
- **Risco:** repetir tentativas sem entender o estado do cadastro pode aumentar bloqueio por limite de tentativas.
- **Correção:** em investigação; não marcar como resolvido.
- **Testes:** pendentes até confirmar o estado do cadastro e executar o fluxo completo em aparelho real.
- **Regra preventiva:** distinguir explicitamente erro de palavra-chave (401), configuração inicial pendente (428), aparelho não autorizado (404) e falha de autenticação; nunca apresentar todos como “palavra-chave incorreta”.

### Evidências técnicas
- A função de servidor exige uma configuração inicial quando ainda não existe registro em `rp_owner_access_secret`: código de ativação de uso único e PIN de 6–12 dígitos são exigidos junto à criação da palavra-chave.
- Após validar a palavra-chave, o aparelho precisa concluir o cadastro de passkey antes de receber sessão.
- A aplicação não deve registrar o conteúdo da palavra-chave, código de ativação, PIN ou token.
