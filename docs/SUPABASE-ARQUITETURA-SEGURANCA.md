# PORTELLA EVOLUTION 360 — Supabase

## Projeto
- Nome: PORTELLA EVOLUTION 360
- Região: São Paulo (sa-east-1)
- Project ref: `lauykczmfucznhbjxhvg`
- API URL: `https://lauykczmfucznhbjxhvg.supabase.co`
- O frontend usa apenas a publishable key pública. Nenhuma service-role key pode ser incluída no frontend ou no GitHub.

## Estrutura
- `profiles`: perfil vinculado a `auth.users.id`.
- `user_records`: registros JSON por proprietário, módulo e chave.
- `athlete-private`: bucket privado para fotos e documentos, limite 10 MiB.
- Trigger cria perfil básico quando uma conta é criada.

## Segurança
- RLS ativo em `profiles` e `user_records`.
- Políticas verificam `auth.uid()` para leitura, criação, alteração e exclusão.
- Bucket privado com políticas que exigem o UUID autenticado como primeira pasta.
- `set_updated_at` usa search_path fixo.
- Execução direta de `handle_new_user` foi revogada para PUBLIC, anon e authenticated; a função permanece usada pelo trigger.
- Security Advisors foi consultado após a correção e retornou zero alertas.

## Frontend em implementação
- SDK `@supabase/supabase-js` fixado em 2.120.1.
- Cadastro por e-mail/senha, login, recuperação de senha e logout implementados na branch de trabalho.
- O estado local `pe360_*` é isolado por UUID do usuário.
- Registros locais em JSON são sincronizados em `user_records`.
- Atualizações remotas são recebidas por Realtime.
- Dados antigos não são importados automaticamente: o titular deve confirmar a importação neste dispositivo.
- A foto do perfil é enviada como JPEG redimensionado ao bucket privado `athlete-private`, no caminho `<UUID>/profile/avatar.jpg`.
- O caminho da foto é salvo em `profiles.avatar_path`; o download usa URL assinada temporária.
- A cópia local é preservada para funcionamento imediato; fotos antigas locais são enviadas à nuvem quando a conta ainda não tem `avatar_path`.

## Limitações e testes pendentes
- Site URL e Redirect URLs precisam ser configurados para o endereço final do GitHub Pages no painel Supabase.
- Cadastro, confirmação por e-mail, login e recuperação precisam de teste ponta a ponta com caixa de e-mail real.
- Não foi executado teste de navegador ponta a ponta nem teste negativo com duas contas reais.
- Se o carregamento do CDN falhar, o login não abre; autenticação e sincronização exigem conexão.
- A importação do legado é por consentimento e não apaga a cópia antiga do aparelho.
- A integração de foto foi implementada na branch de desenvolvimento, mas ainda depende de teste real no navegador com upload, download em outro aparelho e remoção.
- O módulo Social continua com persistência local/rascunhos; não está convertido em feed multiusuário.

## Próximas etapas
1. Configurar Site URL e Redirect URLs.
2. Validar cadastro, confirmação por e-mail, login e recuperação.
3. Testar upload, download e remoção da foto no Storage privado.
4. Testar isolamento com duas contas e dois dispositivos.
5. Definir papéis professor/administrador antes de liberar recursos administrativos.
