# PROGRESS — сайт студии «Своя история»

> Журнал состояния проекта для продолжения работы (в т.ч. другим ИИ после сброса контекста).
> Обновлено: **29.12.2026**. Статус: **готово к показу заказчику, сайт работает в демо-режиме**.

---

## 0. Краткая шпаргалка (актуальное состояние на 29.12.2026)

- **Сайт:** `http://localhost:3000` (dev-сервер запущен фоново; если упал — ярлык на рабочем столе или
  `Start-Process cmd.exe -ArgumentList "/c","npm run dev > dev-server.log 2>&1" -WorkingDirectory "C:\Users\Админ\Desktop\swoya-istoriya" -WindowStyle Hidden`).
- **Админка:** `http://localhost:3000/admin/login/`, логин `rockqed`, пароль `123456788` (демо-режим, данные в localStorage браузера).
- **Проект:** `C:\Users\Админ\Desktop\swoya-istoriya` (Next.js 14 App Router, статический экспорт, Tailwind, Framer Motion, lucide-react).
- **Проверки после правок:** `npx tsc --noEmit` → 0; `npm run lint` → 0; `npm run build` → ок. **Важно:** запускать `build` только при остановленном dev, иначе `.next` перетирается и dev отдаёт 500 (потом перезапустить dev).
- **Живые QA-скрипты** (`%TEMP%\opencode\qa\`, запуск с `QA_BASE=http://localhost:3000`): `qa-live-public.cjs` (19 PASS), `qa-live-calc.cjs` (10 PASS), `qa-live-admin.cjs` (20 PASS), `qa-live-settings.cjs` (4 PASS), общий хелпер `qa-live-helpers.cjs`. Для статики `out/`: `static-server.mjs <out> 4173`, затем `qa-run.cjs` (1 ожидаемый 404) и `qa-admin.cjs` (17 PASS). Скриншоты и логи прогонов удалены (пересоздаются при запуске).
- **Последние исправления (29.12):** с сайта, документации, FAQ-сида, `schema.sql`, админки, соцсетей, `sameAs` и QA убран мессенджер, которым студия не пользуется; связь переведена на телефон / ВКонтакте / MAX, в калькуляторе кнопка «Написать во ВКонтакте» (копирует текст заказа и открывает `vk.ru/swoya_istoriya`); стаж студии — **10 лет** (было 7: `stats.experience`, `/o-nas`, OG-картинка пересобрана); og:image на главной; `forwardRef` в `PortfolioCard`; мобильное меню вынесено из `backdrop-blur`-шапки в `Header.tsx`; логика «Пропорционально» без референса в `CalculatorView.tsx` (`lastEditedRef`/`resolveAspectFor`); площадь/цена за см² с 2 знаками в разбивке. Старые демо-FAQ в localStorage мигрируют при загрузке (`readDemoFaq`).
- **Ссылка MAX (29.12):** заменена на `https://web.max.ru/40448964` (личный профиль студии/Ирины в MAX; раньше вела на главную `max.ru` с подсказкой «найдите по номеру телефона»). Обновлены `siteConfig.socials.max`, текст на `/kontakty`, `sameAs`/шапка/подвал/контакты (через конфиг), README, QA-скрипт; `out/` пересобран (старой ссылки `https://max.ru/` в нём нет). После пересборки: `qa-live-public.cjs` — 19 PASS, 0 ISSUES; `qa-run.cjs` на `out/` — все страницы ok (1 ожидаемый 404 в консоли).
- **Статика `out/` пересобрана 29.12 после последних правок:** в собранном сайте на главной и `/o-nas` — «10 лет», Telegram/WhatsApp/«7 лет» отсутствуют во всех файлах `out/` (проверено поиском). После пересборки: `qa-run.cjs` на `out/` — все страницы ok (1 ожидаемый 404 в консоли), `qa-live-public.cjs` на dev — 19 PASS, 0 ISSUES. Dev-сервер перезапущен на `http://localhost:3000`.
- **Калькулятор: ноутбуки + сложность (29.12):** (1) вёрстка — `PageHeader` получил вариант `compact` (для `/kalkulyator` шапка 232 px вместо 384), двухколоночная сетка и `sticky` правой колонки переведены с `lg:` на `xl:` (на 1024 px колонки в одну, без сжатия), встроенные предпросмотры на шагах 3–4 скрываются только на `xl:`, макет ограничен по высоте вьюпорта (`max-w-[min(420px,32vh)]`), уплотнены отступы/сводка/цена/подсказка, степпер — 5 компактных шагов без переполнения (`whitespace-nowrap`, `min-w-0 flex-1`, `sm:min-w-[74px]`); правая колонка `<aside>` ограничена `xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto`. Замеры `diag-laptop2.cjs`/`laptop-shots2.cjs`: 1024×600, 1280×720, 1366×768, 1536×864, 1920×1080, 390×844 — `scrollWidth == innerWidth`, `stepperClip = 0`; aside 531–631 px на ноутбуках, целиком в экране. (2) сложность — шаг 6 «Сложность» убран (осталось 5 шагов); в `calculator.ts` добавлены `calculatePriceRange` (мин/макс по коэффициентам), `formatPriceRange`, `buildOrderText` пишет «Ориентировочная стоимость: от … до …», без строки «Сложность»; в калькуляторе и сводке показывается диапазон с пояснением «точную сумму мастер назовёт после просмотра макета»; `calculatePrice`/`COMPLEXITY_ORDER` сохранены для `AdminPrices`. Обновлены тексты (`kalkulyator/page.tsx` — description без «сложность», README, PROGRESS, этот журнал) и QA-скрипты (`qa-live-calc.cjs`, `qa-live-admin.cjs`, `qa-live-settings.cjs`, `qa-run.cjs`, `qa-admin.cjs`, `laptop-shots.cjs`). Прогоны на dev: `qa-live-calc.cjs` 10 PASS / 0 ISSUES, `qa-live-settings.cjs` 4 PASS / 0 ISSUES, `qa-live-public.cjs` 19 PASS / 0 ISSUES. `out/` пересобран после остановки dev; статический QA: см. ниже.
- **Пересборка `out/` после правок калькулятора (29.12):** `npm run build` — успешно (21 маршрут; dev остановлен → собран `out/` → dev перезапущен на `http://localhost:3000`). Проверка `out/`: старых текстов («Насколько сложная», «шесть простых», «Шаг 6», «изделие, размер вышивки и сложность») — 0 совпадений; новые тексты («пять простых», «Диапазон зависит от сложности») на месте. Статический QA (`static-server.mjs` на 4173): `qa-run.cjs` — все страницы ok, калькулятор показывает диапазон `800 ₽ – 1 440 ₽` и текст заказа «от 800 ₽ до 1 440 ₽» (1 ожидаемый 404 в консоли); `qa-admin.cjs` — 17 PASS, 0 ISSUES (включая «calculator uses updated price (900–1 540 range)»). Dev: `qa-live-calc.cjs` — 10 PASS, 0 ISSUES; `qa-live-settings.cjs` — 4 PASS, 0 ISSUES; `qa-live-admin.cjs` — 20 PASS, 0 ISSUES; `qa-live-public.cjs` — 19 PASS, 0 ISSUES. Замеры ноутбучных вьюпортов (`laptop-shots2.cjs`/`diag-laptop2.cjs`): 1024×600, 1280×720, 1366×768, 1536×864, 1920×1080, 390×844 — без горизонтального переполнения, степпер не обрезан, правая колонка влезает в экран.
- **Логотип обновлён (29.12, вечер):** по чистым референсам вывески перерисован логотип-матрёшка (без букв и лица: голова-кольцо с 4 дырами-пуговицами, зелёное тело, узел с лепестками) в палитре сайта (`#7B2CBF`, `#B5E74D`, `#2A1740`, `#FFFFFF`). Заменены `public/logo.svg` (квадратный viewBox `-555.6 -0.6 1111.2 1111.2`, фон прозрачный), `public/logo.png`, `src/app/icon.png`, `src/app/apple-icon.png`, `src/app/favicon.ico`, `public/og-image.jpg` (новый логотип в OG-обложке; в `scripts/generate-assets.mjs` обновлено его позиционирование). Аватарки для соцсетей (1024/512/256, фиолетовый фон `#7B2CBF`) — в `avatar/`. Отклонённый черновик `logo-v2/` удалён. `out/` пересобран (`npm run build`), dev перезапущен.
- **Иконка MAX (29.12, вечер):** в `src/components/ui/SocialIcons.tsx` самодельный пузырь с буквой «M» заменён на фирменный знак MAX (исходник — `Max_logo_black-256x256.png`, обведён в вектор-контур `MAX_PATH`, viewBox `-12 -12 280 280`, заливка `currentColor`, `fillRule="evenodd"`), поэтому иконка автоматически подхватывается во всех местах (шапка, подвал, контакты, калькулятор, `/o-nas`). `tsc` и `lint` — 0, `out/` пересобран (в бандле новый контур, старого нет), `qa-live-public.cjs` — 19 PASS / 0 ISSUES, `qa-run.cjs` на `out/` — ok (1 ожидаемый 404).
- **Сквозной аудит вёрстки и функций (29.12, вечер):** прогнаны все QA-скрипты на dev (`qa-live-public` 19 PASS, `qa-live-calc` 10 PASS, `qa-live-admin` 0 ISSUES, `qa-live-settings` 0 ISSUES) и на статике `out/` (`qa-run` ok + 1 ожидаемый 404, `qa-admin` 0 ISSUES); калькулятор на 6 вьюпортах (`diag-laptop2.cjs`: 1024×600, 1280×720, 1366×768, 1536×864, 1920×1080, 390×844 — `clip=0`, `scrollW==innerW`, правая колонка влезает). Новый сквозной свип `%TEMP%\opencode\qa\ui-sweep.cjs`: 9 маршрутов × 13 вьюпортов (320, 360, 390, 414, 430, 768, 820, 1024, 1280, 1366, 1440, 1536, 1920) — 117 ячеек, 0 переполнений/вылезающих элементов; админка на 320/390/768/1280 — ok. **Найдено и исправлено только на 320px:** (1) в `Logo.tsx` подпись «машинная вышивка · Чита» скрыта до 360px (`hidden min-[360px]:block`) — шапка перестала вылезать; (2) на `/kontakty` сетке добавлен `grid-cols-1` (иначе implicit-колонка растягивалась до min-content 312px), кнопка «Маршрут в Яндекс Картах» переносится на узких экранах (`whitespace-normal`, `h-auto`). После фиксов: `tsc` 0, `lint` 0, `out/` пересобран, dev перезапущен, QA снова зелёные.
- **Фото Ирины — кандидаты (29.12, вечер):** нашлась папка `CrossDevice\OnePlus 15 (2)\storage\мама фото` — 65 уникальных снимков забега в Чите (Ирина в белой футболке, номер 4321; архивы `.zip`/`.7z` там же — те же фото + дубли, проверено по MD5). Оригиналы скопированы в `photos/irina/` как `irina-01.jpg` … `irina-65.jpg` (+ `preview-1..3.jpg` — листы превью, `index.csv` с исходными именами, `README.md`). Папка `photos/` добавлена в `.gitignore`, в сборку не попадает. Ждём выбор пользователя; выбранное положить в `public/images/irina.jpg` и заменить заглушку с буквой «И» в `/o-nas`.
- **Фото работ из интернета (29.12, вечер):** из официальных страниц студии собраны фото работ в `photos/web/` — все 13 альбомов сообщества ВК (`vk.ru/swoya_istoriya`, группа 46126471; 346 из 347 фото, одно в VK отдаёт 404) + 9 уникальных фото с Яндекс Карт; после удаления дублей — 349 шт., сжаты до 1400 px JPEG q80 (57,6 МБ). Разложены по 14 папкам (`01-hoodies` … `14-yandex-maps`: худи, футболки, халаты, полотенца, парные, подушки, фартуки, логотипы, игрушки/метрики, шопперы, вышивка по фото, посты сообщества, ткани, Яндекс Карты), в каждой — постраничные превью в `00-previews/`, общий `index.csv` (ссылки на фото ВК) и `README.md`. Папка `photos/` в `.gitignore`, в сборку не попадает. Ждём выбор пользователя. В README отмечено: на фото есть имена клиентов и чужие бренды — согласовать с Ириной перед публикацией.
- **Кадры из видео с Ириной за работой (29.12, вечер):** из ролика `video_2026-12-29_22-14-25.mp4` (с рабочего стола, 64,9 с, 1080×1920, рилс студии с субтитрами и знаком `@swoya_istoriya`) извлечены кадры в `photos/irina-video/`: `full/` — 12 полных кадров 1080×1920, `clean/` — 8 подготовленных кадров для сайта (три полных без субтитров: 0.15 с, 6.15 с, 30.2 с; остальные — кропы 4:5 и др. без субтитров и знака), `previews/clean-sheet.jpg` — лист превью, `README.md` — таблица с таймкодами. Лучшие для блока «Основатель»: портреты с машиной (12.9 с, 13.6 с) и в шоуруме с халатом (31.2 с). Ждём выбор пользователя.
- **Чистка проекта от лишних фото (29.12, вечер):** маме не понравились кадры из видео, фото для портфолио будут выбирать вручную. Из `photos/` убрано всё, кроме фото работ: личные фото Ирины (`photos/irina/`, 65 шт.), кадры из видео (`photos/irina-video/`), превью-листы, витрина тканей (78 фото), фасад/зал с Яндекс Карт (9), старые варианты логотипа (4) — перемещены в `%TEMP%\opencode\irina-web\removed-from-project\`; `photos/web/` переименована в `photos/portfolio/` — 11 папок по категориям (258 фото работ, JPEG до 1400 px, 41,7 МБ) + обновлённый `index.csv` и `README.md`. Из корня убраны служебные `build.log` и `tsconfig.tsbuildinfo`, в `.gitignore` добавлено `*.log`; `avatar/` (аватарки для соцсетей) оставлен. Две пустые папки `photos\web` и `photos\irina-video` на момент чистки заняты процессом-просмотрщиком и не удалились — удалить после закрытия проводника/просмотра. Сайт не затронут (`photos/` в `.gitignore`, в сборку не входит), dev отвечает 200.
- **Новый логотип VK (29.12, вечер):** по присланной картинке в `src/components/ui/SocialIcons.tsx` старый самодельный глиф «VK в рамке» заменён на обновлённый фирменный знак VK (скруглённый квадрат с монограммой; контур `VK_PATH` из Simple Icons, viewBox 24×24, `transform="translate(1.5 1.5) scale(0.875)"`, заливка `currentColor`). Иконка автоматически обновилась везде: шапка (ПК), мобильное меню, подвал, пилюли на `/kontakty`, кнопка «Написать во ВКонтакте» в калькуляторе, FAQ, карточка портфолио, CTA-блок. Проверено скриншотами (тёмная тема, 2x): читается на 20–44 px; `tsc` 0, `lint` 0, `npm run build` (dev остановлен → собран `out/` → dev перезапущен, HTTP 200), в бандле `out/` новый контур есть, старого текстового глифа нет.
- **Серверная часть: портфолио под реальные категории (29.12, вечер):** демо-категории (`gift/corporate/kids/auto/patch`) заменены на 11 реальных из `photos/portfolio/` (`hoodies`, `tshirts`, `robes`, `towels`, `paired`, `pillows`, `aprons`, `logos`, `toys-metrics`, `shoppers`, `photo-embroidery`) в `src/types/index.ts`, `src/config/catalog.ts` (`CATEGORY_ORDER`/`CATEGORIES`), `src/lib/data/seed.ts`, `PortfolioView.tsx` (счётчики строятся из `CATEGORY_ORDER`), `PortfolioCard.tsx`/`PortfolioModal.tsx` (безопасный label), `UslugiView.tsx` (3 блока услуг → новые категории), `AdminPortfolio.tsx` (дефолт `hoodies`, счётчики, текст удаления), `supabase/schema.sql` (CHECK на 11 категорий + идемпотентная миграция старых демо-категорий). В `DataProvider.tsx`: миграция старых демо-данных в localStorage (`migrateDemoPortfolio`, сверка с сидами по `image_url`), а в режиме Supabase при замене фото и удалении работы старый файл удаляется из bucket `portfolio-images` (`portfolioStoragePath`/`removePortfolioFile`, best-effort). Новый `supabase/README.md` — пошаговая инструкция (регистрация → проект Frankfurt → SQL → админ → отключить signup → ключи → проверка), README обновлён. Проверки: `tsc` 0, `lint` 0, `npm run build` ок (dev остановлен → `out/` пересобран → dev перезапущен, HTTP 200), `qa-live-public.cjs` 19 PASS / 0 ISSUES (12 фильтров, счётчики сходятся), `qa-live-admin.cjs` 0 ISSUES, `qa-live-calc.cjs` 10 PASS / 0 ISSUES, `qa-live-settings.cjs` 0 ISSUES; статика `out/`: `qa-run.cjs` — все страницы ok (1 ожидаемый 404 в консоли), `qa-admin.cjs` — 0 ISSUES. QA-скрипты в Temp поправлены под новые категории (`kids` → `toys-metrics`, «Подарки» → «Худи», 6 → 12 табов). Также обновлено SEO-описание `/portfolio` (`src/app/(site)/portfolio/page.tsx`) под реальные категории. Вживую режим Supabase ещё не проверялся — ждём регистрации и ключей.
- **Не сделано:** реальные фото/тексты/отзывы; Supabase (код и схема готовы, нужны регистрация и ключи); GitHub; смена демо-пароля. Подробности — разделы 5–7.

---

## 1. Где что лежит

| Что | Путь |
| --- | --- |
| Проект (исходники) | `C:\Users\Админ\Desktop\swoya-istoriya` |
| Собранный статический сайт | `C:\Users\Админ\Desktop\swoya-istoriya\out` (создаётся `npm run build`) |
| Документация для заказчика/разработчика | `README.md` в корне проекта |
| SQL для Supabase | `supabase\schema.sql` |
| Инструкция по подключению Supabase | `supabase\README.md` |
| Workflow GitHub Pages | `.github\workflows\deploy.yml` |
| Генератор логотипа/OG/демо-иллюстраций | `scripts\generate-assets.mjs` (SVG-исходники кэшируются в `demo-src\`) |
| Ярлык запуска на рабочем столе | `C:\Users\Админ\Desktop\Своя история — открыть сайт.cmd` (двойной клик: если сервер не запущен — запускает `npm run dev` скрыто, ждёт до 60 с и открывает http://localhost:3000; если уже запущен — просто открывает сайт). Копия-исходник: `Запустить сайт.cmd` в корне проекта |
| Лог фонового сервера (после запуска ярлыком) | `dev-server.log` в корне проекта |
| QA-скрипты Playwright (временные, в Temp) | `C:\Users\Админ\AppData\Local\Temp\opencode\qa\` — `static-server.mjs`, `qa-run.cjs` (публичные страницы), `qa-admin.cjs` (админка) |

Git в проекте **не инициализирован** (Git/GitHub CLI на машине не установлены), коммитов и пушей нет.
Supabase **не подключён** — сайт в демо-режиме.

## 2. Как запустить и проверить

```powershell
cd C:\Users\Админ\Desktop\swoya-istoriya
npm install          # уже выполнено
npm run dev          # http://localhost:3000
npm run build        # статический экспорт в out/ (22 страницы)
npm run lint         # ESLint
npx tsc --noEmit     # проверка типов
```

Посмотреть собранный сайт без Next: `npx serve out` (или `node <qa>\static-server.mjs <проект>\out 4173` и открыть `http://127.0.0.1:4173`).

Повторный прогон автотестов (нужен запущенный `static-server.mjs` на порту 4173 из папки `out`,
Playwright установлен в `...\Temp\opencode\pw`):

```powershell
cd C:\Users\Админ\AppData\Local\Temp\opencode\qa
node qa-run.cjs      # публичные страницы (desktop 1440 + mobile 390), калькулятор, портфолио, темы
node qa-admin.cjs    # админка на мобильном вьюпорте: вход, CRUD, цены, FAQ, отзывы, выход
```

> В `qa-run.cjs` единственное «замечание» — `404` в консоли от намеренного перехода на
> `/net-takoy-stranicy/` (проверка страницы 404). Это норма.
> Скриншоты складываются в `...\Temp\opencode\qa\shots\`.

## 3. Что сделано (всё перечисленное работает и проверено)

### Стек и конфиг
- Next.js **14.2.35** (App Router, TypeScript), `output: "export"`, `trailingSlash: true`,
  `images.unoptimized: true`, опциональный `basePath` из `NEXT_PUBLIC_BASE_PATH`.
- Tailwind CSS 3.4 (семантические токены в `src/app/globals.css` и `tailwind.config.ts`), Framer Motion
  (`MotionConfig reducedMotion="user"`), `lucide-react` 1.96, `@supabase/supabase-js` 2.x.
- Шрифты локально: `@fontsource-variable/comfortaa` (`font-display`) и `@fontsource-variable/inter`
  (`font-sans`), импорт в `src/app/layout.tsx`. Без запросов к Google Fonts.
- Цвета: primary `#7B2CBF`, акцент-лайм `#B5E74D`, тёмная тема по умолчанию (`<html class="dark">`),
  светлая — по `localStorage['si-theme'] = 'light'` (скрипт без «вспышки» в `<head>`).
- В dev-режиме Next рисует значок-индикатор в левом нижнем углу — в собранном сайте его нет.

### Публичные страницы (`src/app/(site)/...`)
| Маршрут | Файлы |
| --- | --- |
| `/` | `(site)/page.tsx` → `components/home/HomeView.tsx` |
| `/uslugi` | `(site)/uslugi/page.tsx` → `components/pages/UslugiView.tsx` |
| `/portfolio` | `(site)/portfolio/page.tsx` → `components/portfolio/PortfolioView.tsx` (+ `PortfolioCard`, `PortfolioModal`) |
| `/kalkulyator` | `(site)/kalkulyator/page.tsx` → `components/calculator/CalculatorView.tsx` (+ `ProductMockup`) |
| `/o-nas` | `(site)/o-nas/page.tsx` |
| `/faq` | `(site)/faq/page.tsx` → `components/pages/FaqView.tsx` |
| `/otzyvy` | `(site)/otzyvy/page.tsx` → `components/pages/ReviewsView.tsx` |
| `/kontakty` | `(site)/kontakty/page.tsx` |
| 404 | `src/app/not-found.tsx` (отдаётся как `out/404.html`) |

- Общий каркас: `components/layout/Header.tsx` (sticky, меню, соцсети-иконки, `ThemeToggle`,
  «Рассчитать»), `MobileMenu.tsx` (бургер, блокировка скролла, `min-h-[44px]`), `Footer.tsx`,
  `(site)/layout.tsx` (skip-link, `<main id="main-content">`), `(site)/template.tsx` (плавное
  появление страницы).
- Портфолио: фильтры-вкладки (Все, Подарки, Корпоратив, Детское, Авто, Шевроны) со счётчиками,
  по 12 работ + «Показать ещё N», модальное окно с фото, описанием, ценой, кнопками
  «Рассчитать похожий заказ» (→ `/kalkulyator`) и «Хочу так же — написать во ВКонтакте».
- Калькулятор: 5 шагов (изделие → референс → размеры → место → основа) + результат. Сложность у
  заказчика не спрашивается: показывается предварительный диапазон от минимального до максимального
  коэффициента, точную сумму мастер называет после просмотра макета.
  Референс читается через `FileReader` в память (drag&drop / выбор файла / удалить / зум 1–3×),
  никуда не отправляется. Галочка «Пропорционально» берёт пропорции из референса (если он есть)
  либо из уже введённой стороны. Места вышивки фильтруются по `ITEM_TYPES[type].positions`.
  Справа — живой предпросмотр `ProductMockup` (SVG-силуэт изделия + рамка вышивки в см, можно
  наложить референс). Результат: крупная сумма, разбивка по формуле, текст заказа в `<pre>`,
  «Скопировать текст» (с fallback), «Написать во ВКонтакте» (копирует текст и открывает
  `vk.ru/swoya_istoriya`), «Изменить параметры», «Смотреть похожие работы», «Новый расчёт».
- `/faq`: аккордеон (`components/ui/Accordion.tsx`), первый вопрос раскрыт, сайдбар «Не нашли
  ответ?»; если вопросов нет — заглушка.
- `/otzyvy`: пока `reviews.length === 0` — заглушка «Здесь скоро появятся отзывы»; иначе карточки
  с оценкой-звёздами, текстом, автором, источником и датой.
- `/kontakty`: телефон, адрес, часы, соцсети, iframe карты Яндекса (`siteConfig.map.embedUrl`),
  кнопка «Маршрут в Яндекс Картах», внешние ссылки на Яндекс Карты и 2ГИС.
- `/o-nas`: блок основательницы (сейчас — градиентная заглушка с буквой «И», фото Ирины нужно
  добавить), текст-черновик, цифры, таймлайн 2016 → «Сегодня», галерея «фото мастерской»
  (демо-иллюстрации), принципы, карточка-приглашение в студию, `CtaBand`.

### Админка (`src/app/admin/...`, `noindex`)
| Маршрут | Компонент | Что умеет |
| --- | --- | --- |
| `/admin` | `admin/page.tsx` | клиентский редирект на `/admin/portfolio` или `/admin/login` |
| `/admin/login` | `admin/login/page.tsx` | вход (логин + пароль, показать/скрыть пароль), подсказка демо-доступа в демо-режиме, ошибка «Неверный логин или пароль.» |
| `/admin/portfolio` | `components/admin/AdminPortfolio.tsx` | список с поиском и фильтром по категориям, добавление/редактирование (модалка), drag&drop фото (JPG/PNG/WebP ≤ 5 МБ), валидация (название обязательно + фото обязательно, обе ошибки показываются сразу), цена — только цифры, удаление с подтверждением, баннер демо-режима и кнопка «Сбросить демо-данные» |
| `/admin/prices` | `components/admin/AdminPrices.tsx` | пояснение формулы, общие «Шаг округления» и «Минимальная стоимость», 8 секций изделий по 6 полей (база, ₽/см², пошив, 3 коэффициента), живой пример «10 × 10 см», валидация, липкая панель «Сохранить / Отменить», «Стандартные значения» (заполняет черновик, сохраняет пользователь) |
| `/admin/faq` | `components/admin/AdminFaq.tsx` | список вопросов и ответов, добавить/изменить (модалка, оба поля обязательны), удалить с подтверждением |
| `/admin/reviews` | `components/admin/AdminReviews.tsx` | список отзывов (звёзды, автор, источник, дата, средняя оценка), добавить/изменить (оценка 1–5 кнопками-звёздами, автор и текст обязательны, источник с подсказками), удалить с подтверждением; подсказка про заглушку на `/otzyvy` |

- Все страницы админки обёрнуты в `AdminShell` (`components/admin/AdminShell.tsx`): проверка входа
  (`useAuth`) → редирект на `/admin/login`; шапка с логотипом, бейджем режима («Демо-режим» /
  «Supabase»), ссылками «Открыть сайт» и «Выйти», пилюлями-вкладками (Портфолио / Цены и формулы /
  FAQ / Отзывы), горизонтально прокручиваемыми на телефоне.
- Формы сделаны под телефон: крупные поля, кнопки ≥ 44 px, модалки на всю ширину с прокруткой.

### Данные и провайдеры
- `src/components/providers/`: `AppProviders` (Theme + Toast + Auth + Data + MotionConfig),
  `ToastProvider` (`useToast().toast(message, "success" | "error" | "info")`), `AuthProvider`
  (`useAuth`: `mode: "demo" | "supabase"`, `user`, `loading`, `login(login, password)`, `logout()`),
  `DataProvider` (`useData`: `portfolio`, `pricing`, `settings`, `faq`, `reviews`, `loading`,
  `refresh()`, `uploadPortfolioImage(file)`, `createPortfolio`, `updatePortfolio`, `deletePortfolio`,
  `savePricing(pricing, settings)`, `saveFaqItem({id?, question, answer})`,
  `deleteFaqItem(id)`, `saveReviewItem({id?, author, text, rating, source})`, `deleteReviewItem(id)`).
- Демо-режим (если не заданы `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_ANON_KEY`):
  - стартовые данные из `src/lib/data/seed.ts`: 14 работ, 8 строк цен, настройки калькулятора
    `{ rounding: 10, minPrice: 0 }`, 5 вопросов FAQ, отзывов нет;
  - хранение в `localStorage`: `si_demo_portfolio_v1`, `si_demo_pricing_v1`, `si_demo_settings_v1`,
    `si_demo_faq_v1`, `si_demo_reviews_v1`, флаг входа `si_demo_auth`; тема — `si-theme`;
  - вход: логин/пароль из `NEXT_PUBLIC_ADMIN_LOGIN` / `NEXT_PUBLIC_ADMIN_PASSWORD`
    (по умолчанию `rockqed` / `123456788`);
  - загрузка фото: сжатие на клиенте до 1000 px, WebP q 0.74, data-URL в localStorage (лимит ~5 МБ;
    при переполнении — понятная ошибка с русским текстом);
  - `useEffect` в `DataProvider` подгружает localStorage после монтирования (SSR и первый рендер
    детерминированы — стартовые данные, без hydration mismatch).
- Режим Supabase (обе переменные заданы): `getSupabase()` в `src/lib/supabase/client.ts`;
  таблицы `portfolio`, `pricing`, `settings`, `faq`, `reviews`; bucket `portfolio-images`, путь
  `portfolio/{uuid}.{webp|jpg|png}` (сжатие 1200 px, WebP q 0.82); вход — `signInWithPassword` с
  email `NEXT_PUBLIC_ADMIN_EMAIL` (если введён логин `rockqed` или сам email); портфолио и отзывы
  в новой базе изначально пустые.
- `src/lib/calculator.ts`: `calculatePrice(...)` (формула + minPrice + округление вверх до шага),
  `buildOrderText(...)`, `findPricingRow`, `getComplexityMultiplier`, `defaultPricingRow`.
  Проверено: футболка 10 × 10 см, «Средняя» (×1.3), своё изделие, ставка 8 ₽/см² → **1 040 ₽**.
- `src/lib/utils.ts`: `cn`, `formatPrice` (неразрывный пробел перед ₽), `formatNumber`, `formatCm`,
  `formatDate`, `withBase(path)` (добавляет `NEXT_PUBLIC_BASE_PATH` к локальным путям),
  `uid`, `clamp`, `safeNumber`, `plural`, `sanitizePhone`.
- `src/lib/image.ts`: `validateImageFile`, `fileToDataUrl`, `compressImage`,
  `ACCEPTED_IMAGE_ACCEPT`, `ACCEPTED_IMAGE_TYPES`, `MAX_IMAGE_BYTES` (5 МБ).

### Контент и конфиги
- `src/config/site.ts`: название, телефон `+7 964 465-33-00` (`tel:+79644653300`), адрес
  «ТЦ Фестиваль, ул. Костюшко-Григоровича, 44, 2 этаж, бутик 55, Чита, 672000», часы Пн–Пт
  10:00–18:00, соцсети (ВКонтакте, Instagram, MAX → `https://web.max.ru/40448964`), карта Яндекса
  (org `133428970057`, координаты 52.03822 / 113.496396), 2ГИС, SEO-поля. **WhatsApp нигде нет.**
- `src/config/catalog.ts`: `CATEGORIES` (gift, corporate, kids, auto, patch), `CATEGORY_ORDER`,
  `POSITIONS`, `ITEM_TYPES` (8 типов: tshirt, hoodie, towel, robe, pillow, metric, patch, custom;
  у каждого свои допустимые места вышивки), `COMPLEXITIES` (simple/medium/complex),
  `ITEM_TYPE_ORDER`, `DEFAULT_CALCULATOR_SETTINGS`.
- `src/config/nav.ts`: `NAV_LINKS`, `FOOTER_LINKS`, `normalizePath`, `isActivePath`.
- `src/types/index.ts`: `Category`, `PortfolioItem`, `PricingRow`, `PricingInput`, `CalculatorSettings`,
  `FaqItem`, `ReviewItem`, `ItemType`, `PositionId`, `ComplexityId` и др.

### Брендинг и ассеты
- `scripts/generate-assets.mjs` (запуск `node scripts/generate-assets.mjs`) генерирует:
  `public/demo/*.webp` — 14 демо-обложек («Халат», «Худи с именем», «Метрика „Мирон“», «Футболки
  для команды», «Детское толстовка с динозавриком», «Худи с логотипом на спине», «Детское
  полотенце с зайкой», «Шеврон „Забайкалье“», «Поло с логотипом компании», «Подушка-подголовник
  в авто», «Полотенце с цветочным венком», «Нашивка с фамилией», «Фартук для кофейни», «Чехлы на
  подголовники»), `public/images/studio.webp`, `public/images/threads.webp`, `public/logo.svg`,
  `public/logo.png`, `public/og-image.jpg` (1200×630), `src/app/icon.png`, `apple-icon.png`,
  `favicon.ico`. Это **временные иллюстрации** до реальных фото.
- Важно: AI-генерация изображений в окружении недоступна (ошибка `Invalid credential`) — не тратить
  на неё попытки; иллюстрации сделаны кодом (SVG → sharp → WebP).

### SEO и служебное
- `src/app/layout.tsx`: title-шаблон `%s — Своя история`, description, keywords, canonical,
  Open Graph / Twitter (`/og-image.jpg`), `metadataBase` из `NEXT_PUBLIC_SITE_URL`, viewport +
  `themeColor`, JSON-LD `LocalBusiness` (адрес, гео, часы, соцсети, услуги).
- У каждой страницы свой `metadata` (title, description, `alternates.canonical`, `openGraph` с
  `images: ["/og-image.jpg"]`).
- `scripts/generate-sitemap.mjs` автоматически запускается перед `npm run dev` и `npm run build`
  (`predev` / `prebuild`) и создаёт `public/sitemap.xml` (8 публичных страниц, адрес берётся из
  `NEXT_PUBLIC_SITE_URL` или `.env.local`); вручную — `npm run sitemap`. Файл в `.gitignore`.
  `src/app/robots.ts` при сборке создаёт `out/robots.txt` (Allow `/`, Disallow `/admin`, Host,
  Sitemap). В `out/` также есть `404.html`, `.nojekyll`.
  (Раньше sitemap был маршрутом `src/app/sitemap.ts`, но в Next 14.2 с `output: "export"` он отдавал
  500 в dev-режиме, поэтому вынесен в статический файл.)
- `src/app/admin/layout.tsx`: `robots: { index: false, follow: false }`.
- `supabase/schema.sql`: идемпотентно создаёт таблицы + индексы + триггеры `updated_at`, включает
  RLS (SELECT — `anon, authenticated`; INSERT/UPDATE/DELETE — только `authenticated`), создаёт
  bucket `portfolio-images` (public, 5 МБ, jpeg/png/webp) и политики `storage.objects`, заполняет
  `pricing` (8 строк), `settings` (`calculator`), `faq` (5 вопросов, только если таблица пуста).
  Портфолио и отзывы не заполняет намеренно.
- `.github/workflows/deploy.yml`: сборка на Node 20, `npm ci` → `npm run build` → `upload-pages-artifact`
  → `deploy-pages`; `NEXT_PUBLIC_BASE_PATH` и `NEXT_PUBLIC_SITE_URL` вычисляются автоматически
  (репозиторий `swoya-istoriya` → `/swoya-istoriya`, `*.github.io` → корень; переменная
  `CUSTOM_DOMAIN=true` — для своего домена); Supabase и админ-переменные берутся из Variables/Secrets.
- `README.md` — переписан полностью: запуск, страницы, калькулятор, админка, демо-режим и его
  ограничения, предупреждение о смене пароля, таблица переменных окружения, пошаговое подключение
  Supabase, публикация на GitHub Pages, SEO, структура проекта, чек-лист «что заменить».
- `.env.example` и `.env.local` (в `.gitignore`): `NEXT_PUBLIC_SITE_URL=https://swoya-istoriya.ru`,
  пустые `NEXT_PUBLIC_BASE_PATH` и Supabase-ключи, `NEXT_PUBLIC_ADMIN_LOGIN=rockqed`,
  `NEXT_PUBLIC_ADMIN_PASSWORD=123456788`, `NEXT_PUBLIC_ADMIN_EMAIL=rockqed@swoya-istoriya.ru`.

## 4. Результаты проверок (27.12.2026)

- `npx tsc --noEmit` — 0 ошибок; `npm run lint` — 0 предупреждений; `npm run build` — успешно,
  22 статических маршрута, `out/` содержит все страницы, `sitemap.xml`, `robots.txt`, `404.html`.
- Тест сборки с `NEXT_PUBLIC_BASE_PATH=/swoya-istoriya`: все `_next`-ассеты, ссылки, демо-картинки
  и шрифты в CSS получили префикс; `og:image`/canonical строятся от `NEXT_PUBLIC_SITE_URL`.
  После теста `out/` пересобран без basePath.
- `qa-run.cjs` (Edge headless, 1440×900 и 390×844): все 10 маршрутов + 404 открываются, горизонтального
  переполнения нет, светлая/тёмная темы работают, «Показать ещё» (12 → 14) и фильтр «Подарки» (3)
  работают, модалка открывается, калькулятор (Футболка → пропустить референс → 10×10 → Грудь слева →
  Принесу своё → Средняя) даёт **1 040 ₽** и корректный текст заказа.
- `qa-admin.cjs` (390×844, Edge headless): 18 шагов — **все PASS, 0 issues**: guard-редирект,
  неверный пароль, вход `rockqed` / `123456788`, валидация пустой формы, загрузка фото и создание
  работы (видна на `/portfolio` и открывается в модалке), редактирование, удаление с подтверждением,
  изменение цены футболки (пример 900/1 140/1 540 ₽), отмена, сохранение после перезагрузки, учёт
  новой цены калькулятором (1 140 ₽), «Стандартные значения», сброс демо-данных, FAQ (валидация,
  добавление → виден на `/faq`, удаление), отзывы (пусто → добавить → виден на `/otzyvy`, заглушка
  исчезает → удалить → заглушка возвращается), выход и guard, скриншоты админки и светлой темы.
- Визуально просмотрены скриншоты всех публичных страниц (тёмная/светлая), мобильные главная,
  калькулятор, портфолио, вход в админку, админка на телефоне и десктопе — вёрстка цельная.

### Проверка в реальном времени (29.12.2026, `next dev` → http://localhost:3000)

Прогнаны живые сценарии в Edge headless (Playwright) против dev-сервера; скрипты и логи —
`C:\Users\Админ\AppData\Local\Temp\opencode\qa\qa-live-*.cjs` / `live-*.log`, скриншоты — `shots-live*`.

- **Найдено и исправлено по ходу живых прогонов:**
  1. Главная: у `openGraph` в `src/app/(site)/page.tsx` не было картинки (перекрывался родительский OG) —
     добавлены `images` (`/og-image.jpg` 1200×630), `type/locale/siteName/url` и `twitter`-карточка.
  2. `PortfolioCard.tsx`: React-предупреждение «AnimatePresence popLayout requires ref» — компонент стал
     `forwardRef`, `ref` повешен на `motion.article`.
  3. `Header.tsx`: мобильное меню рендерилось внутри `<header>` с `backdrop-blur` — `backdrop-filter`
     создаёт containing block для `position: fixed`, и полноэкранное меню сжималось до высоты шапки (~64px).
     Шапка переписана: `<MobileMenu>` рендерится соседним элементом вне `<header>` (через фрагмент).
     После фикса проверены: полная высота оверлея, блокировка скролла, закрытие по фону/Escape, переходы.
  4. `CalculatorView.tsx`: чекбокс «Пропорционально» **без референса** не работал до повторного переключения.
     Введены `lastEditedRef` + `resolveAspectFor(field)` (фиксируем соотношение только при переходе на другое
     поле и только для корректной пары в пределах 1–150 см), `ratioLock` сбрасывается при очистке поля/сбросе.
     Проверено: 10×20 → ширина 30 даёт высоту 60; высота 10 → ширина 5; переключение off/on фиксирует 2;
     очистка + ввод новой высоты задаёт новое соотношение.
  5. Мелочь в разбивке цены: площадь и `₽/см²` печатались с 1 знаком (`92,3 см²` / `8 ₽/см²`) — теперь
     площадь с 2 знаками (`92,25 см²`), цена за см² — без лишних нулей.
- **`qa-live-public.cjs` — 19 PASS, 0 ISSUES** (2 намеренно игнорируемых dev-шума): все 10 маршрутов,
  один `h1`, title/description/OG/canonical, отсутствие WhatsApp, внешние ссылки (`noopener`), внутренние
  ссылки и якоря, robots/sitemap (8 страниц), тема (тумблер + localStorage + переживает перезагрузку/переходы),
  шапка и `aria-current`, главная (CTA, 6 работ, модалка, закрытие по фону, разблокировка скролла), услуги,
  портфолио (12→14, счётчики фильтров, сброс пагинации, модалка, Escape/Enter, CTA, ВКонтакте), FAQ
  (аккордеон, один открыт), отзывы (заглушка), о нас, контакты (телефон, соцсети, карта, маршрут, 2ГИС),
  кастомная 404, футер, мобильные версии всех страниц без горизонтального переполнения, мобильное меню,
  светлая тема.
- **`qa-live-calc.cjs` — 10 PASS, 0 ISSUES**: шаги 1–5 (гейтинг кнопок, 8 основ, референс: загрузка/зум/
  неверный тип/>5 МБ/удаление), валидация размеров (пусто, 0, >150, запятая, санитизация `12abc.5,7`),
  площадь, «Пропорционально» без референса, авто-размер по референсу, 14 полных UI-прогонов
  (все основы × пошив) — диапазоны и разбивка совпали с формулами (футболка 10×10 своё: 800 – 1 440 ₽,
  с пошивом 1 600 – 2 240 ₽; 1×1 → 10 – 20 ₽ и т.д.), шага «Сложность» и строки «Сложность» в сводке/заказе
  нет, бейдж пошива и блок «Своё изделие», шаг 5 (гейтинг, live-диапазон, навигация по степперу), результат:
  копирование в буфер + состояние кнопки + тост, ВКонтакте (открытие сообщества + копирование текста),
  «Изменить параметры» → шаг 5, «Новый расчёт», сброс из сайдбара, мобильный полный проход без переполнения.
- **`qa-live-admin.cjs` — 20 PASS, 0 ISSUES** (390×844, мобильная админка): guard `/admin` → логин, пустая
  форма («Введите логин и пароль.»), показ/скрытие пароля, неверный пароль, вход `rockqed` / `123456788`,
  валидация формы работы (название, фото), загрузка фото + создание, новая работа на `/portfolio` и в
  модалке, редактирование, удаление с подтверждением, цены (превью 900/1140/1540 ₽, «Есть несохранённые…»,
  отмена, сохранение + перезагрузка, учёт в калькуляторе 900 – 1 540 ₽), «Стандартные значения» + сброс демо-данных,
  FAQ (валидация, добавление → `/faq`, удаление), отзывы (пусто → добавить → `/otzyvy` без заглушки →
  удалить → заглушка вернулась), выход + guard, десктопные скриншоты и светлая тема.
- **`qa-live-settings.cjs` — 4 PASS, 0 ISSUES**: округление до 100 → 800 – 1 440 становится 800 – 1 500 ₽;
  минимальная сумма 5000 → 5 000 ₽; возврат стандартных значений и сброс демо-данных → снова 800 – 1 440 ₽.
- После правок: `npx tsc --noEmit` — 0 ошибок, `npm run lint` — чисто, `npm run build` — успешно (21 маршрут).
  Пересобранный `out/` проверен статически (`static-server.mjs` на 4173): `qa-admin.cjs` — 17 PASS,
  **0 ISSUES**; `qa-run.cjs` — 1 ISSUE, это намеренный 404-консоль при проверке `/net-takoy-stranicy`.
- Повторная пересборка `out/` 29.12 (после правок 18:14–18:17: «10 лет», без Telegram): `npm run build` — успешно
  (21 маршрут), dev остановлен → собран `out/` → dev перезапущен. В `out/` нет «7 лет», Telegram, WhatsApp
  (единственное совпадение `WhatsApp` — встроенный в чанки Next.js bot-регэксп, не контент сайта).
  `qa-run.cjs` на свежем `out/` — все страницы ok, 1 ожидаемый 404 в консоли; `qa-live-public.cjs` на dev —
  19 PASS, 0 ISSUES (включая проверки «10 лет» и отсутствия Telegram/WhatsApp).
- В `dev-server.log` после правок нет ошибок/предупреждений гидратации; встречается только информационное
  `allowedDevOrigins` от внешнего туннеля cloudpub (на продакшн-сборку не влияет). Dev-сервер оставлен
  запущенным на http://localhost:3000.

## 5. Что осталось / следующие шаги

1. **Показать заказчице** (Ирине) и собрать правки по текстам, составу блоков, ценам.
2. **Реальные фото** (сейчас везде временные иллюстрации):
   - работы — добавлять через `/admin/portfolio` (после подключения Supabase — чтобы их видели все);
     при желании заменить/удалить демо-записи в `src/lib/data/seed.ts` или почистить localStorage;
   - фото Ирины: положить `public/images/irina.jpg` и заменить блок-заглушку с буквой «И» в
     `src/app/(site)/o-nas/page.tsx` на `<img src={withBase("/images/irina.jpg")} … />`; тексты об
     Ирине там черновые — поправить;
   - фото мастерской — константа `STUDIO_SHOTS` в том же файле (сейчас `studio.webp`, `threads.webp`).
3. **Настоящие отзывы** — через `/admin/reviews` (в демо-режиме для предпросмотра, для сайта — после
   Supabase) либо вписать в `seedReviews` в `seed.ts`.
4. **Подключить Supabase** (код, схема и состав портфолио готовы — ждём регистрации и ключей):
   пошагово — в `supabase/README.md`: создать проект (регион Frankfurt) → выполнить
   `supabase/schema.sql` в SQL Editor → Authentication → Users → Add user (email, пароль,
   Auto Confirm) → отключить «Allow new users to sign up» → скопировать Project URL и
   publishable/anon key → прописать `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   и `NEXT_PUBLIC_ADMIN_EMAIL` в `.env.local` → пересобрать. После получения ключей проверить
   вживую (в режиме Supabase ещё не проверялось — не было проекта): вход по `rockqed`/email,
   загрузку/замену/удаление фото (файл должен появляться и удаляться в bucket `portfolio-images`),
   CRUD цен/FAQ/отзывов; при необходимости поправить адаптер в `DataProvider.tsx`.
5. **Публикация**: GitHub-репозиторий → push в `main` → Settings → Pages → Source: GitHub Actions
   (+ при необходимости Variables/Secrets из README). Либо любой статический хостинг из `out/`.
6. **Домен**: `NEXT_PUBLIC_SITE_URL`, `public/CNAME`, переменная `CUSTOM_DOMAIN=true` в GitHub.
7. **Перед публикацией сменить пароль** `NEXT_PUBLIC_ADMIN_PASSWORD` (или работать только через
   Supabase Auth) — демо-вход не является защитой.

## 6. Важные технические заметки (грабли)

- `lucide-react` 1.96 **не содержит** брендовых иконок (Instagram и т.п.), `SewingMachine`, `Ruble` —
  для соцсетей свой `src/components/ui/SocialIcons.tsx` (VK, Instagram, MAX), для ₽ —
  просто символ в тексте. Перед импортом новой иконки проверять наличие в установленном пакете.
- Все локальные картинки в коде идут через `withBase("/...")` и обычный `<img>` (в ESLint отключено
  правило `@next/next/no-img-element`), т.к. оптимизация Next не используется при статическом экспорте.
- `useData()` до `refresh()` отдаёт детерминированные стартовые данные — не заменять на пустые
  массивы, иначе сломается гидратация.
- Демо-загрузка фото ограничена квотой localStorage (~5 МБ на весь сайт): при переполнении
  `writeJson` бросает русскоязычную ошибку, админка показывает её тостом.
- `formatPrice` использует неразрывный пробел (`\u00A0`) перед `₽` — учитывать в тестах/поиске.
- В `Reveal` (`whileInView`) элементы изначально `opacity: 0`; в Playwright-скриншотах нужно
  доскроллить страницу и подождать ~0.9 с внизу, иначе блоки останутся невидимыми на full-page
  снимке (в `qa-run.cjs`/`qa-admin.cjs` это уже учтено).
- Страницы рендерятся статически. `robots.ts` работает как metadata route. Sitemap **не** держать
  в `src/app/sitemap.ts`: с `output: "export"` он падает с 500 в `next dev` — за него отвечает
  `scripts/generate-sitemap.mjs` (см. раздел 3).
- **`npm run build` нельзя запускать, пока работает `npm run dev`**: обе команды используют `.next`,
  сборка перетирает dev-кэш и dev-сервер начинает отдавать 500 на части маршрутов. После сборки нужно
  перезапустить dev (остановить процессы `npm run dev` / `next dev` / `start-server.js`, удалить `.next`,
  снова `Start-Process cmd /c "npm run dev > dev-server.log 2>&1"` и дождаться 200). Проверено 29.12.2026.
- Цифры для справки: футболка 10×10 своё изделие = 0 + вышивка 800…1 440 ₽ → диапазон **800 – 1 440 ₽**;
  с пошивом 800 ₽ → **1 600 – 2 240 ₽** (коэффициенты: простая ×1.0 = 800 ₽, средняя ×1.3 = 1 040 ₽,
  сложная ×1.8 = 1 440 ₽; средняя используется только в живом примере на `/admin/prices`).

## 7. Если контекст сброшен — с чего начать

1. Прочитать этот файл и `README.md`.
2. `cd C:\Users\Админ\Desktop\swoya-istoriya; npx tsc --noEmit; npm run lint; npm run build`.
3. Для визуальной проверки: запустить `static-server.mjs` из `...\Temp\opencode\qa` на `out` и
   прогнать `qa-run.cjs` / `qa-admin.cjs`; для проверки живого dev-сервера (нужен запущенный
   `npm run dev` на 3000) — `qa-live-public.cjs`, `qa-live-calc.cjs`, `qa-live-admin.cjs`,
   `qa-live-settings.cjs` с `QA_BASE=http://localhost:3000` (если папка Temp ещё существует; иначе
   скрипты легко восстановить по описанию в разделе 2 или проверять через `npm run dev`).
4. Продолжать с раздела 5 («Что осталось»).
