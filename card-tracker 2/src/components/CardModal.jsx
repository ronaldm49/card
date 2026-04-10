import { useState, useEffect } from 'react'

const EMPTY = {
  name: '', bank: '', last4: '', balance: '',
  promo_start: '', promo_end: '', post_promo_apr: '',
  open_date: '', purchase_days: '', repay_account: '', repay_amount: ''
}

export default function CardModal({ card, onSave, onClose }) {
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (card) setForm({ ...EMPTY, ...card })
    else setForm(EMPTY)
  }, [card])

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  async function handleSave() {
    if (!form.name || !form.promo_start || !form.promo_end) {
      setError('Card name, promo start and promo end are required.')
      return
    }
    setSaving(true)
    setError('')
    await onSave(form)
    setSaving(false)
  }

  return (
    <div style={s.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={s.modal}>
        <div style={s.header}>
          <h2 style={s.title}>{card ? 'Edit card' : 'Add new card'}</h2>
          <button onClick={onClose} style={s.closeBtn}>✕</button>
        </div>

        <div style={s.body}>
          <Row>
            <Field label="Card nickname *">
              <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Barclaycard 0%" />
            </Field>
            <Field label="Bank / issuer">
              <input value={form.bank} onChange={e => set('bank', e.target.value)} placeholder="e.g. Barclays" />
            </Field>
          </Row>
          <Row>
            <Field label="Last 4 digits">
              <input value={form.last4} onChange={e => set('last4', e.target.value)} maxLength={4} placeholder="1234" />
            </Field>
            <Field label="Current balance (£)">
              <input type="number" value={form.balance} onChange={e => set('balance', e.target.value)} placeholder="0.00" step="0.01" />
            </Field>
          </Row>
          <Row>
            <Field label="Promo start *">
              <input type="date" value={form.promo_start} onChange={e => set('promo_start', e.target.value)} />
            </Field>
            <Field label="Promo end *">
              <input type="date" value={form.promo_end} onChange={e => set('promo_end', e.target.value)} />
            </Field>
          </Row>
          <Row>
            <Field label="Post-promo APR (%)">
              <input type="number" value={form.post_promo_apr} onChange={e => set('post_promo_apr', e.target.value)} placeholder="e.g. 24.9" step="0.1" />
            </Field>
            <Field label="Card open date">
              <input type="date" value={form.open_date} onChange={e => set('open_date', e.target.value)} />
            </Field>
          </Row>
          <Field label="Purchase window (days from open date — leave blank if no restriction)">
            <input type="number" value={form.purchase_days} onChange={e => set('purchase_days', e.target.value)} placeholder="e.g. 60" />
          </Field>

          <div style={s.divider} />
          <div style={s.sectionLabel}>Monthly repayment</div>
          <Row>
            <Field label="Paying from account">
              <input value={form.repay_account} onChange={e => set('repay_account', e.target.value)} placeholder="e.g. Monzo current" />
            </Field>
            <Field label="Monthly amount (£)">
              <input type="number" value={form.repay_amount} onChange={e => set('repay_amount', e.target.value)} placeholder="0.00" step="0.01" />
            </Field>
          </Row>

          {error && <div style={s.error}>{error}</div>}
        </div>

        <div style={s.footer}>
          <button onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : card ? 'Save changes' : 'Add card'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Row({ children }) {
  return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>{children}</div>
}

function Field({ label, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginBottom: '12px' }}>
      <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '500' }}>{label}</label>
      {children}
    </div>
  )
}

const s = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 100, padding: '16px',
  },
  modal: {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: '16px', width: '100%', maxWidth: '520px',
    maxHeight: '90vh', display: 'flex', flexDirection: 'column',
  },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '20px 24px 16px', borderBottom: '1px solid var(--border)',
  },
  title: { fontSize: '17px', fontWeight: '600' },
  closeBtn: { border: 'none', background: 'none', color: 'var(--text-muted)', fontSize: '16px', padding: '4px 8px' },
  body: { padding: '20px 24px', overflowY: 'auto', flex: 1 },
  footer: {
    padding: '16px 24px', borderTop: '1px solid var(--border)',
    display: 'flex', justifyContent: 'flex-end', gap: '8px',
  },
  divider: { borderTop: '1px solid var(--border)', margin: '4px 0 16px' },
  sectionLabel: { fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '12px' },
  error: {
    fontSize: '13px', color: 'var(--danger)', background: 'var(--danger-bg)',
    border: '1px solid rgba(255,107,107,0.2)', borderRadius: '8px', padding: '10px 12px', marginTop: '4px',
  },
}
