/**
 * Экспорт дерева в SVG и PNG
 */

/**
 * Получить bounding box содержимого gRoot с учётом текущего transform
 */
function getTreeBBox(svgEl) {
  const gRoot = svgEl.querySelector('.tree-root')
  if (!gRoot) return null

  // Убираем transform чтобы получить натуральные координаты
  const origTransform = gRoot.getAttribute('transform') || ''
  gRoot.removeAttribute('transform')
  const bbox = gRoot.getBBox()
  if (origTransform) gRoot.setAttribute('transform', origTransform)
  return bbox
}

/**
 * Создать клон SVG с правильным viewBox, без zoom-transform
 */
function cloneSvgForExport(svgEl, padding = 40) {
  const bbox = getTreeBBox(svgEl)
  if (!bbox) return null

  const vx = bbox.x - padding
  const vy = bbox.y - padding
  const vw = bbox.width  + padding * 2
  const vh = bbox.height + padding * 2

  const clone = svgEl.cloneNode(true)
  clone.setAttribute('width',   vw)
  clone.setAttribute('height',  vh)
  clone.setAttribute('viewBox', `${vx} ${vy} ${vw} ${vh}`)

  // Убрать zoom-transform у gRoot в клоне
  const gRoot = clone.querySelector('.tree-root')
  if (gRoot) gRoot.removeAttribute('transform')

  // Встроить шрифт-фолбэк
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style')
  style.textContent = `
    text { font-family: Georgia, 'Times New Roman', serif; }
  `
  clone.insertBefore(style, clone.firstChild)

  return { clone, vw, vh }
}

/**
 * Скачать SVG
 */
function exportTreeSVG(svgEl, filename = 'family-tree.svg') {
  const result = cloneSvgForExport(svgEl)
  if (!result) { alert('Дерево пустое'); return }

  const serializer = new XMLSerializer()
  let svgStr = serializer.serializeToString(result.clone)

  // Добавить XML-заголовок
  if (!svgStr.startsWith('<?xml')) {
    svgStr = '<?xml version="1.0" encoding="UTF-8"?>\n' + svgStr
  }

  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' })
  saveAs(blob, filename)
}

/**
 * Скачать PNG (2× для retina)
 */
async function exportTreePNG(svgEl, filename = 'family-tree.png', scale = 2) {
  const result = cloneSvgForExport(svgEl)
  if (!result) { alert('Дерево пустое'); return }

  const { clone, vw, vh } = result

  const serializer = new XMLSerializer()
  const svgStr = serializer.serializeToString(clone)
  const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(svgBlob)

  try {
    await new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width  = vw * scale
        canvas.height = vh * scale
        const ctx = canvas.getContext('2d')
        ctx.scale(scale, scale)
        // Белый фон
        ctx.fillStyle = '#f7f2ea'
        ctx.fillRect(0, 0, vw, vh)
        ctx.drawImage(img, 0, 0, vw, vh)
        canvas.toBlob(blob => {
          saveAs(blob, filename)
          resolve()
        }, 'image/png')
      }
      img.onerror = reject
      img.src = url
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

window.exportTreeSVG = exportTreeSVG
window.exportTreePNG = exportTreePNG
