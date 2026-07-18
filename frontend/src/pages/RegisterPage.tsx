import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { AuthPage } from '../components/AuthPage'

export function RegisterPage() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form)
      navigate('/dashboard', { replace: true })
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '注册失败')
    } finally {
      setLoading(false)
    }
  }

  const update = (key: keyof typeof form, value: string) => setForm((old) => ({ ...old, [key]: value }))

  return (
    <AuthPage
      title="创建账号"
      subtitle="三步开始管理你的仓储数据"
      error={error}
      loading={loading}
      onSubmit={submit}
      submitLabel="注册并登录"
      footer={<>已有账号？ <Link to="/login">返回登录</Link></>}
    >
      <label>用户名<input value={form.username} onChange={(e) => update('username', e.target.value)} minLength={3} required autoFocus /></label>
      <label>邮箱<input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} required /></label>
      <label>密码<input type="password" value={form.password} onChange={(e) => update('password', e.target.value)} minLength={8} required /></label>
    </AuthPage>
  )
}

