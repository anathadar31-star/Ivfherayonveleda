import { useState } from 'react'
import { useStorage, today } from '../utils'

const WEEK_INFO = {
  3:  'העובר בגודל גרעין פרג. ההשתרשות מתחילה.',
  4:  'ההשתרשות הושלמה! הגוף מתחיל לייצר HCG.',
  5:  'מתחיל להיבנות הלב. גודל שומשום.',
  6:  'ניתן לשמוע דופק לראשונה באולטרסאונד! 💗',
  7:  'מתפתחים ניצני ידיים ורגליים.',
  8:  'גודל פטל. כל האיברים הראשיים מתפתחים.',
  9:  'האצבעות מתחילות להיפרד.',
  10: 'כבר לא עובר - עכשיו עוברון! הזנב נעלם.',
  11: 'ניתן לשמוע דופק עם דופלר.',
  12: 'סוף שליש ראשון! הסיכון לפלישה יורד משמעותית. 🎉',
  13: 'תחילת שליש שני. הבטן מתחילה להיראות.',
  14: 'המין ניתן לזיהוי.',
  15: 'הופעת שיער דק (לנוגו) על הגוף.',
  16: 'ייתכן שתרגישי את התנועות הראשונות!',
  17: 'השלד מתאבן. העובר שומע.',
  18: 'ייתכן שתרגישי בעיטות! 👣',
  19: 'נוצרת שכבת ורניקס מגנה.',
  20: 'אמצע ההריון! בדיקת מחצית ההריון. 🎉',
  21: 'השלפוחית והכליות פועלות.',
  22: 'יכול לישון ולהתעורר.',
  23: 'מתחיל להרגיש כאב.',
  24: 'גבול כדאיות חיים מחוץ לרחם.',
  25: 'מגיב לקולות מבחוץ.',
  26: 'עיניים נפתחות לראשונה.',
  27: 'הריאות מתחילות לייצר surfactant.',
  28: 'תחילת שליש שלישי! 🌟',
  29: 'מניין תנועות חשוב.',
  30: 'מצבר שומן מתחת לעור.',
  31: 'יכול לפקוח ולעצום עיניים.',
  32: 'מתרגל נשימה. ציפורניים גדלות.',
  33: 'מוח ומערכת עצבים מתפתחים במהירות.',
  34: 'הריאות כמעט בשלות.',
  35: 'הפוך ברוב המקרים (ראש למטה).',
  36: 'כמעט מלא! אפשר ללדת בכל שבוע.',
  37: 'הריון מלא (full term)! 🎊',
  38: 'בשל לחלוטין.',
  39: 'בשל לחלוטין.',
  40: 'מועד הלידה המשוער! 🍼',
}

export default function PregnancyTab() {
  const [pregnancy, setPregnancy] = useStorage('ivf_pregnancy', {
    transferDate: '', weekNotes: {}
  })
  const [noteText, setNoteText] = useState('')

  let currentWeek = null
  let currentDay = null
  let daysLeft = null

  if (pregnancy.transferDate) {
    const transfer = new Date(pregnancy.transferDate + 'T12:00:00')
    const now = new Date()
    const diffDays = Math.floor((now - transfer) / (1000 * 60 * 60 * 24))
    // Day-5 blastocyst transfer ≈ 19 days of pregnancy at time of transfer
    const pregnancyDays = diffDays + 19
    currentWeek = Math.floor(pregnancyDays / 7)
    currentDay = pregnancyDays % 7
    daysLeft = Math.max(0, 280 - pregnancyDays)
  }

  const saveNote = () => {
    if (!noteText.trim() || currentWeek === null) return
    setPregnancy({
      ...pregnancy,
      weekNotes: { ...pregnancy.weekNotes, [currentWeek]: noteText }
    })
    setNoteText('')
  }

  const deleteNote = (week) => {
    const weekNotes = { ...pregnancy.weekNotes }
    delete weekNotes[week]
    setPregnancy({ ...pregnancy, weekNotes })
  }

  const pct = currentWeek ? Math.min(Math.round(currentWeek / 40 * 100), 100) : 0

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>מעקב הריון</h2>
      </div>

      <div className="card">
        <div className="form-row">
          <label>תאריך החזרת עוברים</label>
          <input
            type="date"
            value={pregnancy.transferDate}
            onChange={e => setPregnancy({ ...pregnancy, transferDate: e.target.value })}
          />
        </div>
        <p className="helper-text">
          הזיני את התאריך שבו הוחזר העובר לרחם, ואני אחשב בשבילך את שבוע ההריון 🌸
        </p>
      </div>

      {currentWeek !== null && currentWeek > 0 && (
        <>
          <div className="week-display card">
            <div className="week-number">{currentWeek}</div>
            <div className="week-label">שבוע הריון + {currentDay} ימים</div>

            {WEEK_INFO[currentWeek] && (
              <p className="week-info">{WEEK_INFO[currentWeek]}</p>
            )}

            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <div className="progress-row">
              <span className="progress-label">{pct}% מהדרך</span>
              {daysLeft > 0 && (
                <span className="progress-label">עוד {daysLeft} ימים ללידה המשוערת</span>
              )}
            </div>
          </div>

          <div className="card">
            <h3>איך את מרגישה השבוע?</h3>
            <textarea
              value={noteText !== '' ? noteText : (pregnancy.weekNotes[currentWeek] || '')}
              onChange={e => setNoteText(e.target.value)}
              rows={3}
              placeholder={`כתבי הערה לשבוע ${currentWeek}...`}
            />
            <button className="btn-primary" style={{ marginTop: 8 }} onClick={saveNote}>
              שמירה
            </button>
          </div>

          {Object.keys(pregnancy.weekNotes).length > 0 && (
            <div>
              <h3 className="section-title">יומן ההריון שלי</h3>
              {Object.entries(pregnancy.weekNotes)
                .sort((a, b) => Number(b[0]) - Number(a[0]))
                .map(([week, note]) => (
                  <div key={week} className="card journal-card">
                    <div className="card-header">
                      <h4>שבוע {week}</h4>
                      <button className="btn-del" onClick={() => deleteNote(week)}>✕</button>
                    </div>
                    <p>{note}</p>
                  </div>
                ))}
            </div>
          )}
        </>
      )}

      {!pregnancy.transferDate && (
        <p className="empty-msg">הזיני את תאריך החזרת העוברים כדי להתחיל 🌸</p>
      )}
    </div>
  )
}
