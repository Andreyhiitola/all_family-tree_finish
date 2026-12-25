// Прежние города: тип события past. Сменившийся город проживания уходит в этот список,
// координаты берутся из старых событий. Незнакомые типы событий сохраняются
function mergeResidence(oldEvents = [], newEvents = []) {
  const key = place => String(place || '').trim().toLowerCase()
  const live = newEvents.find(e => e.type === 'live')
  const oldLive = oldEvents.find(e => e.type === 'live')
  const candidates = newEvents.filter(e => e.type === 'past')
  if (oldLive) candidates.push(oldLive)

  const seen = new Set([key(live?.place), ''])
  const past = []
  candidates.forEach(ev => {
    if (seen.has(key(ev.place))) return
    seen.add(key(ev.place))
    const known = oldEvents.find(o => (o.type === 'past' || o.type === 'live') && key(o.place) === key(ev.place))
    past.push({ ...known, ...ev, type: 'past' })
  })

  const current = newEvents.filter(e => e.type !== 'past')
  const other = oldEvents.filter(e => !['birth', 'live', 'death', 'past'].includes(e.type))
  return [...current, ...past, ...other]
}

function fillPersonFormFromData(person) {
  document.getElementById('form-pastPlaces').value =
    (person?.events || []).filter(e => e.type === 'past').map(e => e.place).join('; ')
  document.getElementById('form-id').value = person?.id || ''
  document.getElementById('form-name').value = person?.name || ''
  document.getElementById('form-surname').value = person?.surname || ''
  document.getElementById('form-middlename').value = person?.middlename || ''
  document.getElementById('form-gender').value = person?.gender || 'M'
  document.getElementById('form-birthDate').value = person?.birthDate || ''
  document.getElementById('form-deathDate').value = person?.deathDate || ''
  document.getElementById('form-birthPlace').value = person?.birthPlace || ''
  // Events
  const birthEv = person?.events?.find(e => e.type === 'birth')
  const liveEv  = person?.events?.find(e => e.type === 'live')
  const deathEv = person?.events?.find(e => e.type === 'death')
  if (document.getElementById('form-livePlace'))
    document.getElementById('form-livePlace').value = liveEv?.place || ''
  if (document.getElementById('form-deathPlace'))
    document.getElementById('form-deathPlace').value = deathEv?.place || ''
  // lat/lng из событий
  const setCoords = (prefix, ev) => {
    const lat = document.getElementById(`form-${prefix}Lat`)
    const lng = document.getElementById(`form-${prefix}Lng`)
    if (lat) lat.value = ev?.lat ?? ''
    if (lng) lng.value = ev?.lng ?? ''
  }
  setCoords('birth', birthEv)
  setCoords('live',  liveEv)
  setCoords('death', deathEv)
  document.getElementById('form-biography').value = person?.biography || ''

  // Аватар — скрытое поле + превью в drop-зоне
  document.getElementById('form-photo').value = person?.photo || ''
  _updateAvatarPreview(person?.photo || '')

  // Галерея — скрытое поле + превью миниатюр
  const photos = person?.photos || []
  document.getElementById('form-photos').value = photos.join(',')
  _renderGalleryPreviews(photos)

  const fatherSel = document.getElementById('form-father')
  const motherSel = document.getElementById('form-mother')
  const spouseSel = document.getElementById('form-spouse')
  
  if (fatherSel) fatherSel.value = person?.fatherId || ''
  if (motherSel) motherSel.value = person?.motherId || ''
  if (spouseSel) spouseSel.value = person?.spouseId || ''
}

function readPersonFromForm() {
  const id = document.getElementById('form-id').value
  const photosText = document.getElementById('form-photos').value.trim()
  
  const photosArray = photosText
    ? photosText.split(',').map(url => url.trim()).filter(Boolean)
    : []

  return {
    id: id ? parseInt(id, 10) : null,
    name: document.getElementById('form-name').value.trim(),
    surname: document.getElementById('form-surname').value.trim(),
    middlename: document.getElementById('form-middlename').value.trim(),
    gender: document.getElementById('form-gender').value,
    birthDate: document.getElementById('form-birthDate').value,
    deathDate: document.getElementById('form-deathDate').value,
    birthPlace: document.getElementById('form-birthPlace').value.trim(),
    events: (() => {
      const evs = []
      const getCoords = (prefix) => {
        const lat = parseFloat(document.getElementById(`form-${prefix}Lat`)?.value)
        const lng = parseFloat(document.getElementById(`form-${prefix}Lng`)?.value)
        return isNaN(lat) || isNaN(lng) ? {} : { lat, lng }
      }
      const bp = document.getElementById('form-birthPlace')?.value.trim()
      const lp = document.getElementById('form-livePlace')?.value.trim()
      const dp = document.getElementById('form-deathPlace')?.value.trim()
      if (bp) evs.push({ type: 'birth', place: bp, date: document.getElementById('form-birthDate')?.value || '', ...getCoords('birth') })
      if (lp) evs.push({ type: 'live',  place: lp, date: '', ...getCoords('live') })
      if (dp) evs.push({ type: 'death', place: dp, date: document.getElementById('form-deathDate')?.value || '', ...getCoords('death') })
      document.getElementById('form-pastPlaces').value.split(';').map(p => p.trim()).filter(Boolean)
        .forEach(place => evs.push({ type: 'past', place, date: '' }))
      return evs
    })(),
    biography: document.getElementById('form-biography').value.trim(),
    photo: document.getElementById('form-photo').value.trim(),
    photos: photosArray,  // Массив URLs
    fatherId: parseInt(document.getElementById('form-father').value) || null,
    motherId: parseInt(document.getElementById('form-mother').value) || null,
    spouseId: parseInt(document.getElementById('form-spouse').value) || null
  }
}

// ── Drop-зона: аватар ────────────────────────────────────────────────────────

function _updateAvatarPreview(src) {
  const preview = document.getElementById('avatar-preview')
  const hint    = document.querySelector('#avatar-drop-zone .drop-zone-hint')
  if (!preview) return
  if (src) {
    preview.src = src
    preview.style.display = 'block'
    if (hint) hint.style.display = 'none'
  } else {
    preview.style.display = 'none'
    if (hint) hint.style.display = ''
  }
}

// maxW/maxH — максимальные стороны, quality — 0..1 для JPEG
function _compressImage(file, maxW, maxH, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = e => {
      const img = new Image()
      img.onerror = reject
      img.onload = () => {
        let { width, height } = img
        const ratio = Math.min(maxW / width, maxH / height, 1) // не увеличиваем
        width  = Math.round(width  * ratio)
        height = Math.round(height * ratio)

        const canvas = document.createElement('canvas')
        canvas.width  = width
        canvas.height = height
        canvas.getContext('2d').drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = e.target.result
    }
    reader.readAsDataURL(file)
  })
}

// ── Drop-зона: галерея ───────────────────────────────────────────────────────

function _renderGalleryPreviews(urls) {
  const list = document.getElementById('gallery-preview-list')
  if (!list) return
  list.innerHTML = ''
  urls.forEach((url, i) => {
    if (!url) return
    const item = document.createElement('div')
    item.className = 'gallery-preview-item'
    item.innerHTML = `<img src="${escapeHtml(url)}"><button class="remove-photo" title="Удалить">×</button>`
    item.querySelector('.remove-photo').addEventListener('click', () => {
      const current = document.getElementById('form-photos').value
        .split(',').map(s => s.trim()).filter(Boolean)
      current.splice(i, 1)
      document.getElementById('form-photos').value = current.join(',')
      _renderGalleryPreviews(current)
    })
    list.appendChild(item)
  })
}

function _addGalleryPhoto(base64) {
  const input = document.getElementById('form-photos')
  const current = input.value.split(',').map(s => s.trim()).filter(Boolean)
  current.push(base64)
  input.value = current.join(',')
  _renderGalleryPreviews(current)
}

// ── Инициализация drop-зон (вызывается после DOMContentLoaded) ───────────────

function initDropZones() {
  // --- Аватар ---
  const avatarZone  = document.getElementById('avatar-drop-zone')
  const avatarInput = document.getElementById('avatar-file-input')

  if (avatarZone && avatarInput) {
    avatarZone.addEventListener('click', () => avatarInput.click())

    avatarZone.addEventListener('dragover', e => {
      e.preventDefault()
      avatarZone.classList.add('drag-over')
    })
    avatarZone.addEventListener('dragleave', () => avatarZone.classList.remove('drag-over'))
    avatarZone.addEventListener('drop', async e => {
      e.preventDefault()
      avatarZone.classList.remove('drag-over')
      const file = e.dataTransfer.files[0]
      if (file && file.type.startsWith('image/')) {
        const b64 = await _compressImage(file, 300, 300, 0.85)
        document.getElementById('form-photo').value = b64
        _updateAvatarPreview(b64)
      }
    })

    avatarInput.addEventListener('change', async () => {
      const file = avatarInput.files[0]
      if (file) {
        const b64 = await _compressImage(file, 300, 300, 0.85)
        document.getElementById('form-photo').value = b64
        _updateAvatarPreview(b64)
        avatarInput.value = ''
      }
    })
  }

  // --- Галерея ---
  const galleryZone  = document.getElementById('gallery-drop-zone')
  const galleryInput = document.getElementById('gallery-file-input')

  if (galleryZone && galleryInput) {
    galleryZone.addEventListener('click', () => galleryInput.click())

    galleryZone.addEventListener('dragover', e => {
      e.preventDefault()
      galleryZone.classList.add('drag-over')
    })
    galleryZone.addEventListener('dragleave', () => galleryZone.classList.remove('drag-over'))
    galleryZone.addEventListener('drop', async e => {
      e.preventDefault()
      galleryZone.classList.remove('drag-over')
      for (const file of e.dataTransfer.files) {
        if (file.type.startsWith('image/')) {
          const b64 = await _compressImage(file, 800, 600, 0.82)
          _addGalleryPhoto(b64)
        }
      }
    })

    galleryInput.addEventListener('change', async () => {
      for (const file of galleryInput.files) {
        if (file.type.startsWith('image/')) {
          const b64 = await _compressImage(file, 800, 600, 0.82)
          _addGalleryPhoto(b64)
        }
      }
      galleryInput.value = ''
    })
  }
}

window.fillPersonFormFromData = fillPersonFormFromData
window.readPersonFromForm = readPersonFromForm
window.initDropZones = initDropZones
