# Matriz de testes de regressão — RP Design de Cílios

## Acesso profissional (crítico)
- [ ] CTA profissional visível no carregamento inicial em celular e desktop.
- [ ] Clique no CTA abre o fluxo correto sem depender de parâmetro secreto na URL.
- [ ] Primeiro acesso sem configuração apresenta instruções de ativação inequívocas.
- [ ] Palavra-chave válida permite prosseguir para criação da passkey.
- [ ] Palavra-chave inválida retorna mensagem específica e não altera credenciais.
- [ ] Código de ativação inválido é identificado separadamente da palavra-chave.
- [ ] Código de ativação usado/expirado é identificado separadamente.
- [ ] Cadastro de passkey concluído cria sessão e abre painel.
- [ ] Aparelho autorizado consegue autenticar novamente.
- [ ] Sessão expirada solicita autenticação novamente sem loop.
- [ ] Falha de biometria/cancelamento não apaga credenciais.
- [ ] Nenhuma palavra-chave, PIN, código ou token aparece no console/logs.
- [ ] Limite de tentativas é respeitado e explicado ao usuário.

## Painel e dados
- [ ] Dashboard carrega com sessão válida.
- [ ] Sessão inválida não expõe agenda, clientes ou financeiro.
- [ ] Logout invalida a sessão.
- [ ] Agenda, serviços, clientes, financeiro e galeria continuam funcionando.

## Publicação e cache
- [ ] Arquivo publicado corresponde ao commit esperado.
- [ ] Versão do app.js no HTML é atualizada quando necessário.
- [ ] Service worker não mantém HTML/JS antigo.
- [ ] Teste em Android real após publicação.

## Resultado de cada execução
Registrar data/hora, commit, dispositivo/navegador, passos, resultado esperado, resultado real e evidência sem dados sensíveis.


## Execução 2026-12-30 — autenticação por palavra-chave
- [x] Ação de validação de palavra-chave adicionada na Edge Function v12.
- [x] Limite de tentativas aplicado no servidor.
- [x] Hash e salt armazenados no banco; segredo não gravado em texto aberto.
- [x] Interface alterada para um único campo de palavra-chave.
- [x] Botão de acesso deixou de chamar fluxo de passkey.
- [ ] Publicação GitHub Pages confirmada.
- [ ] Teste real com palavra-chave correta no Android da Rebeca.
- [ ] Teste real com palavra-chave incorreta.
- [ ] Confirmar que sessão salva mantém acesso sem redigitar no mesmo aparelho.
- [ ] Confirmar comportamento após expiração da sessão.


### Homologação em produção — 2026-12-30
- [x] GitHub Actions de publicação concluída com sucesso no commit `3fffcd13ffd23b63cfd8e76b1a160b41698cf789`.
- [x] Página pública carrega sem erro.
- [x] Botão de acesso profissional visível e clicável.
- [x] Modal mostra somente palavra-chave, Entrar e Cancelar.
- [x] Palavra-chave correta validada no servidor e painel aberto com sucesso.
- [ ] Palavra-chave incorreta deve ser rejeitada (não executado por indisponibilidade de sessão de navegador para novo teste).
- [ ] Teste físico no Android da Rebeca.
- [ ] Confirmar novamente sessão lembrada no aparelho da Rebeca e comportamento após expiração.
