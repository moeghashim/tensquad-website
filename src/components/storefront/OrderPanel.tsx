import { COPY, TIP_OPTIONS, formatPrice } from './data'
import { IconBag, IconCheckCircle, IconHeart, IconMinus, IconPlus, IconX } from './icons'
import type { OrderLineItem, StorefrontTheme, TipPercent } from './types'

interface OrderPanelProps {
  theme: StorefrontTheme
  items: OrderLineItem[]
  subtotal: number
  onIncrement: (configKey: string) => void
  onDecrement: (configKey: string) => void
  onRemove: (configKey: string) => void
  onCheckout: () => void
}

export function OrderPanel({
  theme,
  items,
  subtotal,
  onIncrement,
  onDecrement,
  onRemove,
  onCheckout,
}: OrderPanelProps) {
  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <aside className="sf-order-panel" aria-label={COPY.ui.orderTitle}>
      <div className="sf-order-head">
        <h2 className="sf-order-title">
          <IconBag size={15} style={{ color: 'var(--sf-accent)' }} />
          <span>{COPY.ui.orderTitle}</span>
        </h2>
        <span className="sf-mono" style={{ fontSize: 11.5, color: 'var(--sf-text-muted)' }}>
          {COPY.ui.itemsCount(totalCount)}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="sf-order-empty">{COPY.ui.emptyOrder}</div>
      ) : (
        <div className="sf-order-list">
          {items.map((item) => (
            <div key={item.configKey} className="sf-order-row">
              <img
                src={item.image}
                alt={item.title}
                className="sf-order-thumb sf-photo-blend"
                draggable={false}
              />
              <div className="sf-order-info">
                <div className="sf-order-name">{item.title}</div>
                {item.subtitle && <div className="sf-order-sub">{item.subtitle}</div>}
              </div>
              <div className="sf-order-right">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="sf-price sf-mono">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </span>
                  <button
                    type="button"
                    className="sf-step-btn"
                    aria-label={`${COPY.ui.removeItem}: ${item.title}`}
                    onClick={() => onRemove(item.configKey)}
                  >
                    <IconX size={12} />
                  </button>
                </div>
                <div className="sf-stepper">
                  <button
                    type="button"
                    className="sf-step-btn"
                    aria-label={`${COPY.ui.decreaseQty}: ${item.title}`}
                    onClick={() => onDecrement(item.configKey)}
                  >
                    <IconMinus size={11} />
                  </button>
                  <span className="sf-step-qty sf-mono">{item.quantity}</span>
                  <button
                    type="button"
                    className="sf-step-btn"
                    aria-label={`${COPY.ui.increaseQty}: ${item.title}`}
                    onClick={() => onIncrement(item.configKey)}
                  >
                    <IconPlus size={11} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="sf-totals">
        <div className="sf-total-row">
          <span>{COPY.ui.subtotal}</span>
          <span className="sf-mono">{formatPrice(subtotal)}</span>
        </div>
        <div className="sf-total-row sf-total-grand">
          <span>{COPY.ui.total}</span>
          <span className="sf-price sf-mono">{formatPrice(subtotal)}</span>
        </div>
      </div>

      <button
        type="button"
        className="sf-checkout-btn"
        disabled={items.length === 0}
        onClick={onCheckout}
      >
        <IconCheckCircle size={15} />
        <span>
          {theme === 'cafe' ? COPY.ui.continueToTip : COPY.ui.placeOrder}
          {items.length > 0 ? ` · ${formatPrice(subtotal)}` : ''}
        </span>
      </button>
    </aside>
  )
}

interface TipStageProps {
  subtotal: number
  onSelectTip: (pct: TipPercent) => void
  onBack: () => void
}

export function CafeTipStage({ subtotal, onSelectTip, onBack }: TipStageProps) {
  return (
    <section className="sf-stage-card" aria-label={COPY.ui.tipHeading} style={{ textAlign: 'center' }}>
      <div
        style={{
          width: 48,
          height: 48,
          marginInline: 'auto',
          marginBottom: 12,
          borderRadius: 999,
          background: 'rgba(232, 196, 122, 0.16)',
          color: 'var(--sf-accent-gold)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <IconHeart size={22} />
      </div>
      <h2 style={{ margin: 0, fontSize: 21, fontWeight: 700 }}>{COPY.ui.tipHeading}</h2>
      <p style={{ margin: '6px 0 0', fontSize: 12.5, color: 'var(--sf-text-secondary)' }}>
        {COPY.ui.tipSub}
      </p>

      <div className="sf-tip-grid">
        {TIP_OPTIONS.map((pct) => {
          const tipAmt = subtotal * (pct / 100)
          return (
            <button
              key={pct}
              type="button"
              className="sf-tip-btn"
              data-featured={pct === 15 ? 'true' : 'false'}
              onClick={() => onSelectTip(pct)}
            >
              <div style={{ fontSize: 17, fontWeight: 700 }}>
                {pct === 0 ? COPY.ui.noTip : `${pct}%`}
              </div>
              <div className="sf-mono" style={{ fontSize: 11.5, color: 'var(--sf-text-muted)', marginTop: 3 }}>
                {pct === 0 ? formatPrice(0) : `+${formatPrice(tipAmt)}`}
              </div>
            </button>
          )
        })}
      </div>

      <div style={{ fontSize: 12, color: 'var(--sf-text-muted)', marginBottom: 12 }}>
        {COPY.ui.subtotal}: <span className="sf-mono" style={{ color: 'var(--sf-text)' }}>{formatPrice(subtotal)}</span>
      </div>

      <button type="button" className="sf-secondary-btn" onClick={onBack}>
        {COPY.ui.backToOrder}
      </button>
    </section>
  )
}

interface ConfirmedStageProps {
  theme: StorefrontTheme
  orderNumber: number
  items: OrderLineItem[]
  subtotal: number
  tipPercent: TipPercent | null
  onReset: () => void
}

export function ConfirmedStage({
  theme,
  orderNumber,
  items,
  subtotal,
  tipPercent,
  onReset,
}: ConfirmedStageProps) {
  const tipAmt = theme === 'cafe' && tipPercent ? subtotal * (tipPercent / 100) : 0
  const grandTotal = subtotal + tipAmt

  return (
    <section className="sf-stage-card" aria-label={COPY.ui.orderConfirmed(orderNumber)}>
      <div className="sf-confirm-head">
        <div className="sf-confirm-icon">
          <IconCheckCircle size={22} />
        </div>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>
            {COPY.ui.orderConfirmed(orderNumber)}
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--sf-text-secondary)' }}>
            {COPY.themes[theme].confirmSub}
          </p>
        </div>
      </div>

      <div className="sf-order-list">
        {items.map((item) => (
          <div key={item.configKey} className="sf-order-row">
            <div className="sf-order-info">
              <div className="sf-order-name">
                {item.quantity}× {item.title}
              </div>
              {item.subtitle && <div className="sf-order-sub">{item.subtitle}</div>}
            </div>
            <span className="sf-mono" style={{ fontSize: 12.5, color: 'var(--sf-text-secondary)' }}>
              {formatPrice(item.unitPrice * item.quantity)}
            </span>
          </div>
        ))}
      </div>

      <div className="sf-totals" style={{ marginBlock: 14 }}>
        {theme === 'cafe' && (
          <>
            <div className="sf-total-row">
              <span>{COPY.ui.subtotal}</span>
              <span className="sf-mono">{formatPrice(subtotal)}</span>
            </div>
            <div className="sf-total-row" style={{ color: 'var(--sf-accent)' }}>
              <span>{COPY.ui.baristaTip(tipPercent ?? 0)}</span>
              <span className="sf-mono">{formatPrice(tipAmt)}</span>
            </div>
          </>
        )}
        <div className="sf-total-row sf-total-grand">
          <span>{COPY.ui.total}</span>
          <span className="sf-price sf-mono">{formatPrice(grandTotal)}</span>
        </div>
      </div>

      <button type="button" className="sf-checkout-btn" onClick={onReset}>
        {COPY.ui.startNewOrder}
      </button>
    </section>
  )
}
