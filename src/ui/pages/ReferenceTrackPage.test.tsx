import type { AppServices } from '@application'
import type { PickedAudioFile } from '@domain'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { FakeDictionary } from '../../test/fakes/FakeDictionary'
import { createTestServices } from '../../test/fakes/testServices'
import { ServicesProvider } from '../providers/ServicesProvider'
import {
  setCachedReferenceTrack,
  setCachedStudyView,
} from '../state/workspaceCache'
import { ReferenceTrackPage } from './ReferenceTrackPage'
import styles from './ReferenceTrackPage.module.css'
import { SongWorkspaceLayout } from './SongWorkspaceLayout'

function dictionary(): FakeDictionary {
  return new FakeDictionary()
    .set('銀行', [
      { char: '銀', reading: 'ngan4' },
      { char: '行', reading: 'hong4' },
    ])
    .set('行走', [
      { char: '行', reading: 'hang4' },
      { char: '走', reading: 'zau2' },
    ])
}

async function seedSong(services: AppServices): Promise<string> {
  const song = await services.createSong({ title: '测试歌曲', lyricsText: '銀行\n行走' })
  return song.id
}

async function seedEmptySong(services: AppServices): Promise<string> {
  const song = await services.createSong({ title: '测试歌曲' })
  return song.id
}

function audioFile(name = 'reference.mp3'): PickedAudioFile {
  return {
    fileName: name,
    mimeType: 'audio/mpeg',
    sizeBytes: 4,
    bytes: new Uint8Array([1, 2, 3, 4]).buffer,
  }
}

function renderPage(services: AppServices, songId: string) {
  return render(
    <ServicesProvider services={services}>
      <MemoryRouter initialEntries={[`/songs/${songId}/reference`]}>
        <Routes>
          <Route path="/songs/:songId" element={<SongWorkspaceLayout />}>
            <Route path="reference" element={<ReferenceTrackPage />} />
            <Route index element={<div>Song page stub</div>} />
          </Route>
          <Route path="/" element={<div>Library page stub</div>} />
        </Routes>
      </MemoryRouter>
    </ServicesProvider>,
  )
}

async function importAudioOnly(
  services: ReturnType<typeof createTestServices>,
  songId: string,
  user: ReturnType<typeof userEvent.setup>,
  lrcText?: string,
) {
  services.filePickerFake.audio = audioFile()
  if (lrcText) {
    services.filePickerFake.lrc = { fileName: 'reference.lrc', text: lrcText }
  }
  renderPage(services, songId)
  await screen.findByRole('heading', { name: '测试歌曲' })
  await user.click(screen.getByRole('button', { name: '选择音频文件' }))
  expect(await screen.findByText('reference.mp3')).toBeInTheDocument()
  if (lrcText) await user.click(screen.getByRole('button', { name: '选择 LRC 文件' }))
  await user.click(screen.getByRole('button', { name: '保存参考音' }))
  return screen.findByRole('group', { name: '原曲播放控制' })
}

describe('ReferenceTrackPage', () => {
  it('keeps the song title while loading after a mode switch', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const originalGetStudyView = services.getStudyView
    services.getStudyView = () => new Promise<never>(() => {})

    try {
      render(
        <ServicesProvider services={services}>
          <MemoryRouter
            initialEntries={[
              {
                pathname: `/songs/${songId}/reference`,
                state: { songTitle: '测试歌曲' },
              },
            ]}
          >
            <Routes>
              <Route path="/songs/:songId" element={<SongWorkspaceLayout />}>
                <Route path="reference" element={<ReferenceTrackPage />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </ServicesProvider>,
      )

      expect(screen.getByRole('heading', { name: '测试歌曲' })).toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: '原曲跟唱' })).not.toBeInTheDocument()
    } finally {
      services.getStudyView = originalGetStudyView
    }
  })

  it('uses cached workspace data without re-reading the song or track', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const view = await services.getStudyView(songId)
    const track = await services.getReferenceTrack(songId)
    setCachedStudyView(songId, view)
    setCachedReferenceTrack(songId, track)
    const getStudyView = vi.spyOn(services, 'getStudyView')
    const getReferenceTrack = vi.spyOn(services, 'getReferenceTrack')

    renderPage(services, songId)

    expect(await screen.findByRole('heading', { name: '测试歌曲' })).toBeInTheDocument()
    expect(getStudyView).not.toHaveBeenCalled()
    expect(getReferenceTrack).not.toHaveBeenCalled()
  })

  it('uses LRC text as lyrics when importing into a title-only song', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedEmptySong(services)
    const user = userEvent.setup()
    services.filePickerFake.audio = audioFile()
    services.filePickerFake.lrc = {
      fileName: 'reference.lrc',
      text: '[00:01.00]銀行\n[00:03.00]行走',
    }

    renderPage(services, songId)
    await screen.findByRole('heading', { name: '测试歌曲' })
    await user.click(screen.getByRole('button', { name: '选择音频文件' }))
    await user.click(screen.getByRole('button', { name: '选择 LRC 文件' }))
    await user.click(screen.getByRole('button', { name: '保存参考音' }))

    expect(
      await screen.findByRole('group', { name: '第 1 句歌词逐字发音' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('group', { name: '第 2 句歌词逐字发音' })).toBeInTheDocument()
    expect(screen.getByText(/已从 LRC 生成 2 句歌词/)).toBeInTheDocument()
    const saved = await services.getStudyView(songId)
    expect(saved.song.lines.map((line) => line.text)).toEqual(['銀行', '行走'])
  })

  it('imports local audio only, plays and pauses it, and removes it', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const user = userEvent.setup()

    const player = await importAudioOnly(services, songId, user)

    expect(await screen.findByText(/未导入 LRC，不做逐句高亮/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '录制第 1 句' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '更多操作' }))
    expect(
      screen.getByRole('button', { name: /清除本歌全部录音/ }),
    ).toBeDisabled()
    await user.click(screen.getByRole('button', { name: '更多操作' }))
    const standard = screen.getByRole('button', { name: '播放第 1 句标准读音' })
    await user.click(standard)
    expect(services.pronunciationPlayer.lastPlayed).not.toBeNull()
    expect(await screen.findByRole('button', { name: '暂停第 1 句标准读音' })).toBeInTheDocument()
    await user.click(within(player).getByRole('button', { name: '播放原曲' }))
    expect(services.pronunciationPlayer.getState()).toBe('idle')
    expect(services.referencePlayer.lastPlayed?.mimeType).toBe('audio/mpeg')
    expect(await within(player).findByRole('button', { name: '暂停原曲' })).toBeInTheDocument()

    await user.click(within(player).getByRole('button', { name: '暂停原曲' }))
    expect(await within(player).findByRole('button', { name: '播放原曲' })).toBeInTheDocument()

    await user.click(within(player).getByRole('button', { name: '替换音频' }))
    expect(await screen.findByRole('heading', { name: '替换或更新参考音' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '取消' }))
    expect(screen.queryByRole('heading', { name: '替换或更新参考音' })).not.toBeInTheDocument()

    await user.click(within(player).getByRole('button', { name: '移除参考音' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: '移除参考音' }))

    expect(await screen.findByRole('heading', { name: '从本机选择音频' })).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: '原曲播放控制' })).not.toBeInTheDocument()
  })

  it('clears all recordings from the top without deleting the reference track', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const study = await services.getStudyView(songId)
    await services.importReferenceTrack({
      songId,
      audio: audioFile(),
      lrcText: '[00:01.00]銀行\n[00:03.00]行走',
    })
    await services.saveLineRecording({
      songId,
      lineId: study.song.lines[0].id,
      clip: {
        bytes: new Uint8Array([1, 2, 3]).buffer,
        mimeType: 'audio/webm;codecs=opus',
        durationMs: 5_000,
        sampleRate: 48000,
        channelCount: 1,
      },
      referenceSync: { startMs: 1_000, vocalSkipMs: 1_800, referenceTrackUpdatedAt: 1 },
    })
    const user = userEvent.setup()

    renderPage(services, songId)
    await screen.findByRole('heading', { name: '测试歌曲' })
    await user.click(screen.getByRole('button', { name: '更多操作' }))
    const clear = screen.getByRole('button', { name: /清除本歌全部录音/ })
    expect(clear).toBeEnabled()
    await user.click(clear)
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: '清除全部录音' }))

    expect(await screen.findByText(/已清除本歌全部录音/)).toBeInTheDocument()
    await waitFor(async () => {
      const updated = await services.getStudyView(songId)
      expect(updated.recordings).toEqual([])
    })
    await expect(services.getReferenceTrack(songId)).resolves.not.toBeNull()
    await user.click(screen.getByRole('button', { name: '更多操作' }))
    expect(
      screen.getByRole('button', { name: /清除本歌全部录音/ }),
    ).toBeDisabled()
  })

  it('plays a single character standard reading in 原曲跟唱', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const user = userEvent.setup()

    renderPage(services, songId)
    await screen.findByRole('heading', { name: '测试歌曲' })
    const character = await screen.findByRole('button', {
      name: '播放「銀」的读音 ngan4',
    })
    const lineStandard = screen.getByRole('button', { name: '播放第 1 句标准读音' })
    expect(
      lineStandard.compareDocumentPosition(character) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    await user.click(character)

    expect(services.pronunciationSource.targets.at(-1)).toMatchObject({
      kind: 'character',
      char: '銀',
      reading: 'ngan4',
    })
    expect(services.pronunciationPlayer.lastPlayed).not.toBeNull()
    expect(character).toHaveAttribute('aria-pressed', 'true')
  })

  it('plays a line in standard pronunciation without requiring a reference track', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const user = userEvent.setup()

    renderPage(services, songId)
    await screen.findByRole('heading', { name: '测试歌曲' })
    await user.click(await screen.findByRole('button', { name: '播放第 1 句标准读音' }))

    expect(services.pronunciationPlayer.lastPlayed).not.toBeNull()
    expect(services.pronunciationPlayer.getState()).toBe('playing')
    expect(await screen.findByRole('button', { name: '暂停第 1 句标准读音' })).toBeInTheDocument()
  })

  it('keeps the compact layout on timed lines when the highlight changes', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const user = userEvent.setup()
    await importAudioOnly(services, songId, user, '[00:01.00]銀行')

    const [timed, untimed] = screen.getAllByRole('article')
    expect(timed).toHaveClass(styles.lineTimed)
    expect(untimed).not.toHaveClass(styles.lineTimed)
    const time = within(timed).getByRole('button', { name: '跳到 0:01：銀行' })
    await user.click(time)
    expect(time).toHaveAttribute('aria-current', 'true')
    expect(timed).toHaveClass(styles.lineTimed, styles.lineActive)
    expect(within(timed).getByRole('button', { name: '播放第 1 句标准读音' })).toBeEnabled()
    expect(within(timed).getByRole('button', { name: '录制第 1 句' })).toBeEnabled()
    expect(within(untimed).queryByRole('button', { name: /^跳到/ })).toBeNull()
    expect(within(untimed).getByRole('button', { name: '播放第 2 句标准读音' })).toBeEnabled()
  })

  it('aligns an LRC timeline, highlights the active line, and seeks by clicking a line', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    services.filePickerFake.audio = audioFile()
    services.filePickerFake.lrc = {
      fileName: 'reference.lrc',
      text: '[00:01.00]銀行\n[00:03.00]行走',
    }
    const user = userEvent.setup()

    renderPage(services, songId)
    await screen.findByRole('heading', { name: '测试歌曲' })
    await user.click(screen.getByRole('button', { name: '选择音频文件' }))
    await user.click(screen.getByRole('button', { name: '选择 LRC 文件' }))
    expect(await screen.findByText('reference.lrc')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '保存参考音' }))

    const player = await screen.findByRole('group', { name: '原曲播放控制' })
    expect(within(player).getByText('LRC 2 / 2 句可高亮')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '原曲跟唱' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('link', { name: '逐句跟读' })).toBeInTheDocument()
    expect(document.title).toContain('原曲跟唱')

    const firstLine = screen.getByRole('button', { name: '跳到 0:01：銀行' })
    expect(firstLine).not.toHaveAttribute('aria-current')

    await user.click(within(player).getByRole('button', { name: '播放原曲' }))
    act(() => services.referencePlayer.advance(1_200))

    expect(firstLine).toHaveAttribute('aria-current', 'true')

    const secondLine = screen.getByRole('button', { name: '跳到 0:03：行走' })
    await user.click(secondLine)
    expect(services.referencePlayer.getCurrentTimeMs()).toBe(3_000)
    expect(secondLine).toHaveAttribute('aria-current', 'true')
  })

  it('toggles original details without restarting playback or losing direct take controls', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const user = userEvent.setup()
    const player = within(await importAudioOnly(services, songId, user))
    const toggle = player.getByLabelText('原曲详情')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveAttribute('aria-controls', 'reference-info reference-actions')
    expect(screen.getByRole('button', { name: '录制整段' })).toBeEnabled()
    await user.click(player.getByRole('button', { name: '播放原曲' }))
    act(() => services.referencePlayer.advance(1_250))
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(player.getByText('reference.mp3')).toBeVisible()
    expect(player.getByRole('button', { name: '移除参考音' })).toBeEnabled()
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(player.getByRole('button', { name: '暂停原曲' })).toBeEnabled()
    expect(services.referencePlayer.getCurrentTimeMs()).toBe(1_250)
    await user.click(toggle)
    await user.click(player.getByRole('button', { name: '替换音频' }))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('heading', { name: '替换或更新参考音' })).toBeVisible()
  })

  it('records and replays a full take over the reference with volume and mute', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    services.recorderFake.clip = {
      ...services.recorderFake.clip,
      durationMs: 5_000,
    }
    const user = userEvent.setup()

    await importAudioOnly(services, songId, user)
    await user.click(screen.getByRole('button', { name: '录制整段' }))
    await user.click(await screen.findByRole('button', { name: '停止跟唱录音' }))

    expect(await screen.findByText('整段跟唱已保存。')).toBeInTheDocument()
    const study = await services.getStudyView(songId)
    const take = study.recordings.find((recording) => recording.scope.kind === 'reference-full')
    const track = await services.getReferenceTrack(songId)
    expect(take?.referenceSync).toMatchObject({
      startMs: 0,
      referenceTrackUpdatedAt: track?.updatedAt,
    })
    expect(take?.referenceSync?.vocalSkipMs).toBeGreaterThanOrEqual(0)

    await user.click(await screen.findByRole('button', { name: '播放整段跟唱' }))
    expect(services.layeredPlayer.lastRequest).toMatchObject({
      vocal: { startAtMs: take?.referenceSync?.vocalSkipMs },
      backing: { startAtMs: 0 },
    })
    expect(await screen.findByRole('button', { name: '暂停跟唱回放' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '静音跟唱原声' }))
    expect((await screen.findAllByText(/仅人声/)).length).toBeGreaterThan(0)

    const volume = screen.getByLabelText('跟唱原声音量')
    fireEvent.change(volume, { target: { value: '40' } })
    expect((volume as HTMLInputElement).value).toBe('40')

    await user.click(screen.getByRole('button', { name: '关闭跟唱回放' }))

    services.clock.advance(1_000)
    await user.click(screen.getByRole('button', { name: '替换音频' }))
    services.filePickerFake.audio = audioFile('new-reference.mp3')
    await user.click(screen.getByRole('button', { name: '选择音频文件' }))
    await user.click(screen.getByRole('button', { name: '保存更改' }))
    expect(await screen.findByText(/原声或时间轴已经更换/)).toBeInTheDocument()

    await user.click(await screen.findByRole('button', { name: '删除整段跟唱' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: '删除跟唱' }))

    expect(await screen.findByText('整段跟唱已删除，逐句录音不受影响。')).toBeInTheDocument()
    await waitFor(async () => {
      const updated = await services.getStudyView(songId)
      expect(updated.recordings.some((recording) => recording.scope.kind === 'reference-full')).toBe(
        false,
      )
    })
  })

  it('records a line over the reference, shares it with the study page, and replaces it', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    services.recorderFake.clip = {
      ...services.recorderFake.clip,
      durationMs: 5_000,
    }
    const user = userEvent.setup()

    await importAudioOnly(services, songId, user, '[00:01.00]銀行\n[00:03.00]行走')
    await user.click(screen.getByRole('button', { name: '录制第 1 句' }))
    expect(screen.getByRole('link', { name: '逐句跟读' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    await user.click(await screen.findByRole('button', { name: '停止跟唱录音' }))
    expect(await screen.findByText('这一句的跟唱已保存，并同步到逐句跟读页。')).toBeInTheDocument()

    const study = await services.getStudyView(songId)
    const lineTake = study.recordings.find(
      (recording) => recording.scope.kind === 'line' && recording.scope.lineId === study.song.lines[0].id,
    )
    expect(lineTake?.referenceSync?.startMs).toBe(1_000)
    expect(study.recordedLineCount).toBe(1)

    await user.click(await screen.findByRole('button', { name: '跟唱第 1 句' }))
    expect(services.layeredPlayer.lastRequest).toMatchObject({
      vocal: { startAtMs: lineTake?.referenceSync?.vocalSkipMs },
      backing: { startAtMs: 1_000 },
    })

    const firstId = lineTake?.id
    await user.click(screen.getByRole('button', { name: '重录第 1 句' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: '开始重录' }))
    await user.click(await screen.findByRole('button', { name: '停止跟唱录音' }))

    await waitFor(async () => {
      const updated = await services.getStudyView(songId)
      const takes = updated.recordings.filter(
        (recording) => recording.scope.kind === 'line' && recording.scope.lineId === updated.song.lines[0].id,
      )
      expect(takes).toHaveLength(1)
      expect(takes[0].id).not.toBe(firstId)
      expect(takes[0].referenceSync?.startMs).toBe(1_000)
    })
  })

  it('plays one line of original audio and stops at the segment end', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const user = userEvent.setup()

    await importAudioOnly(services, songId, user, '[00:01.00]銀行\n[00:03.00]行走')
    await user.click(await screen.findByRole('button', { name: '试听第 1 句原声' }))
    expect(services.referencePlayer.getCurrentTimeMs()).toBe(1_000)
    expect(services.referencePlayer.getState()).toBe('playing')

    act(() => services.referencePlayer.advance(2_100))
    expect(services.referencePlayer.getState()).toBe('idle')
  })

  it('cancels the take when the backing cannot start', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    services.recorderFake.clip = {
      ...services.recorderFake.clip,
      durationMs: 5_000,
    }
    const user = userEvent.setup()

    await importAudioOnly(services, songId, user)
    services.referencePlayer.failNextPlay = true
    const record = screen.getByRole('button', { name: '录制整段' })
    expect(record).toBeEnabled()
    await user.click(record)
    await waitFor(() => expect(services.recorderFake.lastOptions).not.toBeNull())

    expect(services.referencePlayer.failNextPlay).toBe(false)
    expect(services.recorderFake.isRunning()).toBe(false)
    expect(await screen.findByText('操作失败，请重试。')).toBeInTheDocument()
    await waitFor(() => expect(services.recorderFake.isRunning()).toBe(false))
    expect(screen.queryByRole('button', { name: '停止跟唱录音' })).not.toBeInTheDocument()
    await expect(services.getStudyView(songId)).resolves.toMatchObject({ recordedLineCount: 0 })
  })

  it('saves an automatically stopped take', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    services.recorderFake.clip = {
      ...services.recorderFake.clip,
      durationMs: 5_000,
    }
    const user = userEvent.setup()

    await importAudioOnly(services, songId, user)
    await user.click(screen.getByRole('button', { name: '录制整段' }))
    await screen.findByRole('button', { name: '停止跟唱录音' })
    act(() => services.recorderFake.autoStop())

    expect(await screen.findByText('整段跟唱已保存。')).toBeInTheDocument()
    await waitFor(async () => {
      const study = await services.getStudyView(songId)
      expect(study.recordings.some((recording) => recording.scope.kind === 'reference-full')).toBe(
        true,
      )
    })
  })

  it('aligns an existing line recording without sync metadata to the line start', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const study = await services.getStudyView(songId)
    await services.saveLineRecording({
      songId,
      lineId: study.song.lines[0].id,
      clip: {
        bytes: new Uint8Array([1, 2, 3]).buffer,
        mimeType: 'audio/webm;codecs=opus',
        durationMs: 5_000,
        sampleRate: 48000,
        channelCount: 1,
      },
    })
    const user = userEvent.setup()

    await importAudioOnly(services, songId, user, '[00:01.00]銀行\n[00:03.00]行走')
    await user.click(await screen.findByRole('button', { name: '跟唱第 1 句' }))

    expect(services.layeredPlayer.lastRequest).toMatchObject({
      vocal: { startAtMs: 0 },
      backing: { startAtMs: 1_000 },
    })
  })

  it('asks before leaving during a recording and discards it', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    services.recorderFake.clip = {
      ...services.recorderFake.clip,
      durationMs: 5_000,
    }
    const user = userEvent.setup()

    await importAudioOnly(services, songId, user)
    await user.click(screen.getByRole('button', { name: '录制整段' }))
    await screen.findByRole('button', { name: '停止跟唱录音' })
    await user.click(screen.getByRole('button', { name: '歌曲库' }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText(/离开会丢弃这段未保存的录音/)).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: '放弃并离开' }))

    expect(await screen.findByText('Library page stub')).toBeInTheDocument()
    const study = await services.getStudyView(songId)
    expect(study.recordings).toHaveLength(0)
  })

  it('does not auto-scroll after a manual scroll', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    services.filePickerFake.audio = audioFile()
    services.filePickerFake.lrc = {
      fileName: 'reference.lrc',
      text: '[00:01.00]銀行\n[00:03.00]行走',
    }
    const user = userEvent.setup()

    renderPage(services, songId)
    await screen.findByRole('heading', { name: '测试歌曲' })
    await user.click(screen.getByRole('button', { name: '选择音频文件' }))
    await user.click(screen.getByRole('button', { name: '选择 LRC 文件' }))
    await user.click(screen.getByRole('button', { name: '保存参考音' }))

    const player = await screen.findByRole('group', { name: '原曲播放控制' })
    const firstLine = screen.getByRole('button', { name: '跳到 0:01：銀行' })
    const scrollIntoView = vi.fn()
    firstLine.scrollIntoView = scrollIntoView

    await user.click(within(player).getByRole('button', { name: '播放原曲' }))
    window.dispatchEvent(new Event('scroll'))
    act(() => services.referencePlayer.advance(1_200))

    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  it('replaces the audio file and keeps its bytes local', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const user = userEvent.setup()

    const player = await importAudioOnly(services, songId, user)
    await user.click(within(player).getByRole('button', { name: '替换音频' }))
    await screen.findByRole('heading', { name: '替换或更新参考音' })

    services.filePickerFake.audio = {
      fileName: 'second.ogg',
      mimeType: 'audio/ogg',
      sizeBytes: 3,
      bytes: new Uint8Array([9, 9, 9]).buffer,
    }
    await user.click(screen.getByRole('button', { name: '选择音频文件' }))
    await user.click(screen.getByRole('button', { name: '保存更改' }))

    expect(await within(player).findByText('second.ogg')).toBeInTheDocument()
    await expect(services.getReferenceTrack(songId)).resolves.toMatchObject({
      fileName: 'second.ogg',
      mimeType: 'audio/ogg',
    })
    const stored = await services.getReferenceTrack(songId)
    expect([...new Uint8Array(stored?.bytes ?? new ArrayBuffer(0))]).toEqual([9, 9, 9])
  })

  it('adds an LRC to an existing audio track without re-reading the audio', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const user = userEvent.setup()

    const player = await importAudioOnly(services, songId, user)
    await user.click(within(player).getByRole('button', { name: '替换音频' }))
    await screen.findByRole('heading', { name: '替换或更新参考音' })

    services.filePickerFake.lrc = {
      fileName: 'later.lrc',
      text: '[00:01.00]銀行\n[00:03.00]行走',
    }
    await user.click(screen.getByRole('button', { name: '选择 LRC 文件' }))
    await user.click(screen.getByRole('button', { name: '保存更改' }))

    expect(await within(player).findByText('LRC 2 / 2 句可高亮')).toBeInTheDocument()
    await expect(services.getReferenceTrack(songId)).resolves.toMatchObject({
      fileName: 'reference.mp3',
      lineTimings: [
        { lineId: expect.any(String), startMs: 1000, endMs: 3000 },
        { lineId: expect.any(String), startMs: 3000, endMs: null },
      ],
    })
  })

  it('reports LRC lines that could not be matched without changing the lyrics', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    services.filePickerFake.audio = audioFile()
    services.filePickerFake.lrc = {
      fileName: 'partial.lrc',
      text: '[00:01]翻译行\n[00:03]行走',
    }
    const user = userEvent.setup()

    renderPage(services, songId)
    await screen.findByRole('heading', { name: '测试歌曲' })
    await user.click(screen.getByRole('button', { name: '选择音频文件' }))
    await user.click(screen.getByRole('button', { name: '选择 LRC 文件' }))
    await user.click(screen.getByRole('button', { name: '保存参考音' }))

    expect(await screen.findByText(/有 1 行 LRC 未能与歌词对应/)).toBeInTheDocument()
    expect(screen.getByRole('group', { name: '第 1 句歌词逐字发音' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: '第 2 句歌词逐字发音' })).toBeInTheDocument()
  })
})
