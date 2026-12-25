
import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [apiStatus, setApiStatus] = useState('Checking...')

  useEffect(() => {
    fetch('http://localhost:5000/api/health')
      .then(response => response.json())
      .then(data => {
        setApiStatus(data.message)
      })
      .catch(() => {
        setApiStatus('API Disconnected')
      })
  }, [])

  return (
    <div>
      <nav>
        <h2>KalaConnect</h2>

        <div>
          <a href="/">Home</a>
          <a href="/classes">Classes</a>
          <a href="/about">About</a>
        </div>

        <span className="api-status">{apiStatus}</span>
      </nav>

      <main>
        <h1>Welcome to KalaConnect!</h1>
        <p>Connect, Explore and Celebrate Art and Culture.</p>
      </main>
    </div>
  )
}

export default App
