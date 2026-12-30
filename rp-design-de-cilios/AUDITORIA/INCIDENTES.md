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


### Confirmação adicional — estado cadastral do banco (2026-12-30)
- `rp_owner_access_secret`: não existe registro para o estúdio (palavra-chave ainda não cadastrada).
- `rp_owner_passkeys`: zero aparelhos registrados.
- `rp_passkey_challenges`: zero desafios ativos no momento da consulta.
- `studio_access`: existe registro; código de ativação está pendente (hash presente) e PIN ainda não foi configurado.
- A função `rp_owner_setup` consome o código de ativação de uso único, grava o PIN e cria uma sessão temporária. O código original não pode ser recuperado em texto, pois somente seu hash está armazenado.
- **Conclusão confirmada:** o primeiro cadastro nunca foi concluído. A palavra-chave digitada não pode ser validada porque ainda não existe hash de palavra-chave cadastrado. É necessário usar o código de ativação pendente para concluir o primeiro cadastro ou, se o código anterior não estiver disponível, autorizar a emissão de um novo código que substituirá o anterior.
- **Próximo bloqueio real:** confirmar se o responsável ainda possui o código de ativação original. Não tentar adivinhar, não revelar hashes e não desativar a autenticação.


## RP-AUTH-002 — Simplificação para palavra-chave única
- **Data:** 2026-12-30
- **Decisão aprovada pelo responsável:** acesso profissional com uma palavra-chave; sem PIN e sem passkey na rotina.
- **Provisionamento:** hash PBKDF2-SHA256 com 310.000 iterações e salt aleatório gravado em `rp_owner_access_secret`; palavra-chave nunca registrada no repositório nem no log de auditoria.
- **Servidor:** Edge Function `rp-owner-passkey` versão 12 adicionou ação `auth-secret`, que valida a palavra-chave, aplica limite de tentativas e emite sessão de 30 dias.
- **Cliente:** `app.js` atualizado para solicitar palavra-chave e reutilizar sessão salva no mesmo aparelho; removido o caminho de passkey do botão de entrada.
- **Interface:** modal simplificado para um único campo de palavra-chave.
- **Verificações feitas:** arquivos atualizados no GitHub; ação `auth-secret` presente na função ativa v12; hash e salt existem no banco com comprimentos esperados; antigo caminho de cadastro passkey não é mais chamado pelo botão.
- **Ainda pendente:** confirmação de publicação do GitHub Pages e teste funcional no aparelho da Rebeca (senha correta, senha errada, sessão persistente e sessão expirada). Portanto, ainda não marcar como concluído em produção.


### Homologação de produção — 2026-12-30
- **Deploy:** GitHub Actions run `52803867265` concluído com sucesso no commit `3fffcd13ffd23b63cfd8e76b1a160b41698cf789`.
- **Interface publicada:** botão ENTRAR NO PAINEL encontrado; modal aberto e verificado com apenas o campo PALAVRA-CHAVE, botão ENTRAR e Cancelar; sem PIN, código de ativação, passkey ou texto residual do modal antigo.
- **Teste positivo de ponta a ponta:** palavra-chave correta aceita pelo servidor; painel profissional abriu sem erro. Nenhum dado pessoal ou financeiro foi inspecionado.
- **Persistência:** cliente armazena a sessão de 30 dias em localStorage após autenticação, conforme implementação; ainda não foi aguardada a expiração real.
- **Pendente:** teste negativo com palavra-chave incorreta e confirmação da experiência no aparelho físico da Rebeca. A homologação de produção está funcional, mas esses testes adicionais não devem ser marcados como executados.
