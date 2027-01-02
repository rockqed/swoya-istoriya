-- ============================================================================
--  «Своя история» — схема базы данных Supabase
--  Выполните этот файл целиком в Supabase → SQL Editor → New query → Run.
--  Скрипт безопасно запускать повторно (идемпотентный).
--
--  Что создаётся:
--    • таблицы portfolio, pricing, settings, faq, reviews, admins
--    • RLS: чтение — всем, запись — только администратору из списка admins
--      (список и RPC панели «Доступ» создаёт supabase/admin-access.sql —
--       выполните его после этого файла)
--    • bucket portfolio-images (публичный, до 5 МБ, jpg/png/webp) и политики
--    • стартовые цены, настройки калькулятора, категории портфолио и вопросы FAQ
--
--  Категории портфолио настраиваются в панели управления: добавляются, переименовываются,
--  удаляются и меняют порядок. Список хранится в settings (key = 'portfolio_categories'),
--  ниже записан стартовый набор из 11 категорий.
--
--  После выполнения:
--    1) Создайте пользователя в Supabase → Authentication → Users (email + пароль,
--       включить Auto Confirm User) — это доступ к панели управления сайтом.
--    2) Authentication → Providers / Sign In → выключить «Allow new users
--       to sign up»: посторонние не должны иметь возможности зарегистрироваться.
--    3) Впишите NEXT_PUBLIC_SUPABASE_URL и NEXT_PUBLIC_SUPABASE_ANON_KEY
--       в .env.local (или в переменные сборки) и пересоберите сайт.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
--  Таблицы
-- ----------------------------------------------------------------------------

create table if not exists public.portfolio (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (char_length(title) between 1 and 160),
  description text not null default '',
  price       integer check (price is null or price >= 0),
  category    text not null,
  image_url   text not null,
  created_at  timestamptz not null default now()
);

create index if not exists portfolio_created_at_idx on public.portfolio (created_at desc);
create index if not exists portfolio_category_idx on public.portfolio (category);

-- Категории портфолио теперь настраиваются в админке, поэтому фиксированный список
-- в CHECK-ограничении больше не нужен. Убираем старое ограничение и переносим
-- устаревшие значения (gift / corporate / kids / auto / patch), если они где-то остались.
-- Формат id: латиница в нижнем регистре, цифры и дефис (до 64 символов).
alter table public.portfolio drop constraint if exists portfolio_category_check;
update public.portfolio
   set category = case category
     when 'gift'      then 'robes'
     when 'corporate' then 'logos'
     when 'kids'      then 'toys-metrics'
     when 'auto'      then 'pillows'
     when 'patch'     then 'logos'
     else category
   end
 where category in ('gift', 'corporate', 'kids', 'auto', 'patch');
alter table public.portfolio drop constraint if exists portfolio_category_format_check;
alter table public.portfolio
  add constraint portfolio_category_format_check
  check (category ~ '^[a-z0-9][a-z0-9-]{0,63}$');

create table if not exists public.pricing (
  item_type          text primary key
                     check (item_type in ('tshirt', 'hoodie', 'cap', 'towel', 'robe', 'patch', 'custom')),
  base_price         integer not null default 0 check (base_price >= 0),
  price_per_cm2      numeric(10, 2) not null default 8 check (price_per_cm2 >= 0),
  complexity_simple  numeric(6, 2) not null default 1.0 check (complexity_simple > 0),
  complexity_medium  numeric(6, 2) not null default 1.3 check (complexity_medium > 0),
  complexity_complex numeric(6, 2) not null default 1.8 check (complexity_complex > 0),
  sewing_price       integer not null default 0 check (sewing_price >= 0),
  updated_at         timestamptz not null default now()
);

-- Актуализация списка изделий конструктора: подушка и метрика убраны, добавлена кепка.
-- Нужно для уже созданной таблицы: create table if not exists ограничение не поменяет.
alter table public.pricing drop constraint if exists pricing_item_type_check;
delete from public.pricing where item_type in ('pillow', 'metric');
alter table public.pricing
  add constraint pricing_item_type_check
  check (item_type in ('tshirt', 'hoodie', 'cap', 'towel', 'robe', 'patch', 'custom'));

create table if not exists public.settings (
  key        text primary key,
  value      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.faq (
  id         uuid primary key default gen_random_uuid(),
  question   text not null check (char_length(question) > 0),
  answer     text not null check (char_length(answer) > 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists faq_sort_order_idx on public.faq (sort_order);

create table if not exists public.reviews (
  id         uuid primary key default gen_random_uuid(),
  author     text not null check (char_length(author) > 0),
  text       text not null check (char_length(text) > 0),
  rating     integer not null default 5 check (rating between 1 and 5),
  source     text not null default 'Покупатель',
  created_at timestamptz not null default now()
);

create index if not exists reviews_created_at_idx on public.reviews (created_at desc);

-- Автообновление updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists pricing_set_updated_at on public.pricing;
create trigger pricing_set_updated_at
  before update on public.pricing
  for each row execute function public.set_updated_at();

drop trigger if exists settings_set_updated_at on public.settings;
create trigger settings_set_updated_at
  before update on public.settings
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
--  Права на таблицы (на случай, если в проекте выключено авто-предоставление
--  доступа к новым таблицам): читать — anon и authenticated, менять — только
--  authenticated. Что именно можно менять, дополнительно ограничивает RLS ниже.
-- ----------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;

-- Сначала снимаем все права по умолчанию (Supabase может выдать anon полный набор),
-- затем выдаём ровно необходимое: чтение — всем, запись — только authenticated.
revoke all on public.portfolio, public.pricing, public.settings, public.faq, public.reviews from anon;

grant select on public.portfolio, public.pricing, public.settings, public.faq, public.reviews
  to anon, authenticated;
grant insert, update, delete on public.portfolio, public.pricing, public.settings, public.faq, public.reviews
  to authenticated;

-- TRUNCATE и служебные права не нужны даже администратору через API; функции-триггеры
-- нельзя вызывать через RPC.
revoke truncate, references, trigger on public.portfolio, public.pricing, public.settings, public.faq, public.reviews
  from authenticated;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;

-- ----------------------------------------------------------------------------
--  Список администраторов
--  Запись в контент разрешена только тем, кто есть в public.admins.
--  Таблица закрыта от API: управление — через RPC из supabase/admin-access.sql
-- ----------------------------------------------------------------------------

create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text not null,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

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

-- При первом запуске переносим в список уже существующих пользователей Auth,
-- чтобы владелец не потерял доступ.
insert into public.admins (user_id, email)
select u.id, u.email
  from auth.users u
 where u.email is not null
   and not exists (select 1 from public.admins)
on conflict (user_id) do nothing;

-- ----------------------------------------------------------------------------
--  Row Level Security: читают все, меняет только администратор
-- ----------------------------------------------------------------------------

alter table public.portfolio enable row level security;
alter table public.pricing   enable row level security;
alter table public.settings  enable row level security;
alter table public.faq       enable row level security;
alter table public.reviews   enable row level security;

-- portfolio
drop policy if exists "portfolio_public_read" on public.portfolio;
create policy "portfolio_public_read" on public.portfolio
  for select to anon, authenticated using (true);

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
drop policy if exists "pricing_public_read" on public.pricing;
create policy "pricing_public_read" on public.pricing
  for select to anon, authenticated using (true);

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
drop policy if exists "settings_public_read" on public.settings;
create policy "settings_public_read" on public.settings
  for select to anon, authenticated using (true);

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
drop policy if exists "faq_public_read" on public.faq;
create policy "faq_public_read" on public.faq
  for select to anon, authenticated using (true);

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
drop policy if exists "reviews_public_read" on public.reviews;
create policy "reviews_public_read" on public.reviews
  for select to anon, authenticated using (true);

drop policy if exists "reviews_admin_insert" on public.reviews;
create policy "reviews_admin_insert" on public.reviews
  for insert to authenticated with check (public.is_admin());

drop policy if exists "reviews_admin_update" on public.reviews;
create policy "reviews_admin_update" on public.reviews
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "reviews_admin_delete" on public.reviews;
create policy "reviews_admin_delete" on public.reviews
  for delete to authenticated using (public.is_admin());

-- ----------------------------------------------------------------------------
--  Storage: публичный bucket portfolio-images
--  Файлы: portfolio/{uuid}.webp, до 5 МБ, только jpg / png / webp
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-images',
  'portfolio-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Чтение объекта (публичный bucket отдаёт файлы по public URL; политика нужна для листинга/API)
drop policy if exists "portfolio_images_public_read" on storage.objects;
create policy "portfolio_images_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'portfolio-images');

-- Загружать, заменять и удалять файлы может только администратор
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
--  Стартовые данные
-- ----------------------------------------------------------------------------

-- Цены и коэффициенты (стартовые значения; существующие строки не трогаем)
insert into public.pricing
  (item_type, base_price, price_per_cm2, complexity_simple, complexity_medium, complexity_complex, sewing_price)
values
  ('tshirt',  0,   8, 1.0, 1.3, 1.8, 800),
  ('hoodie',  500, 8, 1.0, 1.3, 1.8, 1800),
  ('cap',     300, 8, 1.0, 1.3, 1.8, 700),
  ('towel',   300, 8, 1.0, 1.3, 1.8, 500),
  ('robe',    800, 8, 1.0, 1.3, 1.8, 1600),
  ('patch',   200, 8, 1.0, 1.3, 1.8, 150),
  ('custom',  0,   8, 1.0, 1.3, 1.8, 0)
on conflict (item_type) do nothing;

-- Общие настройки калькулятора: округление вверх до 10 ₽, без минимальной суммы
insert into public.settings (key, value)
values ('calculator', '{"rounding": 10, "minPrice": 0, "priorityPercent": 30}'::jsonb)
on conflict (key) do nothing;

-- Стартовые категории портфолио (порядок массива = порядок фильтров на сайте).
-- Существующий список, настроенный в админке, не перезаписываем.
insert into public.settings (key, value)
values (
  'portfolio_categories',
  '[
    {"id": "hoodies", "label": "Худи", "description": "Худи и толстовки с вышивкой"},
    {"id": "tshirts", "label": "Футболки", "description": "Футболки, поло и лонгсливы с вышивкой"},
    {"id": "robes", "label": "Халаты", "description": "Халаты с именной и подарочной вышивкой"},
    {"id": "towels", "label": "Полотенца", "description": "Полотенца с именем, датой или рисунком"},
    {"id": "paired", "label": "Парные", "description": "Парные комплекты и вещи для двоих"},
    {"id": "pillows", "label": "Подушки", "description": "Подушки и текстиль для дома с вышивкой"},
    {"id": "aprons", "label": "Фартуки", "description": "Фартуки для дома, кофеен и мастерских"},
    {"id": "logos", "label": "Логотипы", "description": "Логотипы, шевроны и брендирование"},
    {"id": "toys-metrics", "label": "Игрушки и метрики", "description": "Игрушки, метрики и детские работы"},
    {"id": "shoppers", "label": "Шопперы", "description": "Шопперы и сумки с вышивкой"},
    {"id": "photo-embroidery", "label": "Вышивка по фото", "description": "Портреты и сюжеты, вышитые по фотографии"}
  ]'::jsonb
)
on conflict (key) do nothing;

-- Стартовый FAQ (добавляется, только если таблица faq пуста)
insert into public.faq (question, answer, sort_order)
select v.question, v.answer, v.sort_order
from (
  values
    (1, 'Как оформить заказ на вышивку?',
     'Выберите параметры в конструкторе заказа, скопируйте готовый текст заказа и напишите нам во ВКонтакте или позвоните. Можно также прийти в студию в ТЦ «Фестиваль» — обсудим макет, материалы и сроки.'),
    (2, 'Сколько стоит вышивка?',
     'Стоимость зависит от изделия, размера вышивки и сложности рисунка. Примерную сумму можно рассчитать в конструкторе заказа, а точную подскажу после просмотра макета.'),
    (3, 'Можно ли принести своё изделие?',
     'Да, приносите свою вещь — подберём расположение вышивки и согласуем макет. Если подходящего изделия нет, поможем с пошивом под вышивку.'),
    (4, 'Есть ли доставка по России?',
     'Да, отправляем готовые заказы по всей России. Способ и стоимость доставки зависят от города — уточним при оформлении заказа.'),
    (5, 'Сколько времени занимает изготовление?',
     'Сроки для приоритетного заказа: небольшую именную вышивку на готовом изделии обычно делаю за 1–3 рабочих дня, пошив изделия занимает 3–7 рабочих дней, корпоративные партии — от 5 рабочих дней (зависит от тиража). Приоритетный заказ выполняется вне очереди, его можно выбрать в конструкторе заказа — с наценкой. Обычные заказы выполняю в порядке очереди: точный срок назову после согласования макета и заказа.')
) as v(sort_order, question, answer)
where not exists (select 1 from public.faq);

-- Портфолио и отзывы в Supabase специально не заполняются:
-- реальные работы и отзывы вы добавите через панель управления (/admin).
-- Иллюстрации-заглушки лежат только в проекте (public/demo) и в базу не переносятся.

-- ----------------------------------------------------------------------------
--  Готово! Проверка:
--    select * from public.pricing order by item_type;
--    select * from public.settings;
--    select * from storage.buckets where id = 'portfolio-images';
-- ----------------------------------------------------------------------------
