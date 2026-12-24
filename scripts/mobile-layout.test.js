import { expect, it, vi } from 'vitest'
import { layoutWarnings } from './mobile-layout.js'

it('detects the small-screen regressions and clears warnings once content fits', () => {
  const doc = document
  doc.documentElement.style.setProperty('--safe-area-inset-top', '32px')
  doc.body.innerHTML = '<header><button>新建歌曲</button><h1 style="line-height:36px">第一行<br>第二行</h1></header><dialog open><button style="line-height:24px">取消</button></dialog>'
  const header = doc.querySelector('header button')
  const title = doc.querySelector('h1')
  const range = doc.createRange()
  vi.spyOn(doc, 'createRange').mockReturnValue(range)
  range.getBoundingClientRect = () => ({ height: 48 })
  Object.defineProperty(title, 'offsetHeight', { value: 108, configurable: true })
  expect(layoutWarnings(doc)).toEqual(['首页标题超过两行', '顶部被遮挡', '弹窗按钮换行'])
  header.getBoundingClientRect = () => ({ top: 48 })
  Object.defineProperty(title, 'offsetHeight', { value: 72 })
  range.getBoundingClientRect = () => ({ height: 24 })
  expect(layoutWarnings(doc)).toEqual([])
})
