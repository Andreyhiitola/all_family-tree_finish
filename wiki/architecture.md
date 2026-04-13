# Архитектура проекта

## Структура файлов

```
all_family-tree_finish/
├── index.html                  ← точка входа, подключает всё
├── style.css                   ← глобальные стили
├── map.html                    ← отдельная страница карты
├── manifest.json               ← PWA манифест
├── sw.js                       ← Service Worker (офлайн-кэш)
│
├── d3.v7.min.js                ← D3 (vendored)
├── xlsx.full.min.js            ← SheetJS (vendored)
├── FileSaver.min.js            ← FileSaver (vendored)
│
├── data/
│   └── people.json             ← основные данные (резервная копия)
│
├── photos/
│   ├── avatars/                ← фото профилей
│   └── gallery/                ← галереи людей
│
└── src/
    ├── app.js                  ← корневой скрипт, инициализация
    ├── auth.js                 ← авторизация
    │
    ├── core/
    │   ├── DataManager.js      ← CRUD людей, работа с данными
    │   ├── FamilyTree.js       ← логика родственных связей
    │   └── TreeVisualizer.js   ← рендеринг D3-дерева
    │
    ├── ui/
    │   ├── app.js              ← UI-инициализация, вкладки
    │   ├── forms.js            ← форма добавления/редактирования
    │   ├── table.js            ← таблица всех людей
    │   ├── modals.js           ← диалоги
    │   ├── ProfileModal.js     ← карточка профиля
    │   ├── TreeDock.js         ← мини-деревья (боковая панель)
    │   ├── TreeDock.css        ← стили дока
    │   └── notifications.js    ← тосты/уведомления
    │
    └── utils/
        ├── importExcel.js      ← парсинг .xlsx → массив Person
        ├── exportExcel.js      ← массив Person → .xlsx
        ├── exportJson.js       ← экспорт в JSON
        ├── dataStorage.js      ← обёртка над LocalStorage
        ├── GitHubSync.js       ← GitHub API (pull/push)
        └── github-integration.js
```

## Поток данных

```
LocalStorage (family_tree_data)
        ↕
  DataManager.js          ← единственный источник правды
     ↙        ↘
FamilyTree.js   UI-модули (forms, table, modals)
     ↓
TreeVisualizer.js (D3)
```

## Инициализация (app.js)

1. `DataManager` загружает данные из LocalStorage
2. `FamilyTree` строит граф связей
3. `TreeVisualizer` рендерит SVG через D3
4. UI-модули подписываются на события DataManager
5. Автосохранение в LocalStorage каждые 30 секунд

## Ключевые принципы

- **Vanilla JS** — без фреймворков, всё через ES6 классы
- **Один DataManager** — все модули читают данные через него
- **Вендоренные зависимости** — d3, xlsx, FileSaver лежат локально (PWA офлайн)
- **LocalStorage как primary store** — GitHub Sync = резервная копия/синхронизация
