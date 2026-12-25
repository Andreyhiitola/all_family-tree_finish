// Значения из данных (импорт Excel/JSON, GitHub) перед вставкой в HTML
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]))
}

// Год из даты «ГГГГ-ММ-ДД» или просто «ГГГГ». new Date(1936) дал бы 1970
function yearOf(date) {
  return (String(date ?? '').match(/^\d{4}/) || [''])[0]
}
