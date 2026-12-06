import { useState } from 'react'

type Project = {
  id: number
  name: string
  code: string
  date: string
}

export default function App() {
  const [message, setMessage] = useState('')
  const [reply, setReply] = useState('नमस्ते! मैं RUDRA AI DEVELOPER हूँ।')
  const [listening, setListening] = useState(false)
  const [websiteCode, setWebsiteCode] = useState('')
  const [building, setBuilding] = useState(false)
  const [showProjects, setShowProjects] = useState(false)

  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('rudra_projects') || '[]')
    } catch {
      return []
    }
  })

  const saveProjects = (updated: Project[]) => {
    setProjects(updated)
    localStorage.setItem('rudra_projects', JSON.stringify(updated))
  }

  const sendMessage = async (text: string) => {
    if (!text.trim()) return

    setReply('Gemini सोच रहा है...')

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      })

      const data = await response.json()
      const answer = data.reply || data.error || 'कोई जवाब नहीं मिला।'

      setReply(answer)

      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel()
        const speech = new SpeechSynthesisUtterance(answer)
        speech.lang = 'hi-IN'
        window.speechSynthesis.speak(speech)
      }
    } catch {
      setReply('सर्वर से कनेक्शन नहीं हो पाया।')
    }
  }

  const buildWebsite = async () => {
    if (!message.trim()) {
      setReply('पहले बताइए कि क्या बनाना है।')
      return
    }

    setBuilding(true)
    setReply('आपका प्रोजेक्ट बनाया जा रहा है...')

    try {
      const prompt = `
आप एक एक्सपर्ट वेब डेवलपर हैं।
यूजर की मांग के अनुसार पूरी वेबसाइट या ऐप का HTML बनाएं।
HTML, CSS और JavaScript एक ही HTML फाइल में हों।
डिजाइन आधुनिक और मोबाइल फ्रेंडली हो।
केवल पूरा HTML कोड दें। Markdown code fence न लगाएं।

यूजर की मांग: ${message}
`

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt })
      })

      const data = await response.json()

      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'प्रोजेक्ट नहीं बन पाया।')
      }

      let code = data.reply.trim()
      code = code.replace(/^```html\s*/i, '')
      code = code.replace(/^```\s*/i, '')
      code = code.replace(/\s*```$/, '')

      const project: Project = {
        id: Date.now(),
        name: message.slice(0, 45),
        code,
        date: new Date().toLocaleString('hi-IN')
      }

      saveProjects([project, ...projects])
      setWebsiteCode(code)
      setReply('🎉 प्रोजेक्ट बन गया और My Projects में सेव हो गया!')
      setShowProjects(false)

    } catch (error) {
      setReply(error instanceof Error ? error.message : 'कुछ समस्या आई।')
    } finally {
      setBuilding(false)
    }
  }

  const handleVoice = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition

    if (!SpeechRecognition) {
      alert('ब्राउज़र में Voice Command उपलब्ध नहीं है।')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'hi-IN'
    recognition.continuous = false

    recognition.onstart = () => setListening(true)
    recognition.onend = () => setListening(false)

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript
      setMessage(text)
      sendMessage(text)
    }

    recognition.onerror = () => {
      setListening(false)
      alert('माइक की अनुमति चेक करें।')
    }

    recognition.start()
  }

  const downloadProject = (code: string, name: string) => {
    const blob = new Blob([code], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `${name.replace(/[^a-z0-9]/gi, '_')}.html`
    link.click()

    URL.revokeObjectURL(url)
  }

  const items = [
    'Create Website',
    'Create App',
    'Code Generator',
    'Bug Fixer',
    'Voice Command',
    'My Projects'
  ]

  return (
    <div style={{
      minHeight: '100vh',
      background: '#101827',
      color: 'white',
      padding: 20,
      fontFamily: 'Arial'
    }}>

      <h1 style={{ color: '#38bdf8' }}>RUDRA AI DEVELOPER</h1>
      <h3>आपका अपना AI Software Developer</h3>

      <h2>आप क्या बनाना चाहते हैं?</h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: 12
      }}>
        {items.map(item => (
          <button
            key={item}
            onClick={() => {
              if (item === 'Voice Command') {
                handleVoice()
              } else if (item === 'My Projects') {
                setShowProjects(!showProjects)
              } else {
                setMessage(item)
                setShowProjects(false)
              }
            }}
            style={{
              padding: 16,
              borderRadius: 12,
              border: '1px solid #38bdf8',
              background: '#1e293b',
              color: 'white',
              fontSize: 15
            }}
          >
            {item}
          </button>
        ))}
      </div>

      <h2>AI Developer Chat</h2>

      <div style={{
        background: '#1e293b',
        padding: 15,
        borderRadius: 12,
        marginBottom: 15
      }}>
        {reply}
      </div>

      <textarea
        value={message}
        onChange={e => setMessage(e.target.value)}
        placeholder="हिंदी में लिखें कि क्या बनाना है..."
        style={{
          width: '100%',
          minHeight: 90,
          padding: 12,
          boxSizing: 'border-box',
          borderRadius: 10,
          fontSize: 16
        }}
      />

      <button onClick={() => {
        sendMessage(message)
        setMessage('')
      }} style={{
        marginTop: 12,
        padding: 14,
        background: '#0284c7',
        color: 'white',
        border: 'none',
        borderRadius: 10
      }}>
        Send
      </button>

      <button onClick={handleVoice} style={{
        marginTop: 12,
        marginLeft: 10,
        padding: 14,
        background: '#16a34a',
        color: 'white',
        border: 'none',
        borderRadius: 10
      }}>
        {listening ? '🎙️ सुन रहा हूँ...' : '🎤 बोलकर पूछें'}
      </button>

      <button
        onClick={buildWebsite}
        disabled={building}
        style={{
          width: '100%',
          marginTop: 18,
          padding: 16,
          background: '#7c3aed',
          color: 'white',
          border: 'none',
          borderRadius: 10,
          fontSize: 18
        }}
      >
        {building ? '⏳ बन रहा है...' : '🚀 AI से वेबसाइट / ऐप बनाओ'}
      </button>

      {websiteCode && (
        <div style={{ marginTop: 25 }}>
          <h2>🌐 Live Preview</h2>

          <iframe
            title="Website Preview"
            srcDoc={websiteCode}
            sandbox="allow-scripts"
            style={{
              width: '100%',
              height: 500,
              background: 'white',
              border: '2px solid #38bdf8',
              borderRadius: 12
            }}
          />

          <button
            onClick={() => downloadProject(websiteCode, 'rudra-project')}
            style={{
              width: '100%',
              marginTop: 12,
              padding: 15,
              background: '#16a34a',
              color: 'white',
              border: 'none',
              borderRadius: 10
            }}
          >
            📥 Download Project
          </button>
        </div>
      )}

      {showProjects && (
        <div style={{ marginTop: 25 }}>
          <h2>📁 My Projects</h2>

          {projects.length === 0 && (
            <p>अभी कोई प्रोजेक्ट सेव नहीं है।</p>
          )}

          {projects.map(project => (
            <div key={project.id} style={{
              background: '#1e293b',
              padding: 15,
              borderRadius: 12,
              marginBottom: 12
            }}>
              <h3>{project.name}</h3>
              <p>📅 {project.date}</p>

              <button
                onClick={() => {
                  setWebsiteCode(project.code)
                  setShowProjects(false)
                  setReply('आपका सेव किया हुआ प्रोजेक्ट खुल गया।')
                }}
                style={{
                  padding: 10,
                  background: '#0284c7',
                  color: 'white',
                  border: 'none',
                  borderRadius: 8
                }}
              >
                Open Project
              </button>

              <button
                onClick={() => downloadProject(project.code, project.name)}
                style={{
                  padding: 10,
                  marginLeft: 8,
                  background: '#16a34a',
                  color: 'white',
                  border: 'none',
                  borderRadius: 8
                }}
              >
                Download
              </button>

              <button
                onClick={() => {
                  if (confirm('क्या यह प्रोजेक्ट डिलीट करना है?')) {
                    saveProjects(projects.filter(p => p.id !== project.id))
                  }
                }}
                style={{
                  padding: 10,
                  marginLeft: 8,
                  marginTop: 8,
                  background: '#dc2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: 8
                }}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

    </div>
  )
}