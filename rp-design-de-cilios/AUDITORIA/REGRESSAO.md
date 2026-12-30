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
