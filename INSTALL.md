# PlansBoard v4 — установка

ВАЖНО: мои копии index.html / app.js / style.css / sw.js сделаны от более старой версии сайта, чем ваш репозиторий
(в нём уже есть более новые коммиты). Не заменяйте ими файлы репозитория целиком.
Безопасный путь — добавить новые файлы и внести несколько строк в index.html и sw.js.

## 1. Скопируйте в корень репозитория (рядом с index.html)
addons/finance-data.js, addons/finance-table.js, addons/weather-week.js, addons/wheel-v2.js, addons/pb-addons.css,
addons/cloud-sync.js  (cloud-sync.js заменяет прежнюю версию, если она у вас есть)

## 2. index.html
В <head> после <link rel="stylesheet" href="style.css..."> добавьте:
    <link rel="stylesheet" href="pb-addons.css?v=pb-v4-20261208">
Перед </body> (cloud-sync.js — строго ДО app.js, остальные — после):
    <script src="cloud-sync.js?v=pb-v4-20261208" defer></script>
    <script src="app.js?v=..." defer></script>              <!-- ваша существующая строка -->
    <script src="finance-data.js?v=pb-v4-20261208" defer></script>
    <script src="finance-table.js?v=pb-v4-20261208" defer></script>
    <script src="weather-week.js?v=pb-v4-20261208" defer></script>
    <script src="wheel-v2.js?v=pb-v4-20261208" defer></script>
Если в окне погоды (#headerWeatherDialog) ещё есть <iframe> Gismeteo — удалите его; модуль weather-week.js
сам вставит прогноз в элемент #pbWeekForecast (создаст, если его нет).

## 3. sw.js
Добавьте новые файлы в список ASSETS и измените имя кэша (CACHE_NAME), например life-os-v1204:
    './pb-addons.css?v=pb-v4-20261208', './cloud-sync.js?v=pb-v4-20261208', './finance-data.js?v=pb-v4-20261208',
    './finance-table.js?v=pb-v4-20261208', './weather-week.js?v=pb-v4-20261208', './wheel-v2.js?v=pb-v4-20261208'
Если файл из списка отсутствует в репозитории, установка service worker (cache.addAll) завершится ошибкой.

## 4. После публикации
Обновите страницу без кэша (Ctrl+Shift+R). Нажмите ☁ внизу слева — настройка синхронизации.

## 5. Картинки (по желанию)
images-optimized/ — те же имена файлов, меньший вес (≈20 МБ → ≈6 МБ). Просто замените файлы в images/.
