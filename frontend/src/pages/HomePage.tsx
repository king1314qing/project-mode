import { Link } from 'react-router-dom'

export function HomePage() {
  return (
    <section className="hero">
      <span className="eyebrow">全栈项目脚手架</span>
      <h1>从账号体系开始，搭建你的仓储业务。</h1>
      <p>React、FastAPI、SQLite 与 Alembic 已经就绪。下一步可以直接添加商品、仓库、入库单和出库单模块。</p>
      <div className="actions"><Link className="button primary" to="/dashboard">进入工作台</Link></div>
    </section>
  )
}

