import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import CardItem from '../components/CardItem'
import CardModal from '../components/CardModal'

function today() { return new Date().toISOString().slice(0, 10) }
function daysUntil(d) {
  return Math.round((new Date(d + 'T00:00:00') - new Date(today() + 'T00:00:00')) / 86400000)
}
function fmtMoney(n) {
  return '£' + parseFloat(n || 0).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function DashboardPage({ session }) {
  const [cards, setCards] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCard, setEditingCard] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const fetchCards = useCallback(async () => {
    const { data, error } = await supabase
      .from('cards')
      .select('*')
      .order('promo_end', { ascending: true })
    if (!error) setCards(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { fetchCards() }, [fetchCards])

  async function handleSave(form) {
    const payload = {
      name: form.name,
      bank: form.bank || null,
      last4: form.last4 || null,
      balance: parseFloat(form.balance) || 0,
      promo_start: form.promo_start,
      promo_end: form.promo_end,
      post_promo_apr: parseFloat(form.post_promo_apr) || null,
      open_date: form.open_date || null,
      purchase_days: parseInt(form.purchase_days) || null,
      repay_account: form.repay_account || null,
      repay_amount: parseFloat(form.repay_amount) || null,
    }

    if (editingCard) {
      await supabase.from('cards').update(payload).eq('id', editingCard.id)
    } else {
      await supabase.from('cards').insert({ ...payload, user_id: session.user.id })
    }

    setModalOpen(false)
    setEditingCard(null)
    fetchCards()
  }

  async function handleDelete(card) {
    await supabase.from('cards').delete().eq('id', card.id)
    setDeleteConfirm(null)
    fetchCards()
  }

  function openAdd() { setEditingCard(null); setModalOpen(true) }
  function openEdit(card) { setEditingCard(card); setModalOpen(true) }
  function closeModal() { setModalOpen(false); setEditingCard(null) }

  const urgentCount = cards.filter(c => { const d = daysUntil(c.promo_end); return d >= 0 && d <= 30 }).length
  const expiredCount = cards.filter(c => daysUntil(c.promo_end) < 0).length
  const totalBalance = cards.reduce((s, c) => s + parseFloat(c.balance || 0), 0)

  return (
    <div style={s.page}>
      <div style={s.container}>
        {/* Header */}
        <div style={s.header}>
          <div>
            <h1 style={s.title}>◈ Card Tracker</h1>
            <div style={s.userEmail}>{session.user.email}</div>
          </div>
          <div style={s.headerRight}>
            <button style={s.signOutBtn} onClick={() => supabase.auth.signOut()}>Sign out</button>
            <button className="btn-primary" onClick={openAdd}>+ Add card</button>
          </div>
        </div>

        {/* Summary metrics */}
        {cards.length > 0 && (
          <div style={s.metrics}>
            <Metric label="Total cards" value={cards.length} />
            <Metric label="Total balance" value={fmtMoney(totalBalance)} />
            <Metric label="Expiring ≤30d" value={urgentCount} color={urgentCount > 0 ? 'var(--danger)' : undefined} />
            <Metric label="Expired promos" value={expiredCount} color={expiredCount > 0 ? 'var(--warn)' : undefined} />
          </div>
        )}

        {/* Cards list */}
        {loading ? (
          <div style={s.empty}>Loading your cards…</div>
        ) : cards.length === 0 ? (
          <div style={s.emptyState}>
            <div style={s.emptyIcon}>◈</div>
            <div style={s.emptyTitle}>No cards yet</div>
            <div style={s.emptySub}>Add your first card to start tracking 0% promotions.</div>
            <button className="btn-primary" onClick={openAdd} style={{ marginTop: '16px' }}>+ Add card</button>
          </div>
        ) : (
          <div style={s.cardsList}>
            {cards.map(card => (
              <CardItem
                key={card.id}
                card={card}
                onEdit={openEdit}
                onDelete={c => setDeleteConfirm(c)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit modal */}
      {modalOpen && (
        <CardModal
          card={editingCard}
          onSave={handleSave}
          onClose={closeModal}
        />
      )}

      {/* Delete confirmation */}
      {deleteConfirm && (
        <div style={s.overlay} onClick={() => setDeleteConfirm(null)}>
          <div style={s.confirmModal} onClick={e => e.stopPropagation()}>
            <div style={s.confirmTitle}>Delete card?</div>
            <div style={s.confirmBody}>
              Are you sure you want to delete <strong>{deleteConfirm.name}</strong>? This cannot be undone.
            </div>
            <div style={s.confirmActions}>
              <button onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn-danger" onClick={() => handleDelete(deleteConfirm)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Metric({ label, value, color }) {
  return (
    <div style={s.metric}>
      <div style={s.metricLabel}>{label}</div>
      <div style={{ ...s.metricValue, ...(color ? { color } : {}) }}>{value}</div>
    </div>
  )
}

const s = {
  page: { minHeight: '100vh', background: 'var(--bg)', padding: '24px 16px' },
  container: { maxWidth: '720px', margin: '0 auto' },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    marginBottom: '24px', gap: '12px', flexWrap: 'wrap',
  },
  title: { fontSize: '22px', fontWeight: '600', color: 'var(--accent)' },
  userEmail: { fontSize: '12px', color: 'var(--text-faint)', marginTop: '3px' },
  headerRight: { display: 'flex', gap: '8px', alignItems: 'center' },
  signOutBtn: { fontSize: '13px', color: 'var(--text-muted)' },
  metrics: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
    gap: '10px', marginBottom: '24px',
  },
  metric: {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: '10px', padding: '12px 14px',
  },
  metricLabel: { fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' },
  metricValue: { fontSize: '20px', fontWeight: 600 },
  cardsList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  empty: { textAlign: 'center', color: 'var(--text-muted)', padding: '40px' },
  emptyState: {
    textAlign: 'center', padding: '60px 20px',
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: '14px',
  },
  emptyIcon: { fontSize: '32px', color: 'var(--accent)', marginBottom: '12px' },
  emptyTitle: { fontSize: '17px', fontWeight: 600, marginBottom: '6px' },
  emptySub: { fontSize: '14px', color: 'var(--text-muted)' },
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '16px',
  },
  confirmModal: {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: '14px', padding: '24px', maxWidth: '360px', width: '100%',
  },
  confirmTitle: { fontSize: '17px', fontWeight: 600, marginBottom: '10px' },
  confirmBody: { fontSize: '14px', color: 'var(--text-muted)', marginBottom: '20px', lineHeight: 1.6 },
  confirmActions: { display: 'flex', justifyContent: 'flex-end', gap: '8px' },
}
