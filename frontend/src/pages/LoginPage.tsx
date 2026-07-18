import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { AuthPage } from '../components/AuthPage'

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [identity, setIdentity] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(identity, password)
      const destination = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname
      navigate(destination || '/dashboard', { replace: true })
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '登录失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthPage
      title="欢迎回来"
      subtitle="使用用户名或邮箱登录"
      error={error}
      loading={loading}
      onSubmit={submit}
      submitLabel="登录"
      footer={<>还没有账号？ <Link to="/register">立即注册</Link></>}
    >
      <label>用户名或邮箱<input value={identity} onChange={(e) => setIdentity(e.target.value)} required autoFocus /></label>
      <label>密码<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
    </AuthPage>
  )
}

