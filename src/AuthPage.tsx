import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, Compass, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { loginLocalAccount, registerLocalAccount } from './lib/localStore'

type AuthMode = 'login' | 'signup'

export default function AuthPage({ initialError = '' }: { initialError?: string }) {
  const navigate = useNavigate()
  const [mode, setMode] = useState<AuthMode>('login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState(initialError)
  const [emailErrorMessage, setEmailErrorMessage] = useState('')

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode)
    setErrorMessage('')
    setEmailErrorMessage('')
    setPassword('')
    setPasswordVisible(false)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMessage('')
    setEmailErrorMessage('')

    setIsSubmitting(true)
    try {
      if (mode === 'login') {
        await loginLocalAccount(email, password)
      } else {
        await registerLocalAccount(fullName, email, password)
      }
      setPassword('')
      setPasswordVisible(false)
      navigate('/', { replace: true })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The local account action could not be completed.'
      if (message === 'Email address must end with @gmail.com.') {
        setEmailErrorMessage(message)
      } else {
        setErrorMessage(message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-background-shape auth-background-one" />
      <div className="auth-background-shape auth-background-two" />
      <div className="auth-shell">
        <div className="auth-intro">
          <div className="auth-brand"><span><Compass size={23} /></span> Pathwise</div>
          <span className="auth-eyebrow"><ShieldCheck size={15} /> On-device career planning</span>
          <h1>{mode === 'login' ? 'Your next step starts here.' : 'Make space for what’s next.'}</h1>
          <p>Sign in to keep your education details, resume, and career suggestions together in a profile saved in this browser.</p>
          <div className="auth-trust-note"><ShieldCheck size={18} /><span>Your profile stays in this browser and is not synced to a server.</span></div>
        </div>

        <section className="auth-card" aria-labelledby="auth-heading">
          <div className="auth-card-heading">
            <span className="section-kicker">Pathwise account</span>
            <h2 id="auth-heading">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
            <p>{mode === 'login' ? 'Log in to continue to your career plan.' : 'Sign up to save your profile and resume.'}</p>
          </div>
          <div className="auth-mode-tabs" role="group" aria-label="Choose account action">
            <button type="button" className={mode === 'login' ? 'active' : ''} aria-pressed={mode === 'login'} onClick={() => changeMode('login')}>Log in</button>
            <button type="button" className={mode === 'signup' ? 'active' : ''} aria-pressed={mode === 'signup'} onClick={() => changeMode('signup')}>Sign up</button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {mode === 'signup' && (
              <label className="auth-field">
                Full name
                <input
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  required
                />
              </label>
            )}
            <div className="auth-field">
              <label htmlFor="auth-email">Email address</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                aria-describedby="auth-email-help"
                aria-invalid={Boolean(emailErrorMessage)}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  setEmailErrorMessage('')
                }}
                required
              />
              <small id="auth-email-help">Use an email address ending in @gmail.com.</small>
              {emailErrorMessage && <p className="auth-message auth-error" role="alert">{emailErrorMessage}</p>}
            </div>
            <div className="auth-field">
              <label htmlFor="auth-password">Password</label>
              <span className="auth-password-control">
                <input
                  id="auth-password"
                  type={passwordVisible ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  minLength={8}
                  aria-describedby={mode === 'signup' ? 'auth-password-help' : undefined}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <button
                  className="auth-password-toggle"
                  type="button"
                  aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                  aria-pressed={passwordVisible}
                  onClick={() => setPasswordVisible((visible) => !visible)}
                >
                  {passwordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
              {mode === 'signup' && (
                <small id="auth-password-help">
                  Use at least 8 characters, including an uppercase letter, a number, and a symbol.
                </small>
              )}
            </div>
            {errorMessage && <p className="auth-message auth-error" role="alert">{errorMessage}</p>}
            <button className="primary-button auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Create account'}
              {!isSubmitting && <ArrowRight size={18} />}
            </button>
          </form>
          <p className="auth-privacy-note">This local account is for this browser only. Browser data can be cleared or accessed by anyone using this device; this is not server-side authentication.</p>
        </section>
      </div>
    </main>
  )
}
