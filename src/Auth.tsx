import EPSSelector from './EPSSelector'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Icon, type IconName } from './Icon'
import './auth-interactions.css'
import amaraSymbol from './assets/amara-symbol.png'
import amaraWordmark from './assets/amara-wordmark.png'

export type User = { name: string; email: string; phone: string; eps: string; pin: string }
type Account = User & { password: string }
type View = 'login' | 'register' | 'forgot'

const EPS_OPTIONS = ['Sura EPS', 'Sanitas', 'Nueva EPS', 'Salud Total', 'Coosalud', 'Famisanar', 'Savia Salud', 'Otra EPS', 'No estoy afiliada']

/* ---------- "Backend" simulado ----------
   Vive en memoria: se reinicia al recargar la página. Cuando exista la API real,
   solo hay que reemplazar loginRequest y registerRequest por llamadas fetch. */
const accounts: Account[] = [
  { name: 'Angie Ramírez', email: 'angie@example.com', phone: '300 123 4567', eps: 'Sura EPS', pin: '1234', password: 'Demo1234' },
]
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const publicUser = ({ password: _password, ...user }: Account): User => user

async function loginRequest(email: string, password: string): Promise<User> {
  await wait(700)
  const account = accounts.find((item) => item.email === email.trim().toLowerCase())
  if (!account || account.password !== password) throw new Error('El correo o la contraseña no coinciden.')
  return publicUser(account)
}

async function registerRequest(account: Account): Promise<User> {
  await wait(900)
  if (accounts.some((item) => item.email === account.email)) throw new Error('EMAIL_TAKEN')
  accounts.push(account)
  return publicUser(account)
}

/* ---------- Validaciones ---------- */
const emailOk = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
const onlyDigits = (value: string) => value.replace(/\D/g, '')
const formatPhone = (value: string) => {
  const d = onlyDigits(value).slice(0, 10)
  return [d.slice(0, 3), d.slice(3, 6), d.slice(6)].filter(Boolean).join(' ')
}
const passwordScore = (value: string) => {
  let score = 0
  if (value.length >= 8) score++
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++
  if ((/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) || value.length >= 12) score++
  return score
}
const strengthLabel = ['Muy débil', 'Débil', 'Aceptable', 'Segura']

/* ---------- Piezas compartidas ---------- */
function Field({ id, label, icon, error, hint, children }: { id: string; label: string; icon: IconName; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className={`auth-field ${error ? 'has-error' : ''}`}>
      <label className="auth-label" htmlFor={id}>{label}</label>
      <div className="auth-control"><Icon name={icon} size={18} />{children}</div>
      {error ? <small className="auth-error" role="alert">{error}</small> : hint ? <small className="auth-hint">{hint}</small> : null}
    </div>
  )
}

function PasswordToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button type="button" className="auth-toggle" onClick={onToggle} aria-label={shown ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
      <Icon name={shown ? 'eyeOff' : 'eye'} size={18} />
    </button>
  )
}

function SubmitLabel({ busy, children }: { busy: boolean; children: ReactNode }) {
  return busy ? <><i className="btn-spinner" /> Un momento…</> : <>{children}</>
}

/* ---------- Iniciar sesión ---------- */
function LoginForm({ goTo, onDone }: { goTo: (view: View) => void; onDone: (user: User) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const next: typeof errors = {}
    if (!emailOk(email)) next.email = 'Escribe un correo válido.'
    if (!password) next.password = 'Ingresa tu contraseña.'
    setErrors(next)
    setFormError('')
    if (Object.keys(next).length) return
    setBusy(true)
    try {
      onDone(await loginRequest(email, password))
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'No pudimos iniciar sesión. Inténtalo de nuevo.')
      setBusy(false)
    }
  }

  return (
    <form className="auth-card" onSubmit={submit} noValidate>
      <span className="eyebrow">BIENVENIDA</span>
      <h1 className="login-title">Nos alegra acompañarte</h1>
      <div className="auth-form">
        {formError && <p className="auth-alert" role="alert"><Icon name="alert" size={17} />{formError}</p>}
        <Field id="login-email" label="Correo electrónico" icon="mail" error={errors.email}>
          <input id="login-email" type="email" autoComplete="email" inputMode="email" placeholder="tucorreo@ejemplo.com" value={email} onChange={(e) => { setEmail(e.target.value); setErrors({ ...errors, email: undefined }) }} />
        </Field>
        <Field id="login-password" label="Contraseña" icon="lock" error={errors.password}>
          <input id="login-password" type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Tu contraseña" value={password} onChange={(e) => { setPassword(e.target.value); setErrors({ ...errors, password: undefined }) }} />
          <PasswordToggle shown={show} onToggle={() => setShow(!show)} />
        </Field>
        <div className="auth-row"><button type="button" className="auth-link" onClick={() => goTo('forgot')}>¿Olvidaste tu contraseña?</button></div>
        <button className="primary-button wide" type="submit" disabled={busy}><SubmitLabel busy={busy}>Ingresar <Icon name="arrow" size={18} /></SubmitLabel></button>
      </div>
      <p className="auth-switch">¿Todavía no tienes cuenta? <button type="button" className="auth-link" onClick={() => goTo('register')}>Crear cuenta</button></p>
    </form>
  )
}

/* ---------- Registro (3 pasos) ---------- */
type RegisterForm = { name: string; email: string; phone: string; password: string; confirm: string; eps: string; pin: string; pinConfirm: string; consent: boolean }
const emptyForm: RegisterForm = { name: '', email: '', phone: '', password: '', confirm: '',  eps: '', pin: '', pinConfirm: '', consent: false }
const stepInfo = [
  { eyebrow: 'PASO 1 · TU CUENTA', title: 'Crea tu cuenta', lead: 'Completa tus datos básicos para crear tu cuenta.' },
  { eyebrow: 'PASO 2 · TU EPS', title: 'Cobertura en salud', lead: 'Selecciona tu EPS para personalizar la información y los servicios de apoyo.' },
  { eyebrow: 'PASO 3 · TU PIN', title: 'Crea tu PIN de seguridad', lead: 'Lo usarás para cancelar una alerta SOS o confirmar que estás a salvo.' },
]

function RegisterFlow({ goTo, onDone }: { goTo: (view: View) => void; onDone: (user: User) => void }) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<RegisterForm>(emptyForm)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [showPassword, setShowPassword] = useState(false)
  const [showPin, setShowPin] = useState(false)
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = <K extends keyof RegisterForm>(key: K, value: RegisterForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: '' }))
  }

  const validate = (target: number) => {
    const next: Record<string, string> = {}
    if (target === 1) {
      if (form.name.trim().length < 2) next.name = 'Escribe tu nombre.'
      if (!emailOk(form.email)) next.email = 'Escribe un correo válido.'
      if (!/^3\d{9}$/.test(onlyDigits(form.phone))) next.phone = 'Ingresa un celular colombiano de 10 dígitos.'
      if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) next.password = 'Mínimo 8 caracteres, con letras y números.'
      if (form.confirm !== form.password) next.confirm = 'Las contraseñas no coinciden.'
    }
    if (target === 2) {
      if (!form.eps) next.eps = 'Selecciona tu EPS.'
    }
    if (target === 3) {
      if (!/^\d{4}$/.test(form.pin)) next.pin = 'El PIN debe tener 4 dígitos.'
      if (form.pinConfirm !== form.pin) next.pinConfirm = 'Los PIN no coinciden.'
      if (!form.consent) next.consent = 'Necesitamos tu autorización para continuar.'
    }
    return next
  }

  const submit = async () => {
    setBusy(true)
    setFormError('')
    try {
      const user = await registerRequest({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: formatPhone(form.phone),
        eps: form.eps,
        pin: form.pin,
        password: form.password,
      })
      onDone(user)
    } catch (error) {
      setBusy(false)
      if (error instanceof Error && error.message === 'EMAIL_TAKEN') {
        setStep(1)
        setErrors({ email: 'Ya existe una cuenta con este correo.' })
      } else setFormError('No pudimos crear tu cuenta. Inténtalo de nuevo.')
    }
  }

  const next = (event: FormEvent) => {
    event.preventDefault()
    const found = validate(step)
    setErrors(found)
    if (Object.keys(found).length) return
    if (step < 3) setStep(step + 1)
    else void submit()
  }

  const info = stepInfo[step - 1]
  const score = passwordScore(form.password)

  return (
    <form className="auth-card" onSubmit={next} noValidate>
      <div className="progress-head"><span>Paso {step} de 3</span><b>{Math.round((step / 3) * 100)}%</b></div>
      <div className="progress-bar"><i style={{ width: `${(step / 3) * 100}%` }} /></div>
      <span className="eyebrow">{info.eyebrow}</span>
      <h1>{info.title}</h1>
      <p className="auth-lead">{info.lead}</p>
      <div className="auth-form hr-step-transition" key={step}>
        {formError && <p className="auth-alert" role="alert"><Icon name="alert" size={17} />{formError}</p>}

        {step === 1 && (
          <>
            <Field id="reg-name" label="Nombre" icon="user" error={errors.name}>
              <input id="reg-name" autoComplete="nickname" maxLength={40} placeholder="¿Cuál es tu nombre?" value={form.name} onChange={(e) => set('name', e.target.value)} />
            </Field>
            <Field id="reg-email" label="Correo electrónico" icon="mail" error={errors.email}>
              <input id="reg-email" type="email" autoComplete="email" inputMode="email" placeholder="tucorreo@ejemplo.com" value={form.email} onChange={(e) => set('email', e.target.value)} />
            </Field>
            <Field id="reg-phone" label="Celular" icon="phone" error={errors.phone}>
              <span className="auth-prefix">+57</span>
              <input id="reg-phone" type="tel" autoComplete="tel-national" inputMode="numeric" placeholder="300 000 0000" value={form.phone} onChange={(e) => set('phone', formatPhone(e.target.value))} />
            </Field>
            <Field id="reg-password" label="Contraseña" icon="lock" error={errors.password}>
              <input id="reg-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Mínimo 8 caracteres" value={form.password} onChange={(e) => set('password', e.target.value)} />
              <PasswordToggle shown={showPassword} onToggle={() => setShowPassword(!showPassword)} />
            </Field>
            {form.password && (
              <div className={`strength lvl-${score}`} aria-live="polite">
                <span><i /><i /><i /></span><small>{strengthLabel[score]}</small>
              </div>
            )}
            <Field id="reg-confirm" label="Confirma tu contraseña" icon="lock" error={errors.confirm}>
              <input id="reg-confirm" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Repite tu contraseña" value={form.confirm} onChange={(e) => set('confirm', e.target.value)} />
            </Field>
          </>
        )}

        {step === 2 && (
          <>
            <EPSSelector id="reg-eps" value={form.eps} onChange={(value) => set('eps', value)} error={errors.eps} />
            <p className="soft-panel auth-note"><Icon name="lock" size={18} /><span><strong>Tus datos están en buenas manos</strong><small>Solo se usan dentro de la aplicación y puedes consultarlos desde tu perfil.</small></span></p>
          </>
        )}

        {step === 3 && (
          <>
            <Field id="reg-pin" label="PIN de 4 dígitos" icon="lock" error={errors.pin}>
              <input id="reg-pin" className="pin-field" type={showPin ? 'text' : 'password'} inputMode="numeric" maxLength={4} autoComplete="off" placeholder="••••" value={form.pin} onChange={(e) => set('pin', onlyDigits(e.target.value))} />
              <PasswordToggle shown={showPin} onToggle={() => setShowPin(!showPin)} />
            </Field>
            <Field id="reg-pin2" label="Confirma tu PIN" icon="lock" error={errors.pinConfirm}>
              <input id="reg-pin2" className="pin-field" type={showPin ? 'text' : 'password'} inputMode="numeric" maxLength={4} autoComplete="off" placeholder="••••" value={form.pinConfirm} onChange={(e) => set('pinConfirm', onlyDigits(e.target.value))} />
            </Field>
            <div className={`auth-consent ${errors.consent ? 'has-error' : ''}`}>
              <label>
                <input type="checkbox" checked={form.consent} onChange={(e) => set('consent', e.target.checked)} />
                <span>Autorizo el tratamiento de mis datos personales conforme a la Ley 1581 de 2012 y acepto la política de privacidad.</span>
              </label>
              {errors.consent && <small className="auth-error" role="alert">{errors.consent}</small>}
            </div>
          </>
        )}

        <div className="auth-actions">
          {step > 1 && <button type="button" className="back-button" disabled={busy} onClick={() => setStep(step - 1)}>Atrás</button>}
          <button className="primary-button" type="submit" disabled={busy}><SubmitLabel busy={busy}>{step === 3 ? 'Crear cuenta' : 'Continuar'} <Icon name={step === 3 ? 'check' : 'arrow'} size={18} /></SubmitLabel></button>
        </div>
      </div>
      <p className="auth-switch">¿Ya tienes cuenta? <button type="button" className="auth-link" onClick={() => goTo('login')}>Iniciar sesión</button></p>
    </form>
  )
}

/* ---------- Recuperar contraseña ---------- */
function ForgotForm({ goTo }: { goTo: (view: View) => void }) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!emailOk(email)) { setError('Escribe un correo válido.'); return }
    setError('')
    setBusy(true)
    await wait(800)
    setBusy(false)
    setSent(true)
  }

  if (sent) {
    return (
      <section className="auth-card auth-sent">
        <span className="sent-icon"><Icon name="mail" size={32} /></span>
        <h1>Revisa tu correo</h1>
        <p className="auth-lead">Si <b>{email.trim()}</b> está registrado, te enviaremos las instrucciones para crear una nueva contraseña.</p>
        <button className="primary-button wide" onClick={() => goTo('login')}>Volver a iniciar sesión</button>
      </section>
    )
  }

  return (
    <form className="auth-card" onSubmit={submit} noValidate>
      <span className="eyebrow">RECUPERAR ACCESO</span>
      <h1>¿Olvidaste tu contraseña?</h1>
      <p className="auth-lead">Escribe tu correo y te enviaremos un enlace para crear una nueva.</p>
      <div className="auth-form">
        <Field id="forgot-email" label="Correo electrónico" icon="mail" error={error}>
          <input id="forgot-email" type="email" autoComplete="email" inputMode="email" placeholder="tucorreo@ejemplo.com" value={email} onChange={(e) => { setEmail(e.target.value); setError('') }} />
        </Field>
        <button className="primary-button wide" type="submit" disabled={busy}><SubmitLabel busy={busy}>Enviar enlace <Icon name="arrow" size={18} /></SubmitLabel></button>
      </div>
      <p className="auth-switch"><button type="button" className="auth-link" onClick={() => goTo('login')}>← Volver a iniciar sesión</button></p>
    </form>
  )
}

/* Logo oficial de AMARA: se emplea el recurso aprobado, sin redibujarlo. */
function AmaraBrand({ splash = false }: { splash?: boolean }) {
  return (
    <div className={`amara-brand-lockup ${splash ? 'amara-brand-lockup-splash' : ''}`} aria-label="AMARA">
      <img className="amara-logo-symbol" src={amaraSymbol} alt="" draggable={false} />
      <img className="amara-logo-name" src={amaraWordmark} alt="AMARA" draggable={false} />
    </div>
  )
}

export default function AuthScreen({ onAuthenticated }: { onAuthenticated: (user: User, isNew: boolean) => void }) {
  const [view, setView] = useState<View>('login')
  const [phase, setPhase] = useState<'intro' | 'ready' | 'exiting'>('intro')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    timer.current = setTimeout(() => setPhase('ready'), reduced ? 0 : 1350)
    return () => { if (timer.current) clearTimeout(timer.current) }
  }, [])

  const completeAuth = (user: User, isNew: boolean) => {
    setPhase('exiting')
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => onAuthenticated(user, isNew), reduced ? 0 : 670)
  }

  return (
    <div className="auth-page amara-auth">
      <div className="auth-shell">
        <header className="auth-brand amara-auth-brand">
          <AmaraBrand />
        </header>
        <div key={view} className="amara-view-enter">
          {view === 'login' && <LoginForm goTo={setView} onDone={(user) => completeAuth(user, false)} />}
          {view === 'register' && <RegisterFlow goTo={setView} onDone={(user) => completeAuth(user, true)} />}
          {view === 'forgot' && <ForgotForm goTo={setView} />}
        </div>
        <p className="auth-legal"><Icon name="shield" size={14} /> AMARA brinda orientación informativa y apoyo. No sustituye los servicios de emergencia.</p>
      </div>
      {phase !== 'ready' && (
        <div className={`amara-splash ${phase === 'exiting' ? 'amara-splash-exit' : ''}`} aria-live="polite" aria-label={phase === 'intro' ? 'Abriendo AMARA' : 'Accediendo a AMARA'}>
          <div className="amara-splash-inner">
            <AmaraBrand splash />
            <p>{phase === 'intro' ? 'Tu espacio seguro comienza aquí.' : 'Tu espacio seguro está listo.'}</p>
          </div>
        </div>
      )}
    </div>
  )
}
