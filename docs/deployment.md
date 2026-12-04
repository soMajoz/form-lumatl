# Публикация на Cloudflare

Проект использует **Workers Static Assets**, без серверного Worker-кода.
Текущий Worker — `form-lumatl`, основной домен — `lumatl.ru`.

Production HTML загружает публичные CSS, JS и favicon с
`https://form-lumatl.gagarinuletelnalunu123.workers.dev`. При проверке 04.12.2026
загрузка ресурсов с Custom Domain зависала, а этот адрес отдавал их полностью.
HTML и localStorage остаются на `lumatl.ru`; списки не передаются на сервер.
Адрес ресурсов задан в `scripts/build.mjs`. При переименовании Worker обновите
его там и в тесте сборки. Исходники для локальной разработки используют
относительные ссылки. Это обход наблюдавшегося сбоя доставки, без гарантии
доступности Cloudflare у всех провайдеров.

## Из локальной копии

```sh
npm ci
npm run check
npm test
npm run build
npx wrangler login
npm run deploy
```

Для публикации нужен доступ к соответствующему аккаунту Cloudflare. Wrangler
получает аккаунт из авторизованной сессии; при нескольких аккаунтах задайте
`CLOUDFLARE_ACCOUNT_ID` локально. Для другого аккаунта/домена измените `name` и
`routes` в `wrangler.jsonc` перед публикацией.

`npm run deploy` предварительно запускает сборку. Команда создаёт production-
деплой и может заменить текущую опубликованную версию; используйте её осознанно.

## Через панель

Cloudflare → Workers & Pages → form-lumatl → New deployment → загрузить папку
`dist/` → Deploy. В каталог загрузки должны попасть только файлы из `dist/`.

`_headers` и `_redirects` поддерживаются нативно. `404.html` настроен через
`assets.not_found_handling = "404-page"`.

## GitHub и CI

Workflow `CI` проверяет синтаксис, ресурсы, тесты и сборку для push в `main` и PR.
Он не публикует сайт и не требует Cloudflare API-токена. Автоматический деплой
через Git/Cloudflare Builds пока не подключён.

## Домен

Регистрация и продление домена остаются у регистратора. DNS-зона управляется в
Cloudflare, а Custom Domain связывает корень `lumatl.ru` с Worker. Действующие
MX/SPF и поддомены нужно сохранять при изменениях DNS. Репозиторий не включает
резервные копии DNS, реквизиты аккаунта или токены. Конфигурация проекта задаёт
только связь Worker с основным доменом; `www` отдельно не перенаправляется.

При изменении origin данные браузера автоматически не переносятся.

Официальная документация:
- [Static Assets](https://developers.cloudflare.com/workers/static-assets/)
- [Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
- [Wrangler](https://developers.cloudflare.com/workers/wrangler/)
