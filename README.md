# Своя история — сайт студии машинной вышивки (Чита)

Сайт-визитка студии машинной вышивки «Своя история» (основатель — Ирина, Чита): портфолио,
онлайн-калькулятор стоимости, услуги, FAQ, отзывы и контакты.

Сайт собирается в **статический набор файлов** (`out/`), поэтому его можно бесплатно разместить на
GitHub Pages, Netlify, Vercel, Cloudflare Pages или обычном хостинге. Контент (работы, цены, FAQ,
отзывы) хранится в **Supabase** (PostgreSQL + Storage), поэтому он общий для всех посетителей и
обновляется без пересборки сайта.

---

## Быстрый старт

Требуется Node.js 20 или новее.

```powershell
cd swoya-istoriya
npm install
npm run dev
```

Откройте <http://localhost:3000>. Для локального запуска создайте `.env.local` по образцу
`.env.example` и укажите публичные параметры проекта Supabase (`NEXT_PUBLIC_SUPABASE_URL` и
`NEXT_PUBLIC_SUPABASE_ANON_KEY`) — без них данные не загрузятся.

Другие команды:

| Команда | Что делает |
| --- | --- |
| `npm run dev` | Локальный сервер для разработки |
| `npm run build` | Сборка статического сайта в папку `out/` |
| `npm run lint` | Проверка кода (ESLint) |
| `npm run sitemap` | Пересобрать `public/sitemap.xml` вручную (обычно запускается сам перед `dev` и `build`) |
| `node scripts/generate-assets.mjs` | Перегенерация логотипа, OG-картинки и временных иллюстраций |

Посмотреть собранный сайт локально: `npm run build`, затем `npx serve out` (или любой статический
сервер).

---

## Что есть на сайте

| Страница | Адрес | Что внутри |
| --- | --- | --- |
| Главная | `/` | Первый экран, цифры студии, направления, этапы работы, последние работы, призыв к действию |
| Услуги | `/uslugi` | Машинная вышивка, корпоративная вышивка и мерч, пошив изделий — с примерами и галереями |
| Портфолио | `/portfolio` | Фильтры по категориям (стартовый набор из 11: Худи, Футболки, Халаты, Полотенца, Парные, Подушки, Фартуки, Логотипы, Игрушки и метрики, Шопперы, Вышивка по фото; список настраивается в `settings`), карточка работы в модальном окне |
| Калькулятор | `/kalkulyator` | 5 шагов → предварительный диапазон стоимости, разбивка по формуле, готовый текст заказа, кнопки «Скопировать текст» и «Написать во ВКонтакте» |
| О нас | `/o-nas` | Основатель Ирина, история студии, фото мастерской, принципы |
| FAQ | `/faq` | Вопросы и ответы (аккордеон) |
| Отзывы | `/otzyvy` | Отзывы посетителей; пока их нет — аккуратная заглушка |
| Контакты | `/kontakty` | Телефон, адрес, часы работы, соцсети, карта Яндекса, ссылки на 2ГИС и маршрут |

На всех страницах: шапка с меню, переключатель тёмной/светлой темы (по умолчанию тёмная, выбор
запоминается в `localStorage`), соцсети (ВКонтакте, Instagram, MAX), подвал. Ссылки на WhatsApp на
сайте сознательно нет; для связи используются телефон, ВКонтакте и MAX.

### Калькулятор

Формула итоговой стоимости:

```
Стоимость = базовая цена изделия
          + (ширина × высота × коэффициент сложности × цена за см²)
          + пошив (если выбран «Нужен пошив»)
```

Затем сумма сравнивается с минимальной стоимостью заказа и **округляется вверх** до шага округления
(по умолчанию 10 ₽).

- **Сложность оценивает мастер, а не заказчик.** В клиентском калькуляторе шага «Сложность» нет:
  сайт показывает предварительный диапазон — от минимального коэффициента до максимального
  (например, для футболки 10 × 10 см без пошива: `800 ₽ – 1 440 ₽`). Точную сумму мастер называет
  после просмотра макета. В тексте заказа указывается диапазон и пояснение об этом.
- Коэффициенты сложности по умолчанию: простая ×1.0, средняя ×1.3, сложная ×1.8.
- Базовая цена и пошив по умолчанию:

| Изделие | База, ₽ | ₽/см² | Пошив, ₽ |
| --- | ---: | ---: | ---: |
| Футболка | 0 | 8 | 800 |
| Худи / толстовка | 500 | 8 | 1800 |
| Полотенце | 300 | 8 | 500 |
| Халат | 800 | 8 | 1600 |
| Подушка | 400 | 8 | 700 |
| Метрика | 600 | 8 | 800 |
| Шеврон / аппликация | 200 | 8 | 150 |
| Своё изделие | 0 | 8 | 0 (по договорённости) |

Значения по умолчанию заданы в `supabase/schema.sql` и `src/config/catalog.ts`.

Шаги калькулятора: изделие → референс (по желанию, с увеличением и предпросмотром) → размеры
(ширина/высота и галочка «Пропорционально», которая берёт пропорции из референса или из уже
введённых сторон) → место вышивки (только допустимые для изделия) → основа («Принесу своё» или
«Нужен пошив») → результат с предварительным диапазоном стоимости.

**Референс никуда не загружается**: картинка читается в памяти браузера и исчезает при обновлении
или закрытии страницы. Кнопка «Написать во ВКонтакте» копирует текст заказа в буфер обмена и
открывает сообщество студии `vk.ru/swoya_istoriya` — остаётся вставить сообщение. Текст можно
скопировать и отправить в MAX или любым другим удобным способом.

---

## Переменные окружения

Скопируйте `.env.example` в `.env.local` (файл `.env.local` не попадает в git) и заполните нужные
поля. После изменения переменных перезапустите `npm run dev` или пересоберите сайт.

| Переменная | Обязательна | Назначение |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | нет | Канонический адрес сайта для SEO, Open Graph и `sitemap.xml`. По умолчанию `https://swoya-istoriya.ru` |
| `NEXT_PUBLIC_BASE_PATH` | нет | Подпапка, если сайт живёт не в корне домена (например `/swoya-istoriya` для GitHub Pages). Для своего домена оставьте пустым |
| `NEXT_PUBLIC_SUPABASE_URL` | да | Project URL проекта Supabase (Project Settings → API / API Keys) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | да | Публичный ключ проекта: anon public / publishable key (не secret!) |

> ⚠️ Секретный ключ Supabase (`service_role` / `sb_secret_…`) в проект не добавляйте: он даёт
> полный доступ к базе в обход RLS. На сайте используется только публичный anon/publishable key.

---

## Данные и Supabase

- **Таблицы:** `portfolio` (работы), `pricing` (цены и коэффициенты), `settings` (настройки
  калькулятора и категории портфолио), `faq`, `reviews`. Полная схема, RLS-политики, bucket
  `portfolio-images` и стартовые данные — в [`supabase/schema.sql`](supabase/schema.sql). Скрипт
  можно запускать повторно: он не ломает существующие данные.
- **Доступ:** чтение открыто всем (публичная витрина), запись разрешена только авторизованным
  пользователям по RLS-политикам; самостоятельная регистрация в Supabase отключена. Фото хранятся
  в публичном bucket `portfolio-images` (`portfolio/{uuid}.webp`, JPG/PNG сжимаются в WebP до
  1200 px перед загрузкой).
- **Схема данных:**

| Таблица | Колонки |
| --- | --- |
| `portfolio` | `id` (uuid), `title`, `description`, `price` (int, может быть null), `category` (id категории из `settings`, например `hoodies`, `custom-caps`), `image_url`, `created_at` |
| `pricing` | `item_type` (PK: `tshirt`, `hoodie`, `towel`, `robe`, `pillow`, `metric`, `patch`, `custom`), `base_price`, `price_per_cm2`, `complexity_simple`, `complexity_medium`, `complexity_complex`, `sewing_price`, `updated_at` |
| `settings` | `key` (PK: `calculator` → `{ "rounding": 10, "minPrice": 0 }`; `portfolio_categories` → массив `{ "id", "label", "description" }` в порядке показа), `value` (jsonb), `updated_at` |
| `faq` | `id` (uuid), `question`, `answer`, `sort_order`, `created_at` |
| `reviews` | `id` (uuid), `author`, `text`, `rating` (1–5), `source`, `created_at` |
| Storage `portfolio-images` | публичный bucket; файлы `portfolio/{uuid}.webp` |

Категории портфолио не зашиты в код: список и порядок хранятся в `settings` (`portfolio_categories`),
стартовый набор из 11 категорий задан в `src/config/catalog.ts` (`DEFAULT_CATEGORIES`) и в
`supabase/schema.sql`. В панели управления категории можно добавлять, переименовывать, удалять и
менять местами (стрелками — на любом устройстве, перетаскиванием — на компьютере); `id` новой
категории создаётся автоматически из названия (латиница, цифры, дефис). Работы можно переносить
между категориями: кнопкой «Перенести в другую категорию» у работы, кнопкой переноса в строке
категории (сразу все её работы) или при удалении категории с работами — без переноса удалить её
нельзя. Одна работа = одна карточка с одним фото. При замене фото или удалении работы старый файл
удаляется из bucket.

- Пока в портфолио нет работ, страницы показывают аккуратную заглушку; демо-работы в базу не
  переносятся.

---

## Публикация на GitHub Pages

В проекте уже есть готовый workflow: `.github/workflows/deploy.yml`. Он собирает сайт и публикует
папку `out/` на GitHub Pages при каждом пуше в ветку `main` (или вручную — вкладка **Actions →
Deploy to GitHub Pages → Run workflow**).

1. Создайте репозиторий на GitHub и загрузите в него проект (без `node_modules`, `.next`, `out`,
   `.env.local` — они в `.gitignore`). Ветка по умолчанию — `main`.
2. В репозитории: **Settings → Pages → Build and deployment → Source → GitHub Actions**.
3. Добавьте в **Settings → Secrets and variables → Actions → Variables**:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Запушьте изменения. Workflow сам определит адрес и подпапку:
   - репозиторий `swoya-istoriya` → сайт на `https://<логин>.github.io/swoya-istoriya/`,
     `NEXT_PUBLIC_BASE_PATH=/swoya-istoriya`;
   - репозиторий `<логин>.github.io` → сайт в корне `https://<логин>.github.io/`, без подпапки.
5. Свой домен: в **Settings → Pages → Custom domain** укажите домен, создайте файл `public/CNAME`
   с этим доменом (например, `swoya-istoriya.ru`) и добавьте в **Settings → Secrets and variables →
   Actions → Variables** две переменные: `CUSTOM_DOMAIN=true` (чтобы workflow не добавлял подпапку
   репозитория) и `NEXT_PUBLIC_SITE_URL=https://ваш-домен`. Затем перезапустите workflow.

Другие варианты: загрузить содержимое `out/` на любой статический хостинг (Netlify, Vercel,
Cloudflare Pages, Timeweb, Beget и т. п.). Если сайт размещается в корне домена —
`NEXT_PUBLIC_BASE_PATH` оставьте пустым.

> `NEXT_PUBLIC_*` переменные «вшиваются» в файлы сайта на этапе сборки. Если поменяли переменные в
> GitHub, перезапустите workflow (новый коммит или Run workflow).

---

## SEO

- У каждой страницы свои `title`, `description`, `canonical`, Open Graph и Twitter-теги
  (`openGraph.images` → `/og-image.jpg` 1200 × 630).
- В корневом layout — микроразметка Schema.org `LocalBusiness` (название, адрес, телефон, часы,
  координаты, соцсети, услуги).
- `scripts/generate-sitemap.mjs` (запускается автоматически перед `dev` и `build`) создаёт
  `public/sitemap.xml`, `src/app/robots.ts` при сборке создаёт `out/robots.txt`.
- Перед публикацией задайте реальный `NEXT_PUBLIC_SITE_URL` и пересоберите сайт, чтобы карта сайта
  и canonical ссылались на правильный домен.
- Все изображения, кроме первого экрана, загружаются лениво (`loading="lazy"`); фото портфолио
  сжимаются в WebP; шрифты Comfortaa и Inter подключены локально через `@fontsource-variable`
  (без запросов к Google Fonts).

---

## Структура проекта

```
swoya-istoriya/
├─ public/
│  ├─ demo/                  # 14 временных иллюстраций работ (WebP) — до появления реальных фото
│  ├─ images/                # временные «фото» мастерской и ниток
│  ├─ logo.svg, logo.png     # логотип
│  ├─ og-image.jpg           # картинка для соцсетей 1200×630
│  └─ .nojekyll              # нужно для GitHub Pages
├─ scripts/generate-assets.mjs   # генератор логотипа, OG-картинки и временных иллюстраций
├─ scripts/generate-sitemap.mjs  # генератор public/sitemap.xml (перед dev и build)
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx          # корневой layout: метаданные, тема, JSON-LD, провайдеры
│  │  ├─ not-found.tsx       # страница 404
│  │  ├─ robots.ts
│  │  ├─ (site)/             # публичные страницы: /, /uslugi, /portfolio, /kalkulyator,
│  │  │                     #   /o-nas, /faq, /otzyvy, /kontakty
│  │  └─ admin/              # панель управления: portfolio, categories, prices, faq, reviews, login
│  ├─ components/
│  │  ├─ admin/              # AdminShell, AdminCategories, AdminPortfolio, AdminPrices и др.
│  │  ├─ calculator/         # CalculatorView (5 шагов + результат), ProductMockup (схема изделия)
│  │  ├─ home/HomeView.tsx
│  │  ├─ layout/             # Header, MobileMenu, Footer, Logo, ThemeToggle
│  │  ├─ pages/              # UslugiView, FaqView, ReviewsView
│  │  ├─ portfolio/          # PortfolioView, PortfolioCard, PortfolioModal
│  │  ├─ providers/          # AppProviders, DataProvider, AuthProvider, ToastProvider
│  │  └─ ui/                 # Button, Modal, Accordion, Reveal, SocialIcons и др.
│  ├─ config/                # site.ts (контакты), catalog.ts (изделия, стартовые категории), nav.ts
│  ├─ lib/                   # calculator.ts (формула), categories.ts (категории), image.ts, utils.ts,
│  │                         #   data/seed.ts (значения по умолчанию), supabase/client.ts
│  └─ types/index.ts
├─ supabase/schema.sql       # SQL для Supabase: таблицы, RLS, Storage, стартовые данные
├─ .github/workflows/deploy.yml  # автодеплой на GitHub Pages
├─ .env.example              # шаблон переменных окружения
└─ README.md
```

---

## Что заменить перед запуском (чек-лист)

- [ ] **Фотографии.** Сейчас на главной и в услугах используются временные иллюстрации, нарисованные
      скриптом (`public/demo/*.webp`, `public/images/*.webp`). Замените их реальными фото работ
      студии (через портфолио в Supabase или положив файлы в `public/`).
- [ ] **Фото Ирины** на странице «О нас» (`src/app/(site)/o-nas/page.tsx`): сейчас там заглушка с
      буквой «И». Замените блок-заглушку на `<img src={withBase("/images/irina.jpg")} … />`,
      положив фото в `public/images/irina.jpg`. Тексты об Ирине — черновые, поправьте под себя.
- [ ] **Фото мастерской** в `STUDIO_SHOTS` там же — замените пути на реальные снимки.
- [ ] **Отзывы**: добавьте настоящие отзывы в таблицу `reviews`.
- [ ] **Цены** сверьте со стартовыми значениями из `supabase/schema.sql` и `src/config/catalog.ts`.
- [ ] **Домен** и `NEXT_PUBLIC_SITE_URL`, при необходимости — `public/CNAME`.
- [ ] Проверьте, что соцсети и ссылка MAX (`https://web.max.ru/40448964`) указаны верно.

---

## Технологии

Next.js 14 (App Router, статический экспорт) · React 18 · TypeScript · Tailwind CSS 3 ·
Framer Motion · Lucide React · `@supabase/supabase-js` · Fontsource (Comfortaa, Inter) · Sharp
(только для генерации картинок скриптом).

Цвета бренда: фиолетовый `#7B2CBF`, лаймовый акцент `#B5E74D`, тёмный фон `#0A0A0A` / поверхности
`#141414`, светлая тема — `#FFFFFF` / `#F5F5F5`.
