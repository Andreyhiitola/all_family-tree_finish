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
  birthDate: string         // YYYY-MM-DD
  deathDate: string         // YYYY-MM-DD, пусто если жив

  // Места
  birthPlace: string
  livePlace: string         // текущее место проживания

  // Координаты для карты
  birthLat: number | null
  birthLng: number | null
  liveLat: number | null
  liveLng: number | null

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
| `family_tree_data` | `Person[]` JSON | Основные данные — все люди |
| `github_token` | string | GitHub Personal Access Token |

**SessionStorage:**

| Ключ | Описание |
|------|---------|
| `auth_token` | Токен текущей сессии |
| `auth_user` | Имя авторизованного пользователя |

## Файл people.json

`data/people.json` — резервная копия на диске (не используется напрямую в рантайме). Основной источник — LocalStorage. При GitHub Sync именно этот файл обновляется в репозитории.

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
