# Баги

## Открытые

### BUG-01 — Кнопка "Показать в дереве" отсутствует в таблице

**Файл:** `src/ui/table.js`  
**Приоритет:** 🔴 Высокий

Из таблицы нельзя перейти к человеку в дереве.

**Исправление:**
```js
// Добавить в tr.innerHTML:
<button class="btn-show-tree" data-id="${p.id}" title="Показать в дереве">🌳</button>

tbody.querySelectorAll('.btn-show-tree').forEach(btn => {
  btn.addEventListener('click', () => {
    const id = parseInt(btn.dataset.id)
    document.querySelector('[data-tab="tree"]')?.click()
    setTimeout(() => window.focusPersonInTree?.(id), 150)
  })
})
```

---

### BUG-02 — D3 zoom не сохранён, нет метода focusOn

**Файл:** `src/core/TreeVisualizer.js`  
**Приоритет:** 🔴 Высокий

`this.zoom` не сохраняется как свойство класса, поэтому нельзя программно управлять зумом.

**Исправление:**
```js
// Сохранить zoom как свойство
this.zoom = d3.zoom().scaleExtent([0.1, 3]).on('zoom', e => {
  this.gRoot.attr('transform', e.transform)
})
this.svg.call(this.zoom)

// Добавить метод focusOn
focusOn(personId) {
  const nodeEl = this.gNodes.selectAll('g.tree-node').filter(d =>
    d.data.id === personId || d.data.person1?.id === personId || d.data.person2?.id === personId
  )
  if (nodeEl.empty()) return
  const { x, y } = nodeEl.datum()
  const transform = d3.zoomIdentity
    .translate(this.width / 2 - x, this.height / 2 - y)
    .scale(1)
  this.svg.transition().duration(750).call(this.zoom.transform, transform)
  nodeEl.selectAll('rect').classed('node-highlight', true)
  setTimeout(() => nodeEl.selectAll('rect').classed('node-highlight', false), 2500)
}
```

---

### BUG-03 — Узлы D3 без атрибута data-id

**Файл:** `src/core/TreeVisualizer.js`  
**Приоритет:** 🔴 Высокий

Нельзя найти узел по id через DOM-запрос.

**Исправление:**
```js
.attr('data-id', d => d.data.id)
```

---

### BUG-04 — Нет глобального window.focusPersonInTree

**Файл:** `src/ui/app.js`  
**Приоритет:** 🔴 Высокий

Таблица и модалки пытаются вызвать `window.focusPersonInTree`, но функция не объявлена глобально.

**Исправление:**
```js
// В app.js после инициализации treeViz:
window.focusPersonInTree = (id) => treeViz.focusOn(id)
```

---

### BUG-05 — Поиск работает на устаревшем снимке данных ✅

**Файл:** `src/ui/app.js` или `src/ui/table.js`  
**Приоритет:** 🟡 Средний

Поиск захватывает массив людей при инициализации, не обновляет при изменениях.

**Исправление:**
```js
// Читать getPeople() внутри каждого обработчика, а не снаружи
searchInput.addEventListener('input', e => {
  const people = dataManager.getPeople() // ← каждый раз свежие данные
  const found = people.find(p => ...)
})
```

---

### BUG-06 — Дерево строится только от одного корня ✅

**Файл:** `src/ui/app.js`  
**Приоритет:** 🟡 Средний

При наличии нескольких несвязанных семей отображается только первая.

**Исправление:**
```js
// Было:
let currentRootId = dataManager.getPeople()[0]?.id || null
treeViz.render(currentRootId)

// Стало:
const allIds = new Set(people.map(p => p.id))
const roots = people.filter(p => !allIds.has(p.fatherId) && !allIds.has(p.motherId))
roots.forEach(root => treeViz.render(root.id))
```

---

## Закрытые

### BUG-01 — Кнопка "Показать в дереве" в таблице ✅
Добавлена кнопка 🌳 в `table.js`. Закрывает модал таблицы и вызывает `window.focusOnPerson`.

### BUG-02 — D3 zoom не сохранён, нет метода focusOn ✅
`this.zoom` сохранён в конструкторе. Добавлен метод `focusOn(id)` с анимацией и подсветкой.

### BUG-03 — Узлы D3 без атрибута data-person-id ✅
Добавлен `.attr('data-person-id', person.id)` в `TreeVisualizer.js`.

### BUG-04 — Нет глобального window.focusPersonInTree ✅
`window.focusPersonInTree` добавлен как алиас `window.focusOnPerson` в `app.js`.
