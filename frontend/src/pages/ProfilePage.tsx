import { useState, type FormEvent } from 'react'
import { useAuth } from '../auth/AuthContext'
import { apiRequest } from '../api/client'
import type { User } from '../types'

export function ProfilePage() {
  const { user, token, refreshUser } = useAuth()
  const [username, setUsername] = useState(user?.username ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!user) return
    setMessage('')
    setError('')
    try {
      await apiRequest<User>(`/users/${user.id}`, {
        method: 'PATCH', token, body: JSON.stringify({ username, email }),
      })
      await refreshUser()
      setMessage('资料已更新')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '更新失败')
    }
  }

  return (
    <section className="profile-wrap">
      <div className="section-heading"><div><span className="eyebrow">Account</span><h1>个人资料</h1></div></div>
      <form className="panel profile-form" onSubmit={submit}>
        <label>用户名<input value={username} onChange={(e) => setUsername(e.target.value)} minLength={3} required /></label>
        <label>邮箱<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <p className="muted">注册时间：{user && new Date(user.created_at).toLocaleString('zh-CN')}</p>
        {message && <div className="success">{message}</div>}
        {error && <div className="error">{error}</div>}
        <button className="button primary">保存更改</button>
      </form>
    </section>
  )
}

