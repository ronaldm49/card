import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function AuthPage() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(error.message)
    } else {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) setError(error.message)
      else setMessage('Check your email for a confirmation link.')
    }
    setLoading(false)
  }

  async function handleGoogle() {
    setLoading(true)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin }
    })
    if (error) { setError(error.message); setLoading(false) }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>◈</div>
        <h1 style={styles.title}>Card Tracker</h1>
        <p style={styles.sub}>Track your 0% promotions &amp; repayments</p>

        <div style={styles.tabs}>
          {['login', 'signup'].map(m => (
            <button key={m} onClick={() => { setMode(m); setError(''); setMessage('') }}
              style={{ ...styles.tab, ...(mode === m ? styles.tabActive : {}) }}>
              {m === 'login' ? 'Sign in' : 'Create account'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com" required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••" required minLength={6} />
          </div>

          {error && <div style={styles.error}>{error}</div>}
          {message && <div style={styles.success}>{message}</div>}

          <button type="submit" className="btn-primary" style={styles.submitBtn} disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div style={styles.divider}><span>or</span></div>

        <button onClick={handleGoogle} style={styles.googleBtn} disabled={loading}>
          <GoogleIcon />
          Continue with Google
        </button>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" style={{ flexShrink: 0 }}>
      <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
      <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z"/>
      <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"/>
      <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/>
    </svg>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    background: 'var(--bg)',
  },
  card: {
    width: '100%',
    maxWidth: '400px',
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '18px',
    padding: '40px 36px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  logo: { fontSize: '32px', marginBottom: '12px', color: 'var(--accent)' },
  title: { fontSize: '22px', fontWeight: '600', marginBottom: '6px' },
  sub: { fontSize: '13px', color: 'var(--text-muted)', marginBottom: '28px', textAlign: 'center' },
  tabs: {
    display: 'flex',
    gap: '4px',
    background: 'var(--surface2)',
    borderRadius: '10px',
    padding: '4px',
    marginBottom: '24px',
    width: '100%',
  },
  tab: {
    flex: 1,
    border: 'none',
    background: 'transparent',
    color: 'var(--text-muted)',
    padding: '7px',
    borderRadius: '7px',
    fontSize: '13px',
  },
  tabActive: {
    background: 'var(--surface)',
    color: 'var(--text)',
    border: '1px solid var(--border)',
  },
  form: { width: '100%', display: 'flex', flexDirection: 'column', gap: '14px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '12px', color: 'var(--text-muted)', fontWeight: '500' },
  error: {
    fontSize: '13px', color: 'var(--danger)',
    background: 'var(--danger-bg)', border: '1px solid rgba(255,107,107,0.2)',
    borderRadius: '8px', padding: '10px 12px',
  },
  success: {
    fontSize: '13px', color: 'var(--good)',
    background: 'var(--good-bg)', border: '1px solid rgba(92,217,138,0.2)',
    borderRadius: '8px', padding: '10px 12px',
  },
  submitBtn: {
    width: '100%', padding: '11px', fontSize: '14px',
    fontWeight: '600', marginTop: '4px',
  },
  divider: {
    width: '100%', textAlign: 'center', position: 'relative',
    margin: '20px 0', color: 'var(--text-faint)', fontSize: '12px',
  },
  googleBtn: {
    width: '100%', display: 'flex', alignItems: 'center',
    justifyContent: 'center', gap: '10px', padding: '11px',
    fontSize: '14px', fontWeight: '500',
  },
}
