# PORTELLA EVOLUTION 360 — Supabase

## Projeto
- Nome: PORTELLA EVOLUTION 360
- Região: São Paulo (sa-east-1)
- Project ref: `lauykczmfucznhbjxhvg`
- API URL: `https://lauykczmfucznhbjxhvg.supabase.co`
- A chave publishable é pública por natureza e só deve ser usada com RLS ativo. Nenhuma service-role key deve ser incluída no frontend ou no GitHub.

## Estrutura inicial aplicada
- `profiles`: perfil de cada conta, com chave primária vinculada a `auth.users.id`.
- `user_records`: armazenamento flexível de registros por usuário, com unicidade por proprietário, módulo e chave.
- `athlete-private`: bucket privado para fotos e documentos, limite de 10 MiB, com políticas por pasta de usuário.
- Trigger cria o perfil básico quando uma conta é criada.

## Segurança
RLS está habilitado em ambas as tabelas públicas. As políticas permitem que uma conta leia, crie, altere ou exclua apenas os registros cujo proprietário seja seu próprio `auth.uid()`. O bucket é privado; as políticas exigem que o primeiro segmento do caminho do arquivo seja o UUID autenticado.

Não confiar em identificadores de proprietário enviados pelo navegador. O frontend deve usar o usuário autenticado e as políticas RLS como barreira real. Não conceder acesso de professor/admin sem um modelo de papéis e autorização separado, validado no servidor.

## Estado de implementação
- Banco e políticas iniciais aplicados e verificados por consulta ao catálogo.
- Ainda não há autenticação conectada ao frontend.
- Ainda não há sincronização dos módulos/localStorage.
- Ainda não foi executado teste negativo com duas contas reais.
- A migração de dados locais deve ser explícita, com prévia/consentimento do titular e backup. Nunca importar automaticamente dados de um navegador compartilhado para uma conta recém-criada.
- A foto do perfil deve ser transferida para o bucket privado, não mantida como base64 no banco.

## Próximas etapas
1. Integrar cadastro, login, recuperação de senha e logout.
2. Implementar sincronização com estratégia de conflito e migração explícita.
3. Migrar fotos e certificados para Storage privado.
4. Implementar papéis aluno/professor/administrador com permissões testadas.
5. Testar isolamento com duas contas independentes e validar PWA em Android e desktop.
