import { expect, it, vi } from 'vitest'
import { layoutWarnings } from './mobile-layout.js'

it('flags wrapping library actions and progress counts on small screens', () => {
  const doc = document
  doc.body.innerHTML = `<header><button style="line-height:20px">新建歌曲</button></header>
    <section aria-labelledby="library-title">
      <div role="progressbar"></div><span style="line-height:20px">已录 123 / 123 句</span>
    </section>`
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(320)
  const range = doc.createRange()
  vi.spyOn(doc, 'createRange').mockReturnValue(range)
  range.getBoundingClientRect = () => ({ height: 40 })
  expect(layoutWarnings(doc)).toEqual(['新建歌曲按钮换行', '歌曲已录句数换行'])
  range.getBoundingClientRect = () => ({ height: 20 })
  expect(layoutWarnings(doc)).toEqual([])
})

it('flags a separate timestamp row only on narrow timed reference lines', () => {
  const doc = document.implementation.createHTMLDocument()
  doc.body.innerHTML = `<section aria-label="歌词与时间轴">
    <article><button aria-label="播放第 1 句标准读音"></button></article>
    <article><button aria-label="跳到 0:15：测试"></button><button aria-label="试听第 2 句原声"></button></article>
  </section>`
  const root = doc.documentElement
  const [, time, play] = doc.querySelectorAll('button')
  play.getBoundingClientRect = () => ({ top: 88, bottom: 132 })
  time.getBoundingClientRect = () => ({ top: 40, bottom: 84 })
  Object.defineProperty(root, 'clientWidth', { value: 1280, configurable: true })
  expect(layoutWarnings(doc)).toEqual([])
  for (const width of [320, 375]) {
    Object.defineProperty(root, 'clientWidth', { value: width })
    expect(layoutWarnings(doc)).toEqual(['原曲跳转时间独占一行'])
  }
  time.getBoundingClientRect = () => ({ top: 88, bottom: 132 })
  expect(layoutWarnings(doc)).toEqual([])
})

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
