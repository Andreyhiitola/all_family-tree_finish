# WORKLOG

### 2026-05-09 (mobile bottom sheet, линии дерева)

**Сделано:**
- Mobile bottom sheet: кнопка `⋯` в хедере на `<640px`, открывает sheet снизу со всеми пунктами меню (Отображение / Экспорт / Данные)
- Хедер на мобиле схлопывается в одну строку: лого + поиск + `⋯`, без wrap
- `sheet-add-person` синхронизирован с desktop `#add-person` через MutationObserver
- Линии дерева темнее: `#c4b29a` → `#7a6248`

**Изменённые файлы:**
- `index.html` — кнопка `#mobile-menu-btn`, bottom sheet HTML, JS для sheet
- `style.css` — стили bottom sheet, `@media (max-width: 640px)`
- `src/core/TreeVisualizer.js` — stroke цвет линий

**Решения:**
- Bottom sheet дублирует пункты меню через `element.click()` на desktop-кнопки — не дублирует ID и переиспользует все существующие обработчики
- Breakpoint 640px (не 960px) — только телефоны, планшеты оставлены с десктопным хедером

**Открытые вопросы:**
- Maternal/paternal линии разными цветами (~1 час)
- Ancestor view: дерево от человека вверх до корней (~2-3 часа)
