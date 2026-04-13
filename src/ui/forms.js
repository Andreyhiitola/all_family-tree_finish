function fillPersonFormFromData(person) {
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
  document.getElementById('form-photo').value = person?.photo || ''
  
  // Галерея: массив URLs преобразуем в строку через запятую
  const photos = person?.photos || []
  document.getElementById('form-photos').value = photos.join(', ')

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
  
  // Разбиваем строку URLs на массив
  const photosArray = photosText 
    ? photosText.split(',').map(url => url.trim()).filter(url => url.length > 0)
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

window.fillPersonFormFromData = fillPersonFormFromData
window.readPersonFromForm = readPersonFromForm
