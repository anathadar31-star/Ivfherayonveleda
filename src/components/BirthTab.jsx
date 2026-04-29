import { useState } from 'react'
import { useStorage, formatDate, today } from '../utils'

const nowTime = () => new Date().toTimeString().slice(0, 5)

export default function BirthTab() {
  const [birth, setBirth] = useStorage('ivf_birth', {
    babyName: '', birthDate: '', weight: '', length: '', notes: ''
  })
  const [feeding, setFeeding] = useStorage('ivf_feeding', [])
  const [postNotes, setPostNotes] = useStorage('ivf_postnotes', [])
  const [noteText, setNoteText] = useState('')
  const [showFeedForm, setShowFeedForm] = useState(false)
  const [feedForm, setFeedForm] = useState({ type: 'הנקה', side: '', duration: '', amount: '', time: nowTime() })

  const addFeeding = () => {
    setFeeding([{ ...feedForm, id: Date.now(), date: today() }, ...feeding])
    setShowFeedForm(false)
    setFeedForm({ type: 'הנקה', side: '', duration: '', amount: '', time: nowTime() })
  }

  const addNote = () => {
    if (!noteText.trim()) return
    setPostNotes([{ id: Date.now(), date: today(), text: noteText }, ...postNotes])
    setNoteText('')
  }

  let babyAge = null
  if (birth.birthDate) {
    const days = Math.floor((new Date() - new Date(birth.birthDate + 'T12:00:00')) / (1000 * 60 * 60 * 24))
    const weeks = Math.floor(days / 7)
    const rem = days % 7
    if (weeks > 0) {
      babyAge = `${weeks} שבועות${rem > 0 ? ` ו-${rem} ימים` : ''}`
    } else {
      babyAge = `${days} ימים`
    }
  }

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>לידה ואחריה</h2>
      </div>

      <div className="card">
        <h3>פרטי הלידה</h3>
        <div className="form-row">
          <label>שם התינוק/ת</label>
          <input
            value={birth.babyName}
            onChange={e => setBirth({ ...birth, babyName: e.target.value })}
            placeholder="שם יפה... 💕"
          />
        </div>
        <div className="form-row">
          <label>תאריך לידה</label>
          <input
            type="date"
            value={birth.birthDate}
            onChange={e => setBirth({ ...birth, birthDate: e.target.value })}
          />
        </div>
        <div className="form-row">
          <label>משקל לידה</label>
          <input
            value={birth.weight}
            onChange={e => setBirth({ ...birth, weight: e.target.value })}
            placeholder='3.2 ק"ג'
          />
        </div>
        <div className="form-row">
          <label>אורך</label>
          <input
            value={birth.length}
            onChange={e => setBirth({ ...birth, length: e.target.value })}
            placeholder='50 ס"מ'
          />
        </div>
        <div className="form-row">
          <label>הערות על הלידה</label>
          <textarea
            value={birth.notes}
            onChange={e => setBirth({ ...birth, notes: e.target.value })}
            rows={2}
            placeholder="איך היה, מה קרה..."
          />
        </div>
      </div>

      {birth.birthDate && babyAge && (
        <div className="week-display card baby-card">
          <div className="week-number">👶</div>
          <div className="week-label">
            {birth.babyName || 'התינוק/ת שלנו'}
          </div>
          <div className="week-label baby-age">גיל: {babyAge}</div>
          {birth.weight && <div className="week-sub">משקל לידה: {birth.weight}</div>}
          {birth.length && <div className="week-sub">אורך: {birth.length}</div>}
        </div>
      )}

      {birth.birthDate && (
        <>
          <div className="tab-header" style={{ marginTop: 8 }}>
            <h3>יומן האכלות</h3>
            <button className="btn-primary" onClick={() => setShowFeedForm(!showFeedForm)}>
              + האכלה
            </button>
          </div>

          {showFeedForm && (
            <div className="form-card">
              <h3>האכלה חדשה</h3>
              <div className="form-row">
                <label>סוג</label>
                <select value={feedForm.type} onChange={e => setFeedForm({ ...feedForm, type: e.target.value })}>
                  <option>הנקה</option>
                  <option>בקבוק - חלב אם</option>
                  <option>בקבוק - פורמולה</option>
                </select>
              </div>
              {feedForm.type === 'הנקה' && (
                <div className="form-row">
                  <label>צד</label>
                  <select value={feedForm.side} onChange={e => setFeedForm({ ...feedForm, side: e.target.value })}>
                    <option value="">לא רלוונטי</option>
                    <option>שמאל</option>
                    <option>ימין</option>
                    <option>שניהם</option>
                  </select>
                </div>
              )}
              <div className="form-row">
                <label>שעה</label>
                <input
                  type="time"
                  value={feedForm.time}
                  onChange={e => setFeedForm({ ...feedForm, time: e.target.value })}
                />
              </div>
              <div className="form-row">
                <label>
                  {feedForm.type === 'הנקה' ? 'משך (דקות)' : 'כמות (מ"ל)'}
                </label>
                <input
                  type="number"
                  value={feedForm.type === 'הנקה' ? feedForm.duration : feedForm.amount}
                  onChange={e => feedForm.type === 'הנקה'
                    ? setFeedForm({ ...feedForm, duration: e.target.value })
                    : setFeedForm({ ...feedForm, amount: e.target.value })
                  }
                  placeholder={feedForm.type === 'הנקה' ? '20' : '80'}
                />
              </div>
              <div className="form-actions">
                <button className="btn-primary" onClick={addFeeding}>שמירה</button>
                <button className="btn-secondary" onClick={() => setShowFeedForm(false)}>ביטול</button>
              </div>
            </div>
          )}

          {feeding.length === 0 && (
            <p className="empty-msg">עדיין לא תיעדת האכלות 🍼</p>
          )}

          {feeding.slice(0, 20).map(f => (
            <div key={f.id} className="card compact">
              <span className="feed-icon">{f.type === 'הנקה' ? '🤱' : '🍼'}</span>
              <div className="feed-info">
                <span>{f.type}{f.side ? ` (${f.side})` : ''}</span>
                <span className="subtitle">{formatDate(f.date)} {f.time}</span>
              </div>
              {(f.duration || f.amount) && (
                <span className="feed-amount">
                  {f.type === 'הנקה' ? `${f.duration} דק'` : `${f.amount} מ"ל`}
                </span>
              )}
              <button className="btn-del" onClick={() => setFeeding(feeding.filter(x => x.id !== f.id))}>✕</button>
            </div>
          ))}

          <div className="tab-header" style={{ marginTop: 16 }}>
            <h3>יומן אחרי לידה</h3>
          </div>
          <div className="card">
            <textarea
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
              rows={3}
              placeholder="איך את מרגישה היום? מה קרה? 💕"
            />
            <button className="btn-primary" style={{ marginTop: 8 }} onClick={addNote}>שמירה</button>
          </div>

          {postNotes.map(n => (
            <div key={n.id} className="card journal-card">
              <div className="card-header">
                <span className="date-label">{formatDate(n.date)}</span>
                <button className="btn-del" onClick={() => setPostNotes(postNotes.filter(x => x.id !== n.id))}>✕</button>
              </div>
              <p>{n.text}</p>
            </div>
          ))}
        </>
      )}

      {!birth.birthDate && (
        <p className="empty-msg">מלאי את פרטי הלידה כשהרגע יגיע 👶</p>
      )}
    </div>
  )
}
