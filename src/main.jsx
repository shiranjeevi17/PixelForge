import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import Login from './components/Login'
import './styles.css'

function Root() {
  const [user, setUser] = useState(() => sessionStorage.getItem('pf-session'))
  const login = ({ name }) => { sessionStorage.setItem('pf-session', name); setUser(name) }
  const logout = () => { sessionStorage.removeItem('pf-session'); setUser(null) }
  return user ? <App user={user} onLogout={logout} /> : <Login onLogin={login} />
}

createRoot(document.getElementById('root')).render(<Root />)
