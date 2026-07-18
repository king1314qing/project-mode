import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to="/" className="brand">仓储台</NavLink>
        <nav>
          <NavLink to="/dashboard">工作台</NavLink>
          <NavLink to="/profile">个人资料</NavLink>
          <span className="welcome">你好，{user?.username}</span>
          <button className="button ghost" onClick={handleLogout}>退出登录</button>
        </nav>
      </header>
      <main className="page"><Outlet /></main>
    </div>
  )
}

