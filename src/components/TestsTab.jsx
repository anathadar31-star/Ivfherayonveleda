import { useState } from 'react'
import { useStorage, formatDate, today } from '../utils'

const BLOOD_MARKERS = [
  'E2 (אסטרדיול)', 'LH', 'FSH', 'פרוגסטרון',
  'בטא HCG', 'TSH', 'AMH', 'פרולקטין', 'אחר'
]

const EMPTY_FORM = {
  type: 'בדיקת דם',
  date: today(),
  results: [{ name: '', value: '', unit: '' }],
  notes: ''
}

export default function TestsTab() {
  const [tests, setTests] = useStorage('ivf_tests', [])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)

  const updateResult = (i, field, val) => {
    const results = form.results.map((r, idx) => idx === i ? { ...r, [field]: val } : r)
    setForm({ ...form, results })
  }

  const addTest = () => {
    setTests([...tests, { ...form, id: Date.now() }])
    setShowForm(false)
    setForm(EMPTY_FORM)
  }

  const deleteTest = (id) => setTests(tests.filter(t => t.id !== id))

  const sorted = [...tests].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>הבדיקות שלי</h2>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          + הוסיפי בדיקה
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <h3>בדיקה חדשה</h3>

          <div className="form-row">
            <label>סוג הבדיקה</label>
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
              <option>בדיקת דם</option>
              <option>אולטרסאונד</option>
              <option>בדיקת שתן</option>
              <option>אחר</option>
            </select>
          </div>

          <div className="form-row">
            <label>תאריך</label>
            <input
              type="date"
              value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })}
            />
          </div>

          <div className="form-row">
            <label>תוצאות</label>
            {form.results.map((r, i) => (
              <div key={i} className="result-row">
                {form.type === 'בדיקת דם' ? (
                  <select
                    value={r.name}
                    onChange={e => updateResult(i, 'name', e.target.value)}
                  >
                    <option value="">בחרי...</option>
                    {BLOOD_MARKERS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                ) : (
                  <input
                    placeholder="פרמטר"
                    value={r.name}
                    onChange={e => updateResult(i, 'name', e.target.value)}
                  />
                )}
                <input
                  placeholder="ערך"
                  value={r.value}
                  onChange={e => updateResult(i, 'value', e.target.value)}
                  className="result-value-input"
                />
                <input
                  placeholder="יחידה"
                  value={r.unit}
                  onChange={e => updateResult(i, 'unit', e.target.value)}
                  className="result-unit-input"
                />
                {form.results.length > 1 && (
                  <button
                    className="btn-del"
                    onClick={() => setForm({ ...form, results: form.results.filter((_, j) => j !== i) })}
                  >✕</button>
                )}
              </div>
            ))}
            <button
              className="btn-link"
              onClick={() => setForm({ ...form, results: [...form.results, { name: '', value: '', unit: '' }] })}
            >
              + הוסיפי ערך
            </button>
          </div>

          <div className="form-row">
            <label>הערות</label>
            <textarea
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
              rows={2}
              placeholder="הערות הרופאה, ממצאים..."
            />
          </div>

          <div className="form-actions">
            <button className="btn-primary" onClick={addTest}>שמירה</button>
            <button className="btn-secondary" onClick={() => setShowForm(false)}>ביטול</button>
          </div>
        </div>
      )}

      {tests.length === 0 && !showForm && (
        <p className="empty-msg">עדיין לא הוספת בדיקות 🔬</p>
      )}

      {sorted.map(test => (
        <div key={test.id} className="card">
          <div className="card-header">
            <div>
              <h3>{test.type}</h3>
              <span className="subtitle">{formatDate(test.date)}</span>
            </div>
            <button className="btn-del" onClick={() => deleteTest(test.id)}>✕</button>
          </div>

          {test.results.filter(r => r.name || r.value).length > 0 && (
            <div className="results-grid">
              {test.results.filter(r => r.name || r.value).map((r, i) => (
                <div key={i} className="result-item">
                  <span className="result-name">{r.name}</span>
                  <span className="result-val">{r.value}{r.unit ? ` ${r.unit}` : ''}</span>
                </div>
              ))}
            </div>
          )}

          {test.notes && <p className="notes">{test.notes}</p>}
        </div>
      ))}
    </div>
  )
}
