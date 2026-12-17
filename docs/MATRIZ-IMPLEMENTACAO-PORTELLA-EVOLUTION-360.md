# PORTELLA EVOLUTION 360 — Matriz de implementação

Atualizado em 17/12/2026. A proposta estratégica original é a referência do produto. Esta matriz diferencia funcionalidades que já funcionam localmente de recursos que dependem de infraestrutura compartilhada.

| Módulo original | Situação nesta versão |
|---|---|
| 01 — Meu DNA de Jiu-Jitsu | Parcial: perfil, foto, academia, professor, faixa, graus, peso, modalidade e objetivos. Ainda faltam primeira aula, estilo de luta e cálculo confiável do tempo de prática. |
| 02 — Mapa de Evolução Técnica | Implementado localmente: categorias e cinco níveis de domínio. Posições adicionadas no Diário de Aula podem ser incluídas automaticamente. |
| 03 — Diário Inteligente de Treinamento | Parcial: data, modalidade, professor, resumo, sensação, duração e rolas. Ditado por voz disponível quando suportado pelo navegador. Faltam áudio anexado, histórico detalhado de cada rola e análises completas. |
| 04 — TATAME MEMORY 360 | Parcial: técnicas, detalhes, professor, status de aprendizagem e vários links. O Diário de Aula pode alimentar a biblioteca. Faltam fotos/vídeos próprios com armazenamento gerenciado, tags avançadas e revisão espaçada automatizada. |
| 05 — Preparação Física 360 | Implementado como diário local de testes e resultados. Não prescreve treino nem substitui profissional. |
| 06 — Competitor Mode | Parcial: dossiê de lutas, adversário opcional, placar, vantagens, punições, técnicas decisivas e aprendizados. Falta calendário externo de campeonatos e regras configuráveis por federação/evento. |
| 07 — Hall of Champions 360 | Implementado localmente: medalhas, participações, certificados, colocação, categoria, local, links e história da conquista. |
| 08 — Jornada das Faixas 360 | Parcial: faixas, graus, histórico e distinção infantil/adulto. Validação oficial ainda depende de professor autenticado. |
| 09 — Saúde e Recuperação | Implementado como check-in pessoal de sono, disposição, fadiga, hidratação, descanso e desconfortos relatados. Sem diagnóstico ou prescrição. |
| 10 — Mentalidade de Campeão | Implementado localmente: metas, reflexões, tipo e status. |
| 11 — IA Sensei | Parcial: consultas locais determinísticas sobre registros existentes. Não é ainda IA conversacional conectada a um modelo. |
| 12 — Biblioteca de Conhecimento | Implementado localmente com categorias, autor, notas e links externos. |
| 13 — Meu Caminho até a Faixa-Preta | Parcial: linha do tempo baseada em registros datados e marcos manuais. Livro digital/PDF ainda não construído. |
| 14 — Social do Tatame | Parcial: mural, comunidades, parceiros, encontros, avisos e rascunhos locais. Não há publicação, mensagens ou grupos compartilhados entre contas reais. |
| 15 — Desafios 360 | Implementado localmente com metas, prazos e progresso manual. |
| 16 — Minha Academia Financeira | Parcial: cadastro de mensalidades, pagamentos, pendências, alertas internos para 5, 3 e 1 dia antes, no vencimento e após atraso; custos e custo médio. Push automático e recorrência ainda faltam. |
| 17 — Meu Professor | Parcial: registro local de feedback e orientações. Painel de professor, avaliação compartilhada e validação oficial exigem autenticação e permissões. |

## Recursos transversais

- Evolution Analytics 360, Meu Desempenho 360, Relatório Mensal e Meu Custo por Treino já existem em versão local.
- Aulas registradas no Diário podem alimentar o Tatame Memory e o Mapa Técnico.
- Ditado por voz foi adicionado aos campos de texto quando o navegador oferece reconhecimento de fala em português.
- PWA e cache foram atualizados para incluir os módulos complementares.
- Identidade visual azul-marinho, branco e dourado preservada.

## Pendências de infraestrutura — não simular como concluídas

A versão publicada continua estática e usa armazenamento local. Para oferecer uma plataforma multiusuário real, será necessário escolher e implementar uma infraestrutura compatível com a decisão do proprietário do produto, incluindo:

1. Autenticação real, contas, recuperação de senha e sessões.
2. Banco de dados remoto com isolamento de dados por usuário e regras de autorização.
3. Sincronização e backup em nuvem entre celular, tablet e computador.
4. Armazenamento protegido para fotos, vídeos e certificados.
5. Social multiusuário, mensagens, moderação, bloqueio e denúncias com efeitos reais.
6. Papéis e permissões de aluno, responsável, professor e administrador.
7. IA Sensei conectada com acesso limitado aos dados autorizados do próprio aluno.
8. Notificações push, lembretes programados e pagamentos/assinaturas FREE e PRO.
9. Consentimento e proteção reforçada para menores, LGPD e controles de privacidade.
10. Testes automatizados, testes em Android/tablet/computador e validação de acessibilidade.

Não apresentar recursos locais como sincronização, autenticação, mensagens enviadas ou validação oficial. Antes de alterações estruturais, criar uma branch de backup e preservar as telas e módulos existentes.
