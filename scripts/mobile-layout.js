// Use rendered geometry so these checks also catch platform font differences.
export function layoutWarnings(doc) {
  const issues = []
  const root = doc.documentElement
  if (root.scrollWidth > root.clientWidth) issues.push('横向溢出')
  const title = doc.querySelector('h1:has(br)')
  if (title && title.offsetHeight > 2 * parseFloat(getComputedStyle(title).lineHeight) + 1) {
    issues.push('首页标题超过两行')
  }
  const top = parseFloat(root.style.getPropertyValue('--safe-area-inset-top'))
  const first = doc.querySelector('header button, header a, header svg')
  if (first && doc.defaultView.scrollY === 0 && first.getBoundingClientRect().top < top) {
    issues.push('顶部被遮挡')
  }
  if (root.clientWidth > 0 && root.clientWidth <= 480) {
    for (const row of doc.querySelectorAll('[aria-label="歌词与时间轴"] article')) {
      const time = row.querySelector('button[aria-label^="跳到 "]')
      const original = row.querySelector('button[aria-label^="试听第"]')
      if (!time || !original) continue
      const seek = time.getBoundingClientRect()
      const play = original.getBoundingClientRect()
      if (seek.bottom <= play.top || play.bottom <= seek.top) {
        issues.push('原曲跳转时间独占一行')
        break
      }
    }
  }
  for (const button of doc.querySelectorAll('dialog[open] button')) {
    const range = doc.createRange()
    range.selectNodeContents(button)
    if (range.getBoundingClientRect().height > parseFloat(getComputedStyle(button).lineHeight) * 1.5) {
      issues.push('弹窗按钮换行')
      break
    }
  }
  return issues
}
