import { AZURE_CANTONESE_VOICES, PRONUNCIATION_RATES, type SpeechSettings } from '@domain'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { actionErrorMessage } from '../../lib/messages'
import { useServices } from '../../providers/useServices'
import styles from './PronunciationSettingsDialog.module.css'

export function PronunciationSettingsDialog({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const services = useServices()
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [stored, setStored] = useState<SpeechSettings>(() => services.speechSettings.load())
  const [keyInput, setKeyInput] = useState('')
  const [region, setRegion] = useState(stored.azureRegion)
  const [voiceId, setVoiceId] = useState(stored.azureVoiceId)
  const [preferNaturalLine, setPreferNaturalLine] = useState(stored.preferNaturalLine)
  const [rate, setRate] = useState(stored.pronunciationRate)
  const [saved, setSaved] = useState(false)
  const [previewing, setPreviewing] = useState(false)
  const [previewError, setPreviewError] = useState<string | null>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const isOpen = dialog.hasAttribute('open')
    if (open && !isOpen) {
      if (typeof dialog.showModal === 'function') dialog.showModal()
      else dialog.setAttribute('open', '')
    }
    if (!open && isOpen) {
      if (typeof dialog.close === 'function') dialog.close()
      else dialog.removeAttribute('open')
    }
  }, [open])

  const hasKey = Boolean(stored.azureKey || keyInput.trim())

  function nextSettings(): SpeechSettings {
    return {
      ...stored,
      azureKey: keyInput.trim() || stored.azureKey,
      azureRegion: region.trim() || stored.azureRegion,
      azureVoiceId: voiceId,
      preferNaturalLine,
      pronunciationRate: rate,
    }
  }

  function persist(next: SpeechSettings) {
    services.speechSettings.save(next)
    services.pronunciation.clearCache()
    setStored(services.speechSettings.load())
    setKeyInput('')
    setPreviewError(null)
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    persist(nextSettings())
    services.playback.stop()
    setSaved(true)
    onClose()
  }

  function clearKey() {
    const next = services.speechSettings.clearAzureKey()
    services.pronunciation.clearCache()
    services.playback.stop()
    setStored(next)
    setKeyInput('')
    setSaved(false)
  }

  async function preview() {
    const next = nextSettings()
    persist(next)
    setPreviewing(true)
    setPreviewError(null)

    try {
      const result = await services.pronunciation.line({
        kind: 'line',
        text: '你好',
        syllables: ['nei5', 'hou2'],
      })
      if (result.fallbackNotice) setPreviewError(result.fallbackNotice)
      await services.playback.play(result.clip, { playbackRate: rate })
    } catch (error) {
      setPreviewError(actionErrorMessage(error))
    } finally {
      setPreviewing(false)
    }
  }

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <form className={styles.form} onSubmit={save}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Pronunciation</p>
          <h2 id={titleId} className={styles.title}>
            发音设置
          </h2>
          <p className={styles.hint}>
            单字发音始终使用离线粤语音节库；配置 Azure 后，整行优先自然语音。
          </p>
        </header>

        <div className={styles.privacy} role="note">
          <strong>隐私</strong>
          <p>
            只有整行自然语音会把歌词文本发送到 Microsoft Azure；用户录音始终只保存在本机。API
            key 仅存于此浏览器，不会提交到 Git。
          </p>
        </div>

        <label className={styles.field}>
          <span className={styles.label}>Azure Speech key</span>
          <input
            className={styles.input}
            type="password"
            value={keyInput}
            onChange={(event) => setKeyInput(event.target.value)}
            placeholder={stored.azureKey ? '已保存（留空保留现有 key）' : '粘贴 Azure Speech key'}
            autoComplete="off"
            spellCheck={false}
          />
        </label>

        <div className={styles.row}>
          <label className={styles.field}>
            <span className={styles.label}>Region</span>
            <input
              className={styles.input}
              value={region}
              onChange={(event) => setRegion(event.target.value)}
              placeholder="eastasia"
              autoComplete="off"
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>整行自然语音音色（Azure）</span>
            <select
              className={styles.input}
              value={voiceId}
              onChange={(event) => setVoiceId(event.target.value)}
              disabled={!hasKey}
            >
              {AZURE_CANTONESE_VOICES.map((voice) => (
                <option key={voice.id} value={voice.id}>
                  {voice.label}
                </option>
              ))}
            </select>
            <span className={styles.fieldNote}>
              {!hasKey
                ? '未配置 key：音色暂不生效，整行与单字都使用离线男声。'
                : !preferNaturalLine
                  ? '已关闭整行自然语音：音色暂不生效。'
                  : '音色只作用于整行 Azure 语音；单字始终使用离线音节库男声。'}
            </span>
          </label>
        </div>

        <label className={styles.field}>
          <span className={styles.label}>标准发音语速</span>
          <select
            className={styles.input}
            value={rate}
            onChange={(event) => setRate(Number(event.target.value))}
          >
            {PRONUNCIATION_RATES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <p className={styles.status}>只影响标准发音；你的录音回放始终是 1.0×。</p>

        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={preferNaturalLine}
            onChange={(event) => setPreferNaturalLine(event.target.checked)}
          />
          <span>整行优先使用 Azure 自然语音；不可用时自动回退离线逐字读音</span>
        </label>

        <p className={styles.status}>
          {stored.azureKey
            ? `已配置 Azure${saved ? ' · 设置已保存' : ''}；整行将按上方开关使用自然语音。`
            : '尚未配置 Azure；整行当前使用离线逐字读音。'}
        </p>

        {previewError ? (
          <p className={styles.error} role="alert">
            {previewError}
          </p>
        ) : null}

        <div className={styles.actions}>
          {stored.azureKey ? (
            <button type="button" className={styles.clear} onClick={clearKey}>
              清除 key
            </button>
          ) : (
            <span />
          )}
          <div className={styles.primaryActions}>
            <button type="button" className={styles.cancel} onClick={onClose}>
              取消
            </button>
            <button type="button" className={styles.preview} onClick={() => void preview()} disabled={previewing}>
              {previewing ? '生成中…' : '保存并试听'}
            </button>
            <button type="submit" className={styles.submit}>
              保存设置
            </button>
          </div>
        </div>
      </form>
    </dialog>
  )
}
