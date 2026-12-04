<p align="center"><img src="public/favicon.svg" width="64" alt="form"></p>
<h1 align="center">form</h1>
<p align="center">Личное пространство для списков и задач.</p>
<p align="center">
  <a href="https://lumatl.ru">Открыть сайт</a> ·
  <a href="https://form-lumatl.gagarinuletelnalunu123.workers.dev/">Адрес Cloudflare</a> ·
  <a href="docs/deployment.md">Публикация</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=202020" alt="JavaScript">
  <img src="https://img.shields.io/badge/Node.js-24-417E38?logo=nodedotjs&logoColor=white" alt="Node.js 24">
  <img src="https://img.shields.io/badge/Cloudflare-Static_Assets-F38020?logo=cloudflare&logoColor=white" alt="Cloudflare Static Assets">
  <img src="https://img.shields.io/badge/runtime_dependencies-0-4B8C73" alt="Без runtime-зависимостей">
</p>

## Возможности

- Списки с 30 тематическими SVG-значками, переименованием и удалением.
- Добавление и выполнение задач; фильтры **Все / Активные / Готово**.
- Анимированные переходы, счётчики и состояния задач.
- Светлая и тёмная темы с запоминанием выбора.
- Перемещение и изменение размеров окна на desktop.
- Мобильная панель списков и формы, учитывающие доступную высоту экрана.
- Реагирующая на курсор фоновая сетка и поддержка reduced motion.
- Сохранение списков локально и восстановление черновика при переключении списка.

## Быстрый старт

Нужен **Node.js 24**. Приложение работает без серверной базы и UI-фреймворка.

```sh
git clone https://github.com/soMajoz/form-lumatl.git
cd form-lumatl
npm ci
npm run dev
```

Откройте **http://127.0.0.1:4173**. Сервер по умолчанию доступен только локально.
Для другого порта: `npm run dev -- --port 4174`.

## Команды

| Команда | Что делает |
| --- | --- |
| `npm run dev` | Локальная разработка из `public/` |
| `npm run check` | Синтаксис JS и проверка ресурсов страницы |
| `npm test` | Регрессионные проверки данных и упаковки |
| `npm run build` | Сборка для публикации в `dist/` |
| `npm run preview` | Просмотр готовой сборки |
| `npm run deploy` | Сборка и публикация через Wrangler |

## Хранение данных

Списки и задачи находятся в **localStorage вашего браузера**. Учётных записей,
серверного хранения и синхронизации между устройствами пока нет. localhost,
workers.dev и основной домен используют отдельные хранилища. Очистка данных
браузера удаляет локальные списки. Начальные списки — демонстрационные примеры.
Черновики сохраняются между переключениями списков в пределах открытой страницы.

## Структура

```text
public/        HTML, CSS, JS и статические ресурсы приложения
scripts/       Локальный сервер, проверки и сборка
tests/         Регрессионные тесты на встроенном Node.js test runner
docs/          Архитектура и публикация
.github/       CI, шаблоны ошибок и pull request
wrangler.jsonc Конфигурация Cloudflare Workers Static Assets
```

Исходники в `public/` самостоятельны и не зависят от временных каталогов Codex.
`dist/` создаётся сборкой и в Git не хранится.

## Разработка и проверка

Перед изменениями прочитайте [CONTRIBUTING.md](CONTRIBUTING.md).
[Архитектура и формат данных](docs/architecture.md) ·
[Развёртывание и домен](docs/deployment.md) ·
[История изменений](CHANGELOG.md).

Физические устройства iOS/Android и все браузеры не покрыты автоматическими
тестами. Изменения mobile-форм нужно дополнительно проверять с настоящей
экранной клавиатурой.

## Лицензия

Исходный код приложения — **All rights reserved**; см. [LICENSE](LICENSE).
Лицензии значков и шрифта перечислены в [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
