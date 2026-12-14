import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './App.css'

function App() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [titleInput, setTitleInput] = useState('')
  const [timeInput, setTimeInput] = useState('0')
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    let active = true

    async function loadRecords() {
      if (!supabase) {
        setLoadError('Supabaseの接続情報がありません。.envを設定してください。')
        setLoading(false)
        return
      }

      try {
        const { data, error: fetchError } = await supabase
          .from('study-record')
          .select('id, title, time')

        if (!active) return

        if (fetchError) {
          setLoadError(`学習記録を読み込めませんでした: ${fetchError.message}`)
        } else {
          setRecords(data ?? [])
        }
      } catch (requestError) {
        if (active) {
          const message =
            requestError instanceof Error ? requestError.message : String(requestError)
          setLoadError(`学習記録を読み込めませんでした: ${message}`)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadRecords()

    return () => {
      active = false
    }
  }, [])

  const totalTime = records.reduce((total, record) => total + record.time, 0)

  async function handleSubmit(event) {
    event.preventDefault()

    const title = titleInput.trim()
    const time = Number(timeInput)

    if (!title) {
      setSubmitError('学習内容を入力してください。')
      return
    }

    if (timeInput.trim() === '' || !Number.isInteger(time) || time < 0) {
      setSubmitError('学習時間は0以上の整数で入力してください。')
      return
    }

    if (!supabase) {
      setSubmitError('Supabaseの接続情報がありません。.envを設定してください。')
      return
    }

    setSubmitError('')
    setSaving(true)

    try {
      const { data, error: insertError } = await supabase
        .from('study-record')
        .insert({ title, time })
        .select('id, title, time')
        .single()

      if (insertError) {
        const message =
          insertError.code === '42501'
            ? `SupabaseのRLSで登録が拒否されました。anonにINSERTを許可するポリシーが必要です。詳細: ${insertError.message}`
            : insertError.message
        setSubmitError(`学習記録を登録できませんでした: ${message}`)
        return
      }

      setRecords((currentRecords) => [...currentRecords, data])
      setTitleInput('')
      setTimeInput('0')
    } catch (requestError) {
      const message =
        requestError instanceof Error ? requestError.message : String(requestError)
      setSubmitError(`学習記録を登録できませんでした: ${message}`)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(recordId) {
    if (!supabase) {
      setDeleteError('Supabaseの接続情報がありません。.envを設定してください。')
      return
    }

    setDeleteError('')
    setDeletingId(recordId)

    try {
      const { data, error: removeError } = await supabase
        .from('study-record')
        .delete()
        .eq('id', recordId)
        .select('id')
        .maybeSingle()

      if (removeError) {
        const message =
          removeError.code === '42501'
            ? `SupabaseのRLSで削除が拒否されました。anonにDELETEを許可するポリシーが必要です。詳細: ${removeError.message}`
            : removeError.message
        setDeleteError(`学習記録を削除できませんでした: ${message}`)
        return
      }

      if (!data) {
        setDeleteError(
          '学習記録を削除できませんでした。削除ポリシーが未設定か、対象の記録が見つかりません。',
        )
        return
      }

      setRecords((currentRecords) =>
        currentRecords.filter((record) => record.id !== recordId),
      )
    } catch (requestError) {
      const message =
        requestError instanceof Error ? requestError.message : String(requestError)
      setDeleteError(`学習記録を削除できませんでした: ${message}`)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <main className="app-shell">
      <h1 className="app-title">学習記録アプリ</h1>
      <form className="record-form" onSubmit={handleSubmit}>
        <label htmlFor="study-title">
          学習内容
          <input
            id="study-title"
            className="record-input"
            type="text"
            value={titleInput}
            onChange={(event) => setTitleInput(event.target.value)}
          />
        </label>
        <label htmlFor="study-time">
          学習時間
          <input
            id="study-time"
            className="record-input"
            type="number"
            min="0"
            step="1"
            value={timeInput}
            onChange={(event) => setTimeInput(event.target.value)}
          />
        </label>
        <section className="entry-preview" aria-label="入力されている学習内容">
          <p>入力されている学習内容：{titleInput}</p>
          <p>入力されている時間：{timeInput || '0'}時間</p>
        </section>
        <button
          className="register-button"
          type="submit"
          disabled={saving || loading || Boolean(loadError)}
        >
          {saving ? '登録中...' : '登録'}
        </button>
      </form>

      {loading ? (
        <p className="status-message" role="status" aria-live="polite">
          学習記録を読み込んでいます...
        </p>
      ) : loadError ? (
        <p className="status-message error-message" role="alert">
          {loadError}
        </p>
      ) : records.length === 0 ? (
        <p className="status-message">学習記録はありません。</p>
      ) : (
        <ul className="record-list" aria-label="学習記録一覧">
          {records.map((record) => (
            <li className="record-row" key={record.id}>
              <span>
                {record.title} {record.time}時間
              </span>
              <button
                className="delete-button"
                type="button"
                aria-label={`${record.title}を削除`}
                disabled={deletingId !== null}
                onClick={() => handleDelete(record.id)}
              >
                {deletingId === record.id ? '削除中...' : '削除'}
              </button>
            </li>
          ))}
        </ul>
      )}

      {submitError && (
        <p className="status-message error-message" role="alert">
          {submitError}
        </p>
      )}
      {deleteError && (
        <p className="status-message error-message" role="alert">
          {deleteError}
        </p>
      )}

      <p className="total-time">
        合計時間：{loading ? '—' : totalTime} / 1000 (h)
      </p>
    </main>
  )
}

export default App
