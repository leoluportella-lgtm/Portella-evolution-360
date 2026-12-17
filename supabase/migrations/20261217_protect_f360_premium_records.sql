-- Protect all Financeiro 360 namespace keys as Premium records.
drop policy if exists user_records_select_own on public.user_records;
create policy user_records_select_own on public.user_records for select to authenticated
using (owner_id=(select auth.uid()) and record_key not in ('pe360_mapa_tecnico','pe360_preparacao_fisica','pe360_recuperacao','pe360_mentalidade','pe360_biblioteca','pe360_marcos_jornada','pe360_desafios','pe360_lutas','pe360_hall_conquistas','pe360_diario_aulas','pe360_academia_mensalidades','pe360_financeiro','pe360_competicoes') and record_key not like 'pe360_f360_%');
drop policy if exists user_records_insert_own on public.user_records;
create policy user_records_insert_own on public.user_records for insert to authenticated
with check (owner_id=(select auth.uid()) and record_key not in ('pe360_mapa_tecnico','pe360_preparacao_fisica','pe360_recuperacao','pe360_mentalidade','pe360_biblioteca','pe360_marcos_jornada','pe360_desafios','pe360_lutas','pe360_hall_conquistas','pe360_diario_aulas','pe360_academia_mensalidades','pe360_financeiro','pe360_competicoes') and record_key not like 'pe360_f360_%');
drop policy if exists user_records_update_own on public.user_records;
create policy user_records_update_own on public.user_records for update to authenticated
using (owner_id=(select auth.uid()) and record_key not in ('pe360_mapa_tecnico','pe360_preparacao_fisica','pe360_recuperacao','pe360_mentalidade','pe360_biblioteca','pe360_marcos_jornada','pe360_desafios','pe360_lutas','pe360_hall_conquistas','pe360_diario_aulas','pe360_academia_mensalidades','pe360_financeiro','pe360_competicoes') and record_key not like 'pe360_f360_%')
with check (owner_id=(select auth.uid()) and record_key not in ('pe360_mapa_tecnico','pe360_preparacao_fisica','pe360_recuperacao','pe360_mentalidade','pe360_biblioteca','pe360_marcos_jornada','pe360_desafios','pe360_lutas','pe360_hall_conquistas','pe360_diario_aulas','pe360_academia_mensalidades','pe360_financeiro','pe360_competicoes') and record_key not like 'pe360_f360_%');
drop policy if exists user_records_delete_own on public.user_records;
create policy user_records_delete_own on public.user_records for delete to authenticated
using (owner_id=(select auth.uid()) and record_key not in ('pe360_mapa_tecnico','pe360_preparacao_fisica','pe360_recuperacao','pe360_mentalidade','pe360_biblioteca','pe360_marcos_jornada','pe360_desafios','pe360_lutas','pe360_hall_conquistas','pe360_diario_aulas','pe360_academia_mensalidades','pe360_financeiro','pe360_competicoes') and record_key not like 'pe360_f360_%');
