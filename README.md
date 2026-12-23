# Сокс у колі

Гра для Telegram (Mini App). Працює на Cloudflare Workers, кожен коміт у `main` публікується сам.

- `game/`: сама гра, копія з теки проєкту. Тут нічого не правимо руками.
  Зараз це затверджений знімок `telegram-2026-12-23` з теки проєкту, а не найновіші файли звідти.
- `telegram/shim.js`: запуск у Telegram і онлайн-кола замість можливостей Claude.
- `worker/index.js`: сервер. Кола друзів, бот, видача музики частинами для iPhone.
- `worker/photo.js`: підбір зачіски й одягу з фото через Claude. Вимкнено, доки немає секрету `ANTHROPIC_API_KEY`.
- `tools/build.mjs`: збирає `public/`. Cloudflare запускає його сам.

## Нова версія гри

```sh
npm ci
tools/sync.sh /шлях/до/socks-game
npm run dev      # перевірити
git add -A && git commit && git push
```

## Перший запуск

1. Cloudflare: Workers & Pages, Create application, GitHub, цей репозиторій. Назва `socks`, решту не міняти.
2. Worker `socks`: Settings, Variables and Secrets, додати секрет `BOT_TOKEN` з токеном від BotFather.
3. Відкрити https://socks.vaknationqq.workers.dev/setup. Повторно відкривати безпечно.

## Гра в групі

Додай бота в групу (кнопка «Додати в групу» в чаті з ботом). Він надішле кнопку «Грати», а `/play` надсилає її ще раз. Усі, хто заходить із цієї кнопки, потрапляють в одне коло. Коли в ньому 6 гравців, відкривається наступне.

Щоб кнопка відкривала гру одразу, у BotFather треба ввімкнути Main Mini App з адресою сайту: /mybots, бот, Bot Settings, Configure Mini App. Без цього кнопка веде через чат із ботом. Бот сам бачить, чи це ввімкнено.

## Якщо сайт не оновлюється

У Cloudflare: `socks`, Settings, Builds. Репозиторій має бути під'єднаний, гілка `main`. Збірка починається лише з нового коміту після під'єднання.

Якщо там написано, що проєкт від'єднано від Git: на GitHub відкрити Settings, Applications, Cloudflare Workers and Pages, Configure і додати `Socks` до вибраних репозиторіїв.

## Фото

Після згоди гравця фото йде до Claude (модель вказана в `worker/photo.js`), сервер його не зберігає. Працює лише з Telegram: сервер перевіряє підпис гравця. Ліміти: `PHOTOS_PER_PLAYER` (на гравця за весь час) і `PHOTOS_PER_DAY` (на всіх за добу) у `wrangler.jsonc`.

Токен бота і ключ Claude тримаємо лише в секретах Cloudflare, у репозиторії їх бути не повинно.
