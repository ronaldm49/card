function today() { return new Date().toISOString().slice(0, 10) }
function parseDate(d) { return new Date(d + 'T00:00:00') }
function daysBetween(a, b) { return Math.round((parseDate(b) - parseDate(a)) / 86400000) }
function daysUntil(d) { return daysBetween(today(), d) }
function addDays(dateStr, n) {
  const d = parseDate(dateStr)
  d.setDate(d.getDate() + parseInt(n))
  return d.toISOString().slice(0, 10)
}
function formatDate(d) {
  return parseDate(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
function fmtMoney(n) {
  return '£' + parseFloat(n || 0).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function CardItem({ card, onEdit, onDelete }) {
  const dLeft = daysUntil(card.promo_end)
  const level = dLeft < 0 ? 'expired' : dLeft <= 30 ? 'urgent' : dLeft <= 90 ? 'warn' : 'good'

  const totalDays = daysBetween(card.promo_start, card.promo_end)
  const elapsed = daysBetween(card.promo_start, today())
  const prog = Math.min(100, Math.max(0, Math.round((elapsed / totalDays) * 100)))

  const progColor = level === 'good' ? 'var(--good)' : level === 'warn' ? 'var(--warn)' : 'var(--danger)'
  const borderColor = level === 'urgent' || level === 'expired' ? 'rgba(255,107,107,0.35)'
    : level === 'warn' ? 'rgba(245,166,35,0.35)' : 'var(--border)'

  let statusBadge
  if (dLeft < 0) statusBadge = <Badge color="danger">Expired {Math.abs(dLeft)}d ago</Badge>
  else if (dLeft <= 30) statusBadge = <Badge color="danger">{dLeft}d left</Badge>
  else if (dLeft <= 90) statusBadge = <Badge color="warn">{dLeft}d left</Badge>
  else statusBadge = <Badge color="good">{dLeft}d left</Badge>

  let purchaseBadge = null
  if (card.open_date && card.purchase_days) {
    const cutoff = addDays(card.open_date, card.purchase_days)
    const pwLeft = daysUntil(cutoff)
    if (pwLeft < 0) purchaseBadge = <Badge color="neutral">Buy window closed</Badge>
    else if (pwLeft <= 14) purchaseBadge = <Badge color="warn">Buy window: {pwLeft}d</Badge>
    else purchaseBadge = <Badge color="info">Buy window: {pwLeft}d</Badge>
  }

  return (
    <div style={{ ...s.card, borderColor }}>
      <div style={s.cardHeader}>
        <div>
          <div style={s.cardName}>{card.name}</div>
          <div style={s.cardBank}>
            {card.bank || ''}{card.last4 ? ` ···· ${card.last4}` : ''}
          </div>
        </div>
        <div style={s.badges}>{statusBadge}{purchaseBadge}</div>
      </div>

      <div style={s.grid}>
        <DataField label="Balance" value={fmtMoney(card.balance)} />
        <DataField label="Promo start" value={formatDate(card.promo_start)} />
        <DataField label="Promo end" value={formatDate(card.promo_end)} />
        {card.post_promo_apr && <DataField label="Post-promo APR" value={`${card.post_promo_apr}%`} />}
        {card.open_date && card.purchase_days && (
          <DataField label="Purchase cutoff" value={formatDate(addDays(card.open_date, card.purchase_days))} />
        )}
      </div>

      <div style={s.progressBar}>
        <div style={{ ...s.progressFill, width: `${prog}%`, background: progColor }} />
      </div>
      <div style={s.progLabel}>{prog}% of promo period elapsed</div>

      {card.repay_account && (
        <div style={s.repayRow}>
          <div>
            <div style={s.repayLabel}>Monthly repayment from</div>
            <div style={s.repayAccount}>{card.repay_account}</div>
          </div>
          {card.repay_amount && (
            <div style={{ textAlign: 'right' }}>
              <div style={s.repayLabel}>Amount</div>
              <div style={{ fontWeight: 500, fontSize: '14px' }}>{fmtMoney(card.repay_amount)}</div>
            </div>
          )}
        </div>
      )}

      <div style={s.actions}>
        <button className="btn-sm" onClick={() => onEdit(card)}>Edit</button>
        <button className="btn-sm btn-danger" onClick={() => onDelete(card)}>Delete</button>
      </div>
    </div>
  )
}

function Badge({ color, children }) {
  const colors = {
    danger: { bg: 'var(--danger-bg)', color: 'var(--danger)', border: 'rgba(255,107,107,0.25)' },
    warn: { bg: 'var(--warn-bg)', color: 'var(--warn)', border: 'rgba(245,166,35,0.25)' },
    good: { bg: 'var(--good-bg)', color: 'var(--good)', border: 'rgba(92,217,138,0.25)' },
    info: { bg: 'var(--info-bg)', color: 'var(--info)', border: 'rgba(96,170,255,0.25)' },
    neutral: { bg: 'var(--surface2)', color: 'var(--text-muted)', border: 'var(--border)' },
  }
  const c = colors[color] || colors.neutral
  return (
    <span style={{
      fontSize: '11px', padding: '3px 8px', borderRadius: '6px', fontWeight: 500,
      background: c.bg, color: c.color, border: `1px solid ${c.border}`,
    }}>{children}</span>
  )
}

function DataField({ label, value }) {
  return (
    <div style={{ fontSize: '13px' }}>
      <div style={{ color: 'var(--text-muted)', fontSize: '11px', marginBottom: '2px' }}>{label}</div>
      <div style={{ fontWeight: 500 }}>{value}</div>
    </div>
  )
}

const s = {
  card: {
    background: 'var(--surface)', border: '1px solid', borderRadius: '14px',
    padding: '16px 20px',
  },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px', gap: '8px' },
  cardName: { fontSize: '15px', fontWeight: 600 },
  cardBank: { fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' },
  badges: { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' },
  grid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
    gap: '10px', marginBottom: '12px',
  },
  progressBar: { height: '4px', background: 'var(--surface2)', borderRadius: '2px', marginBottom: '4px' },
  progressFill: { height: '100%', borderRadius: '2px', transition: 'width 0.3s' },
  progLabel: { fontSize: '11px', color: 'var(--text-faint)', marginBottom: '12px' },
  repayRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    background: 'var(--surface2)', borderRadius: '8px', padding: '10px 12px', marginBottom: '12px',
  },
  repayLabel: { fontSize: '11px', color: 'var(--text-muted)', marginBottom: '2px' },
  repayAccount: { fontSize: '14px', fontWeight: 500 },
  actions: { display: 'flex', gap: '6px' },
}
