const cards = [
  { label: '今日入库', value: '0', note: '等待接入入库单模块' },
  { label: '今日出库', value: '0', note: '等待接入出库单模块' },
  { label: '库存预警', value: '0', note: '阈值规则可在此扩展' },
]

export function DashboardPage() {
  return (
    <section>
      <div className="section-heading"><div><span className="eyebrow">Dashboard</span><h1>工作台</h1></div><span className="status-dot">系统运行正常</span></div>
      <div className="stat-grid">
        {cards.map((card) => <article className="stat-card" key={card.label}><span>{card.label}</span><strong>{card.value}</strong><small>{card.note}</small></article>)}
      </div>
      <article className="panel">
        <h2>建议的下一步</h2>
        <p>为领域对象新增 SQLAlchemy 模型和 Alembic 迁移，然后在 <code>/api/v1</code> 下挂载对应路由。前端页面可以沿用现有受保护路由布局。</p>
      </article>
    </section>
  )
}

