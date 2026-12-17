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
- Social do Tatame 360: mural multiusuário, reações, denúncias, encontros e mensagens privadas por identificador de conta; comunidades e perfis de parceiros permanecem locais.
- Diário de Aula integrado: posições registradas na aula podem alimentar o Tatame Memory e o Mapa Técnico, evitando redigitação.

## Página pública e documentos comerciais

- Página pública de apresentação: `vendas.html`.
- Documentos-base: `termos.html` e `privacidade.html`.
- Roteiro operacional para liberar vendas: `PRE_LAUNCH.md`.
- Os documentos ainda exigem identificação do responsável, canal de atendimento, prazos de retenção e revisão jurídica. A página pública informa que o checkout permanece bloqueado até a configuração de preço e duração.

## Como executar

Abra o endereço publicado do projeto em um navegador moderno. Para testar localmente, sirva esta pasta por um servidor HTTP (não abra apenas o arquivo por `file://`), pois o service worker exige HTTP/HTTPS.

## Instalação no Android

Depois que o site estiver hospedado em HTTPS, abra-o no Chrome, use o menu ⋮ e escolha **Instalar app** ou **Adicionar à tela inicial** (o texto pode variar).

## Estado técnico e limites importantes

Esta versão é uma aplicação web/PWA estática com Supabase Auth, persistência local e sincronização de registros autenticados em `user_records`. O código de autenticação e sincronização está implementado, mas a confiabilidade entre dispositivos ainda depende de testes funcionais com duas sessões reais.

### Implementado no código, pendente de validação funcional
- Cadastro e login por e-mail/senha com Supabase Auth.
- Sincronização dos registros `pe360_*` por usuário, protegida por RLS.
- Tratamento de exclusões sincronizadas por marcadores de exclusão e proteção para não sair da conta quando a sincronização falha.
- Checkout avulso InfinitePay com confirmação server-side do pagamento via `payment_check`.

### Ainda não disponível como serviço comercial completo
1. Recuperação de senha, exportação JSON e exclusão de conta com reautenticação implementadas no código; todos precisam de teste real com conta descartável e e-mail real antes do lançamento.
2. Testes reais de sincronização, conflitos, exclusões e restauração em dois ou mais dispositivos.
3. Assinatura recorrente automática, gestão de renovação e cobrança de inadimplência.
4. O webhook agora confirma o pagamento e grava o entitlement com prazo configurado; o aplicativo consulta o entitlement e bloqueia a navegação de módulos Premium. A aplicação ainda é uma barreira de interface, não um controle server-side de dados.
5. Planos comerciais configurados: os valores do catálogo permanecem sem preço e o checkout não deve criar cobranças até a decisão comercial.
6. Social online parcial: mural, reações, denúncias, encontros e mensagens privadas estão conectados ao banco com RLS; comunidades, diretório de atletas, convites, grupos, bloqueios e painel de moderação central ainda não estão concluídos. O destinatário de mensagem precisa ser informado pelo UUID da conta.
7. Conta autenticada de professor, vínculo de alunos e validação remota de graduações.
8. IA Sensei conversacional conectada a um modelo; a versão atual é determinística e local.
9. Notificações push e lembretes fora do aplicativo.
10. Bucket privado de mídia com políticas por usuário já criado; upload, visualização com URL assinada, gestão de arquivos e migração das fotos locais ainda precisam ser integrados.

Não anunciar recursos como assinatura recorrente, comunidade online, IA conversacional ou liberação Premium automática antes da implementação e dos testes correspondentes.

Os dados locais podem ser apagados se o usuário limpar os dados do navegador. Faça backup antes de trocar de aparelho. A sincronização em nuvem reduz esse risco, mas não substitui uma rotina validada de backup e restauração. O algoritmo atual ainda precisa de resolução robusta de conflitos para alterações simultâneas; listas genéricas não devem ser tratadas como merge sem perda.

## Privacidade e segurança

Os registros em nuvem são separados por usuário por meio de políticas RLS. Dados pessoais, fotografias, informações de saúde e dados de menores exigem consentimento, minimização, retenção controlada, exportação e exclusão conforme a LGPD. Não use a versão atual para armazenar informações sensíveis de terceiros nem para administrar dados de crianças sem os controles legais e técnicos adequados.

## Identidade visual

Azul-marinho, branco e dourado. Assinatura: **PORTELLA EVOLUTION 360 — BY PORTELLA JIU-JITSU**. Slogan: **Sua jornada. Sua evolução. Seu legado.**

## Histórico de preservação

Antes da ampliação dos módulos, foi criada a branch de segurança `backup/antes-modulos-originais-2026-12-17`. A branch anterior `backup/evolucao-2026-12-17` também foi preservada. Não remover nem substituir módulos existentes sem registrar a justificativa e criar backup prévio.
