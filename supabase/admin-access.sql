-- ============================================================================
--  «Своя история» — доступ администраторов к панели управления
--  Идемпотентный скрипт: можно запускать повторно (Supabase → SQL Editor → Run).
--
--  Что делает:
--    • создаёт таблицу public.admins — список тех, кому разрешено менять контент;
--    • создаёт функцию public.is_admin() для проверок в RLS;
--    • переводит политики записи (portfolio, pricing, settings, faq, reviews,
--      Storage portfolio-images) с «любой authenticated» на «только админ из admins»;
--    • создаёт RPC-функции для страницы /admin/access:
--        list_admins()               — список администраторов;
--        create_admin(login, pass)   — создать нового администратора (вход сразу работает);
--        remove_admin(user_id)       — удалить администратора (кроме себя).
--
--  Пароль каждый администратор меняет сам на странице /admin/access — через
--  Supabase Auth (auth.updateUser), в базе он хранится только в виде bcrypt-хеша.
-- ============================================================================

-- ----------------------------------------------------------------------------
--  1. Список администраторов
-- ----------------------------------------------------------------------------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text not null,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

-- Прямого доступа к таблице с сайта нет: чтение и изменение — только через
-- RPC-функции ниже (они сами проверяют, что вызывающий — администратор).
revoke all on public.admins from anon, authenticated;

-- ----------------------------------------------------------------------------
--  2. Является ли текущий пользователь администратором
-- ----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ----------------------------------------------------------------------------
--  3. Заполняем список администраторов существующими пользователями
--     (до этой миграции любой authenticated имел доступ, поэтому переносим всех,
--      чтобы точно не потерять вход владельца).
-- ----------------------------------------------------------------------------
insert into public.admins (user_id, email)
select u.id, u.email
  from auth.users u
 where u.email is not null
   and not exists (select 1 from public.admins)
on conflict (user_id) do nothing;

-- ----------------------------------------------------------------------------
--  4. RLS: читают все, меняет только администратор из public.admins
-- ----------------------------------------------------------------------------
-- portfolio
drop policy if exists "portfolio_admin_insert" on public.portfolio;
create policy "portfolio_admin_insert" on public.portfolio
  for insert to authenticated with check (public.is_admin());
drop policy if exists "portfolio_admin_update" on public.portfolio;
create policy "portfolio_admin_update" on public.portfolio
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "portfolio_admin_delete" on public.portfolio;
create policy "portfolio_admin_delete" on public.portfolio
  for delete to authenticated using (public.is_admin());

-- pricing
drop policy if exists "pricing_admin_insert" on public.pricing;
create policy "pricing_admin_insert" on public.pricing
  for insert to authenticated with check (public.is_admin());
drop policy if exists "pricing_admin_update" on public.pricing;
create policy "pricing_admin_update" on public.pricing
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "pricing_admin_delete" on public.pricing;
create policy "pricing_admin_delete" on public.pricing
  for delete to authenticated using (public.is_admin());

-- settings
drop policy if exists "settings_admin_insert" on public.settings;
create policy "settings_admin_insert" on public.settings
  for insert to authenticated with check (public.is_admin());
drop policy if exists "settings_admin_update" on public.settings;
create policy "settings_admin_update" on public.settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "settings_admin_delete" on public.settings;
create policy "settings_admin_delete" on public.settings
  for delete to authenticated using (public.is_admin());

-- faq
drop policy if exists "faq_admin_insert" on public.faq;
create policy "faq_admin_insert" on public.faq
  for insert to authenticated with check (public.is_admin());
drop policy if exists "faq_admin_update" on public.faq;
create policy "faq_admin_update" on public.faq
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "faq_admin_delete" on public.faq;
create policy "faq_admin_delete" on public.faq
  for delete to authenticated using (public.is_admin());

-- reviews
drop policy if exists "reviews_admin_insert" on public.reviews;
create policy "reviews_admin_insert" on public.reviews
  for insert to authenticated with check (public.is_admin());
drop policy if exists "reviews_admin_update" on public.reviews;
create policy "reviews_admin_update" on public.reviews
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "reviews_admin_delete" on public.reviews;
create policy "reviews_admin_delete" on public.reviews
  for delete to authenticated using (public.is_admin());

-- Storage: файлы портфолио может менять только администратор
drop policy if exists "portfolio_images_admin_insert" on storage.objects;
create policy "portfolio_images_admin_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'portfolio-images' and public.is_admin());

drop policy if exists "portfolio_images_admin_update" on storage.objects;
create policy "portfolio_images_admin_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'portfolio-images' and public.is_admin())
  with check (bucket_id = 'portfolio-images' and public.is_admin());

drop policy if exists "portfolio_images_admin_delete" on storage.objects;
create policy "portfolio_images_admin_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'portfolio-images' and public.is_admin());

-- ----------------------------------------------------------------------------
--  5. RPC: список администраторов
-- ----------------------------------------------------------------------------
create or replace function public.list_admins()
returns table (user_id uuid, email text, created_at timestamptz, is_self boolean)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_admin() then
    raise exception 'Недостаточно прав' using errcode = '42501';
  end if;
  return query
    select a.user_id, a.email, a.created_at, a.user_id = auth.uid()
      from public.admins a
     order by a.created_at asc, a.email asc;
end;
$$;

revoke all on function public.list_admins() from public, anon;
grant execute on function public.list_admins() to authenticated;

-- ----------------------------------------------------------------------------
--  6. RPC: создать администратора
--     Логин без «@» дополняется до @swoya-istoriya.ru (как на форме входа).
--     Пользователь создаётся подтверждённым — вход работает сразу.
--     Регистрация с сайта в Supabase остаётся выключенной: создать аккаунт
--     может только действующий администратор через эту функцию.
-- ----------------------------------------------------------------------------
create or replace function public.create_admin(p_login text, p_password text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, auth, pg_temp
as $$
declare
  v_login text := lower(btrim(coalesce(p_login, '')));
  v_password text := coalesce(p_password, '');
  v_email text;
  v_id uuid := gen_random_uuid();
begin
  if not public.is_admin() then
    raise exception 'Недостаточно прав' using errcode = '42501';
  end if;

  if v_login = '' then
    raise exception 'Укажите логин или email нового администратора';
  end if;

  v_email := case
    when position('@' in v_login) > 0 then v_login
    else v_login || '@swoya-istoriya.ru'
  end;

  if v_email !~ '^[a-z0-9][a-z0-9._+-]*@[a-z0-9-]+(\.[a-z0-9-]+)+$' then
    raise exception 'Логин может содержать латинские буквы, цифры, точку, дефис и подчёркивание — или укажите полный email';
  end if;

  if char_length(v_password) < 8 then
    raise exception 'Пароль должен быть не короче 8 символов';
  end if;
  if char_length(v_password) > 72 then
    raise exception 'Пароль слишком длинный — не больше 72 символов';
  end if;

  if exists (select 1 from auth.users u where lower(u.email) = v_email) then
    raise exception 'Пользователь с таким логином уже существует';
  end if;

  -- Создаём подтверждённого пользователя Supabase Auth (email + bcrypt-хеш пароля)
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000',
    v_id,
    'authenticated',
    'authenticated',
    v_email,
    crypt(v_password, gen_salt('bf')),
    now(),
    jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email')),
    jsonb_build_object('email_verified', true),
    now(),
    now(),
    '', '', '', ''
  );

  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (
    gen_random_uuid(),
    v_id,
    v_id::text,
    jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true, 'phone_verified', false),
    'email',
    now(),
    now(),
    now()
  );

  insert into public.admins (user_id, email) values (v_id, v_email);

  return jsonb_build_object('user_id', v_id, 'email', v_email);
end;
$$;

revoke all on function public.create_admin(text, text) from public, anon;
grant execute on function public.create_admin(text, text) to authenticated;

-- ----------------------------------------------------------------------------
--  7. RPC: удалить администратора (кроме себя)
-- ----------------------------------------------------------------------------
create or replace function public.remove_admin(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_email text;
begin
  if not public.is_admin() then
    raise exception 'Недостаточно прав' using errcode = '42501';
  end if;

  if p_user_id = auth.uid() then
    raise exception 'Нельзя удалить самого себя — сначала войдите под другим администратором';
  end if;

  select a.email into v_email from public.admins a where a.user_id = p_user_id;
  if not found then
    raise exception 'Администратор не найден';
  end if;

  -- Каскадно удалятся запись в public.admins, identities и сессии пользователя.
  delete from auth.users where id = p_user_id;

  return jsonb_build_object('user_id', p_user_id, 'email', v_email);
end;
$$;

revoke all on function public.remove_admin(uuid) from public, anon;
grant execute on function public.remove_admin(uuid) to authenticated;

-- ----------------------------------------------------------------------------
--  Проверка:
--    select * from public.admins;
--    select public.create_admin('test-login', 'password123'); -- затем удалить
-- ----------------------------------------------------------------------------
