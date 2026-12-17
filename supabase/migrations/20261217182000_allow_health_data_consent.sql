alter table public.pe360_user_consents drop constraint if exists pe360_user_consents_document_type_check;
alter table public.pe360_user_consents add constraint pe360_user_consents_document_type_check
check (document_type = any (array['terms','privacy','age_confirmation','health_data']::text[]));