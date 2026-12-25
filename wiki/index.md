# Wiki — Family Tree

> Живая документация проекта. Обновляется при каждом значимом изменении.
> Лог всех изменений → [log.md](log.md)

## Разделы

| Файл | Что внутри |
|------|-----------|
| [architecture.md](architecture.md) | Структура файлов, модули, как всё связано |
| [data-model.md](data-model.md) | Модель Person, LocalStorage, people.json |
| [features.md](features.md) | Реализованные фичи и как они работают |
| [bugs.md](bugs.md) | Открытые и закрытые баги |
| [roadmap.md](roadmap.md) | Планы развития с приоритетами |
| [decisions.md](decisions.md) | Архитектурные решения и мотивация |
| [design.md](design.md) | Текущее оформление и что улучшить |

## Быстрый старт

```bash
git clone https://github.com/Andreyhiitola/all_family-tree_finish.git
cd all_family-tree_finish
python -m http.server 8760
# → http://localhost:8760
```

**Дебаггинг в консоли:**
```js
window.dataManager.getPeople()
window.familyTree.findRootFamilies()
window.treeViz.render(5)
window.isAuthorized()
```

## Стек

| Библиотека | Версия | Зачем |
|-----------|--------|-------|
| D3.js | v7 | Визуализация дерева |
| SheetJS | — | Импорт/экспорт Excel |
| FileSaver.js | — | Скачивание файлов |
| Leaflet.js | 1.9.4 | Карта проживания |
| LocalStorage | built-in | Хранение данных |

Репозиторий: https://github.com/Andreyhiitola/all_family-tree_finish
