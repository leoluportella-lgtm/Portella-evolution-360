# PORTELLA EVOLUTION 360

Plataforma web responsiva para apoiar a jornada de praticantes de Jiu-Jitsu.

## Módulos disponíveis nesta versão

- Visão geral e indicadores pessoais.
- Meu DNA / Perfil do atleta, fotografia, faixa e graus ilustrados.
- Diário de treinos, presenças e agenda, com registro de duração e quantidade de rolas.
- Ditado por voz opcional nos campos de texto, quando suportado pelo navegador.
- TATAME MEMORY 360: biblioteca pessoal de técnicas, anotações, status de aprendizagem e múltiplos links de vídeo.
- Mapa de Evolução Técnica: categorias e cinco níveis de domínio.
- Preparação Física 360: registros pessoais de testes e capacidades físicas.
- Saúde e Recuperação: check-ins de sono, disposição, fadiga, hidratação e descanso.
- Mentalidade de Campeão: metas e reflexões.
- IA Sensei local: consultas determinísticas sobre os registros existentes; não é ainda um modelo de IA conectado.
- Biblioteca de Conhecimento: referências e links organizados.
- Meu Caminho até a Faixa-Preta: linha do tempo de treinos, graduações, competições e marcos pessoais.
- Competitor Mode: dossiê de lutas, placar, vantagens, punições e aprendizados.
- Hall of Champions 360: medalhas, participações, certificados e histórias de conquistas.
- Desafios 360: metas pessoais e progresso.
- Meu Professor: registro de feedback e orientações.
- Graduações infantis e adultas, histórico de competições, financeiro esportivo e relatórios.
- Evolution Analytics 360, Meu Desempenho 360, Minha Academia Financeira e Meu Custo por Treino.
- Social do Tatame 360: mural, comunidades, parceiros, encontros, avisos e rascunhos de mensagens locais.
- Diário de Aula integrado: posições registradas na aula podem alimentar o Tatame Memory e o Mapa Técnico, evitando redigitação.

## Como executar

Abra o endereço publicado do projeto em um navegador moderno. Para testar localmente, sirva esta pasta por um servidor HTTP (não abra apenas o arquivo por `file://`), pois o service worker exige HTTP/HTTPS.

## Instalação no Android

Depois que o site estiver hospedado em HTTPS, abra-o no Chrome, use o menu ⋮ e escolha **Instalar app** ou **Adicionar à tela inicial** (o texto pode variar).

## Estado técnico e limites importantes

Esta branch de integração prepara a aplicação estática/PWA para autenticação Supabase, isolamento local por conta e sincronização remota dos registros JSON. A estrutura do banco, RLS e bucket privado já foram provisionados. O frontend de autenticação e sincronização está em validação e ainda não foi publicado em produção.

Ainda não estão concluídos:
1. Testes ponta a ponta de cadastro, confirmação de e-mail, login e recuperação.
2. Validação com duas contas reais e dois dispositivos para confirmar isolamento e sincronização.
3. Testar upload, download e remoção da foto de perfil no Storage privado (implementação nesta branch).
4. Social multiusuário real, mensagens entregues, grupos compartilhados e moderação central.
5. Conta autenticada de professor, validação remota de graduações e avaliação oficial.
6. IA Sensei conversacional conectada a um modelo e com acesso seguro aos dados do aluno.
7. Notificações push e lembretes fora do aplicativo.
8. Pagamentos, assinaturas FREE/PRO e gestão de permissões comerciais.
9. Armazenamento remoto de vídeos e certificados.

Esses recursos dependem de infraestrutura de servidor, autenticação, banco de dados e serviços externos. A autenticação e sincronização estão em implementação nesta branch; não devem ser consideradas prontas até os testes e a publicação. Os dados locais podem ser apagados se o usuário limpar os dados do navegador; exportação/backup local deve ser feita antes de trocar de aparelho.

## Privacidade e segurança

Na versão atualmente publicada em `main`, os dados permanecem no navegador e neste dispositivo. A integração Supabase desta branch está em validação e ainda não deve ser tratada como produção. O lançamento comercial deverá implementar LGPD, permissões por perfil, consentimento para menores, controle de compartilhamento e armazenamento seguro.

## Identidade visual

Azul-marinho, branco e dourado. Assinatura: **PORTELLA EVOLUTION 360 — BY PORTELLA JIU-JITSU**. Slogan: **Sua jornada. Sua evolução. Seu legado.**

## Histórico de preservação

Antes da ampliação dos módulos, foi criada a branch de segurança `backup/antes-modulos-originais-2026-12-17`. A branch anterior `backup/evolucao-2026-12-17` também foi preservada. Não remover nem substituir módulos existentes sem registrar a justificativa e criar backup prévio.
