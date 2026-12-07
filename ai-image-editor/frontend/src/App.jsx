import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Guidelines from './components/Guidelines'
import Showcase from './components/Showcase'
import Workflow from './components/Workflow'
import About from './components/About'
import Footer from './components/Footer'
import Login from './components/Login'
import Dashboard from './components/Dashboard'

function App() {
  const [session, setSession] = useState(null)
  const [activeView, setActiveView] = useState('overview') // 'overview' | 'login' | 'dashboard'
  const [selectedTemplateId, setSelectedTemplateId] = useState(null)
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session) {
        setActiveView('dashboard')
      }
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session) {
        setActiveView('dashboard')
      } else {
        setActiveView('overview')
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLaunchStudio = (templateId = null) => {
    if (templateId) {
      setSelectedTemplateId(templateId)
    }
    if (session) {
      setActiveView('dashboard')
    } else {
      setActiveView('login')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0d1116] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-[#00df8f] border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-mono tracking-widest text-gray-400 uppercase">
            Initializing Studio Experience...
          </span>
        </div>
      </div>
    )
  }

  // Login view
  if (activeView === 'login' && !session) {
    return <Login onBackToOverview={() => setActiveView('overview')} />
  }

  // Dashboard view (Authenticated)
  if (activeView === 'dashboard' && session) {
    return (
      <Dashboard 
        session={session} 
        onBackToOverview={() => setActiveView('overview')} 
        initialTemplateId={selectedTemplateId}
      />
    )
  }

  // Default Overview / Landing Page
  return (
    <div className="min-h-screen bg-[#0d1116] text-white font-sans selection:bg-[#00df8f] selection:text-black">
      <Navbar 
        onLaunchStudio={handleLaunchStudio} 
        session={session} 
      />
      <main>
        <Hero onLaunchStudio={handleLaunchStudio} />
        <Guidelines />
        <Showcase onLaunchStudio={handleLaunchStudio} />
        <Workflow />
        <About />
      </main>
      <Footer onLaunchStudio={handleLaunchStudio} />
    </div>
  )
}

export default App
