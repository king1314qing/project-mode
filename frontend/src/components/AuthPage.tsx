import type { FormEvent } from 'react'

interface AuthPageProps {
  title: string
  subtitle: string
  error: string
  loading: boolean
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  children: React.ReactNode
  footer: React.ReactNode
  submitLabel: string
}

export function AuthPage(props: AuthPageProps) {
  return (
    <main className="auth-shell">
      <section className="auth-intro">
        <span className="eyebrow">Inventory Studio</span>
        <h1>让每一次入库与出库，都清晰可追踪。</h1>
        <p>一个轻量、可靠、可继续扩展的仓储管理起点。</p>
      </section>
      <section className="auth-card">
        <div>
          <h2>{props.title}</h2>
          <p className="muted">{props.subtitle}</p>
        </div>
        <form onSubmit={props.onSubmit}>
          {props.children}
          {props.error && <div className="error" role="alert">{props.error}</div>}
          <button className="button primary full" disabled={props.loading}>
            {props.loading ? '请稍候…' : props.submitLabel}
          </button>
        </form>
        <div className="auth-footer">{props.footer}</div>
      </section>
    </main>
  )
}

