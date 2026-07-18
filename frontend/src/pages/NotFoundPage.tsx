import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return <main className="centered"><div><h1>404</h1><p>这个页面不存在。</p><Link to="/">返回首页</Link></div></main>
}

