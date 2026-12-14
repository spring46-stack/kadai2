import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './App.css'

function App() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [titleInput, setTitleInput] = useState('')
  const [timeInput, setTimeInput] = useState('0')

  useEffect(() => {
    let active = true

    async function loadRecords() {
      if (!supabase) {
        setError('Supabaseの接続情報がありません。.envを設定してください。')
        setLoading(false)
        return
      }

      const { data, error: fetchError } = await supabase
        .from('study-record')
        .select('id, title, time')

      if (!active) return

      if (fetchError) {
        setError(`学習記録を読み込めませんでした: ${fetchError.message}`)
      } else {
        setRecords(data ?? [])
      }
      setLoading(false)
    }

    loadRecords()

    return () => {
      active = false
    }
  }, [])

  const totalTime = records.reduce((total, record) => total + record.time, 0)

  return (
    <main className="app-shell">
      <div className="record-form">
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
      </div>

      <section className="entry-preview" aria-label="入力されている学習内容">
        <p>入力されている学習内容：{titleInput}</p>
        <p>入力されている時間：{timeInput || '0'}時間</p>
      </section>

      {loading ? (
        <p className="status-message" role="status" aria-live="polite">
          学習記録を読み込んでいます...
        </p>
      ) : error ? (
        <p className="status-message error-message" role="alert">
          {error}
        </p>
      ) : records.length === 0 ? (
        <p className="status-message">学習記録はありません。</p>
      ) : (
        <ul className="record-list" aria-label="学習記録一覧">
          {records.map((record) => (
            <li className="record-row" key={record.id}>
              {record.title} {record.time}時間
            </li>
          ))}
        </ul>
      )}

      <button
        className="register-button"
        type="button"
        disabled
        title="このMVPでは記録の登録はできません"
        aria-describedby="registration-note"
      >
        登録
      </button>
      <span id="registration-note" className="visually-hidden">
        MVP1では記録の登録機能はありません。
      </span>

      <p className="total-time">
        合計時間：{loading ? '—' : totalTime} / 1000 (h)
      </p>
    </main>
  )
}

export default App
