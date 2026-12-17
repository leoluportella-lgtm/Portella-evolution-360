# PORTELLA EVOLUTION 360

Plataforma web responsiva para apoiar a jornada de praticantes de Jiu-Jitsu.

## Primeira versão publicada no repositório

- Visão geral com indicadores pessoais.
- Registro de treinos (data, Gi/No-Gi, professor, resumo e percepção do treino).
- TATAME MEMORY 360: biblioteca pessoal de técnicas, categorias, anotações e links de referência.
- Agenda pessoal de treinos e compromissos.
- Estrutura inicial do SOCIAL DO TATAME 360.\n- Perfil do atleta com dados esportivos e objetivos.\n- Controle de presenças e frequência.\n- Histórico de graduações e graus.\n- Histórico de competições e resultados.\n- Financeiro pessoal do atleta (custos e pendências).\n- Relatórios pessoais de treinos, presença e custos.
- Interface em português, responsiva, com identidade visual azul-marinho, branco e dourado.
- Base PWA: manifesto, ícone e service worker para instalação e cache do aplicativo.

## Como executar

Abra o endereço publicado do projeto em um navegador moderno. Para testar localmente, sirva esta pasta por um servidor HTTP (não abra apenas o arquivo por `file://`), pois o service worker exige HTTP/HTTPS.

## Instalação no Android

Depois que o site estiver hospedado em HTTPS, abra-o no Chrome, use o menu ⋮ e escolha **Instalar app** ou **Adicionar à tela inicial** (o texto pode variar).

## Estado atual e próximos passos

Esta é a primeira entrega funcional de interface e armazenamento local. Os registros ficam no navegador e no dispositivo em que foram criados. Ainda não há autenticação, banco de dados em nuvem, sincronização entre aparelhos, perfis de academia, mural social ativo, notificações push ou pagamentos.

Próximas etapas recomendadas:
1. Publicar com HTTPS (GitHub Pages ou hospedagem equivalente).
2. Testar em Android, tablet e computador e corrigir eventuais problemas.
3. Definir autenticação e banco de dados para sincronização segura entre dispositivos.
4. Implementar gestão da academia, presença, perfis e permissões.
5. Construir o SOCIAL DO TATAME 360 com moderação e controles de privacidade.

## Privacidade

Os dados desta versão são armazenados no armazenamento local do navegador. Limpar os dados do navegador pode apagar os registros. Não use esta versão para armazenar informações sensíveis.


### Graduação infantil e adulta
- Visualização ilustrada das faixas com cores correspondentes.
- Cadastro de categoria infantil ou adulto, faixa, graus, data e professor responsável.
- Histórico de graduação e destaque da graduação atual.
- Sequências configuradas como referência; validação final conforme federação e professor da equipe.
