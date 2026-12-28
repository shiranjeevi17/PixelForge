import { useState } from 'react'

// Demo login: details stay in this browser only
const hash = async text => {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('')
}

const read = () => { try { return JSON.parse(localStorage.getItem('pf-user')) } catch { return null } }

export default function Login({ onLogin }) {
  const [signup, setSignup] = useState(!read())
  const [error, setError] = useState('')

  const submit = async e => {
    e.preventDefault()
    const { name, email, password } = Object.fromEntries(new FormData(e.target))
    const passwordHash = await hash(password)
    if (signup) localStorage.setItem('pf-user', JSON.stringify({ name, email, passwordHash }))
    const user = read()
    if (user?.email !== email || user.passwordHash !== passwordHash) return setError('Wrong email or password.')
    onLogin({ name: user.name })
  }

  return (
    <form className="login" onSubmit={submit}>
      <h1>PixelForge</h1>
      <p className="muted">{signup ? 'Create your account' : 'Welcome back'}</p>
      {signup && <input name="name" placeholder="Name" aria-label="Name" required />}
      <input name="email" type="email" placeholder="Email" aria-label="Email" required />
      <input name="password" type="password" placeholder="Password" aria-label="Password" minLength={6} required />
      {error && <p role="alert">{error}</p>}
      <button>{signup ? 'Sign up' : 'Log in'}</button>
      <button type="button" className="link" onClick={() => { setSignup(!signup); setError('') }}>
        {signup ? 'I already have an account' : 'Create a new account'}
      </button>
    </form>
  )
}
