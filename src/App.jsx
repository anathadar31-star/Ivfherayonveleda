import { useState } from 'react'
import MedicationsTab from './components/MedicationsTab'
import AppointmentsTab from './components/AppointmentsTab'
import TestsTab from './components/TestsTab'
import PregnancyTab from './components/PregnancyTab'
import BirthTab from './components/BirthTab'

const TABS = [
  { id: 'medications', label: '💊', title: 'תרופות' },
  { id: 'appointments', label: '📅', title: 'תורים' },
  { id: 'tests', label: '🔬', title: 'בדיקות' },
  { id: 'pregnancy', label: '🤰', title: 'הריון' },
  { id: 'birth', label: '👶', title: 'לידה' },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('medications')

  return (
    <div className="app" dir="rtl">
      <header className="header">
        <h1>המסע שלי 💕</h1>
        <p className="header-sub">מלווה אותך מ-IVF ועד אחרי הלידה</p>
      </header>

      <nav className="nav">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`nav-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="nav-icon">{tab.label}</span>
            <span className="nav-title">{tab.title}</span>
          </button>
        ))}
      </nav>

      <main className="main">
        {activeTab === 'medications'  && <MedicationsTab />}
        {activeTab === 'appointments' && <AppointmentsTab />}
        {activeTab === 'tests'        && <TestsTab />}
        {activeTab === 'pregnancy'    && <PregnancyTab />}
        {activeTab === 'birth'        && <BirthTab />}
      </main>
    </div>
  )
}
