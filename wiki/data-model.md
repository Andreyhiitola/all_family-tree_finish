# Модель данных

## Интерфейс Person

```typescript
interface Person {
  id: number
  name: string
  surname: string
  middlename: string
  gender: 'M' | 'F'

  // Даты
  birthDate: string         // YYYY-MM-DD или только год
  deathDate: string         // так же; пусто, если жив

  // Места
  birthPlace: string
  events: {                 // проживание, смерть и координаты мест
    type: 'birth' | 'live' | 'past' | 'death'   // live — сейчас, past — раньше
    place: string
    date?: string
    lat?: number
    lng?: number
  }[]

  // Медиа
  photo: string             // путь к аватарке
  photos: string[]          // галерея

  // Биография
  biography: string

  // Связи
  fatherId: number | null
  motherId: number | null
  spouseId: number | null   // основной супруг
}
```

## Специальные узлы дерева

Помимо обычных Person, в дереве есть служебные узлы:

```typescript
// Узел брака — соединяет двух людей в дереве
interface MarriageNode {
  type: 'marriage'
  id: string          // "m_<person1Id>_<person2Id>"
  person1Id: number
  person2Id: number
}
```

## LocalStorage

| Ключ | Тип | Описание |
|------|-----|---------|
| `familyTreeData` | `Person[]` JSON | Основные данные — все люди |
| `github_token` | string | GitHub Personal Access Token |

**SessionStorage:**

| Ключ | Описание |
|------|---------|
| `auth_token` | Токен текущей сессии |
| `auth_user` | Имя авторизованного пользователя |

## Файл people.json

`data/people.json` читается, когда в браузере нет сохранённой копии или сменилась версия (`currentVersion` в `DataManager.js`). Иначе берётся копия из LocalStorage, поэтому правки файла на уже открывавшем дерево устройстве не видны. **Смена версии стирает несохранённые правки в браузере** — сначала выгрузить JSON.

## Автогеокодинг через Nominatim

При сохранении человека, если заполнено поле `birthPlace` или `livePlace`, можно автоматически получить координаты:

```javascript
async function geocodePlace(placeName) {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(placeName)}&format=json&limit=1`
  const res = await fetch(url, {
    headers: { 'User-Agent': 'FamilyTreeApp/1.0' }
  })
  const data = await res.json()
  if (data.length) {
    return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
  }
  return null
}
```

## Импорт из Excel

Ожидаемая структура `.xlsx` — см. `example_with_photos_30people.xlsx`.
Парсинг: `src/utils/importExcel.js` → SheetJS → массив Person → DataManager.
