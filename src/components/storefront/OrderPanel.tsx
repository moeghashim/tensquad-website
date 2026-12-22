import { LOCALE, type Locale } from '../../lib/locale'
import { TIP_OPTIONS, formatCount, formatPrice, getStorefrontCopy, orderTotals } from './data'
import { IconBag, IconCheckCircle, IconHeart, IconMinus, IconPlus, IconX } from './icons'
import type { OrderLineItem, StorefrontTheme, TipPercent } from './types'

interface OrderPanelProps {
  theme: StorefrontTheme
  items: OrderLineItem[]
  subtotal: number
  locale?: Locale
  onIncrement: (configKey: string) => void
  onDecrement: (configKey: string) => void
  onRemove: (configKey: string) => void
  onCheckout: () => void
}

export function OrderPanel({
  theme,
  items,
  subtotal,
  locale = LOCALE,
  onIncrement,
  onDecrement,
  onRemove,
  onCheckout,
}: OrderPanelProps) {
  const copy = getStorefrontCopy(locale)
  const { vat, total } = orderTotals(subtotal, locale)
  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <aside className="sf-order-panel" aria-label={copy.ui.orderTitle}>
      <div className="sf-order-head">
        <h2 className="sf-order-title">
          <IconBag size={15} style={{ color: 'var(--sf-accent)' }} />
          <span>{copy.ui.orderTitle}</span>
        </h2>
        <span className="sf-mono" style={{ fontSize: 11.5, color: 'var(--sf-text-muted)' }}>
          {copy.ui.itemsCount(totalCount)}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="sf-order-empty">{copy.ui.emptyOrder}</div>
      ) : (
        <div className="sf-order-list">
          {items.map((item) => (
            <div key={item.configKey} className="sf-order-row">
              <img src={item.image} alt={item.title} className="sf-order-thumb sf-photo-blend" draggable={false} />
              <div className="sf-order-info">
                <div className="sf-order-name">{item.title}</div>
                {item.subtitle && <div className="sf-order-sub">{item.subtitle}</div>}
              </div>
              <div className="sf-order-right">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="sf-price sf-mono">{formatPrice(item.unitPrice * item.quantity, locale)}</span>
                  <button
                    type="button"
                    className="sf-step-btn"
                    aria-label={`${copy.ui.removeItem}: ${item.title}`}
                    onClick={() => onRemove(item.configKey)}
                  >
                    <IconX size={12} />
                  </button>
                </div>
                <div className="sf-stepper">
                  <button
                    type="button"
                    className="sf-step-btn"
                    aria-label={`${copy.ui.decreaseQty}: ${item.title}`}
                    onClick={() => onDecrement(item.configKey)}
                  >
                    <IconMinus size={11} />
                  </button>
                  <span className="sf-step-qty sf-mono">{formatCount(item.quantity, locale)}</span>
                  <button
                    type="button"
                    className="sf-step-btn"
                    aria-label={`${copy.ui.increaseQty}: ${item.title}`}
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
          <span>{copy.ui.subtotal}</span>
          <span className="sf-mono">{formatPrice(subtotal, locale)}</span>
        </div>
        <div className="sf-total-row">
          <span>{locale === 'ar' ? 'ضريبة القيمة المضافة ١٥٪' : 'VAT 15%'}</span>
          <span>{formatPrice(vat, locale)}</span>
        </div>
        <div className="sf-total-row sf-total-grand">
          <span>{copy.ui.total}</span>
          <span className="sf-price sf-mono">{formatPrice(total, locale)}</span>
        </div>
      </div>

      <button type="button" className="sf-checkout-btn" disabled={items.length === 0} onClick={onCheckout}>
        <IconCheckCircle size={15} />
        <span>
          {theme === 'cafe' ? copy.ui.continueToTip : copy.ui.placeOrder}
          {items.length > 0 ? ` · ${formatPrice(total, locale)}` : ''}
        </span>
      </button>
    </aside>
  )
}

interface TipStageProps {
  subtotal: number
  locale?: Locale
  onSelectTip: (pct: TipPercent) => void
  onBack: () => void
}

export function CafeTipStage({ subtotal, locale = LOCALE, onSelectTip, onBack }: TipStageProps) {
  const copy = getStorefrontCopy(locale)
  return (
    <section className="sf-stage-card" aria-label={copy.ui.tipHeading} style={{ textAlign: 'center' }}>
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
      <h2 style={{ margin: 0, fontSize: 21, fontWeight: 600 }}>{copy.ui.tipHeading}</h2>
      <p style={{ margin: '6px 0 0', fontSize: 12.5, color: 'var(--sf-text-secondary)' }}>{copy.ui.tipSub}</p>

      <div className="sf-tip-grid">
        {TIP_OPTIONS.map((pct) => {
          const tipAmt = orderTotals(subtotal, locale, pct).tip
          return (
            <button
              key={pct}
              type="button"
              className="sf-tip-btn"
              data-featured={pct === 15 ? 'true' : 'false'}
              onClick={() => onSelectTip(pct)}
            >
              <div style={{ fontSize: 17, fontWeight: 600 }}>{pct === 0 ? copy.ui.noTip : `${pct}%`}</div>
              <div className="sf-mono" style={{ fontSize: 11.5, color: 'var(--sf-text-muted)', marginTop: 3 }}>
                {pct === 0 ? formatPrice(0, locale) : `+${formatPrice(tipAmt, locale)}`}
              </div>
            </button>
          )
        })}
      </div>

      <div style={{ fontSize: 12, color: 'var(--sf-text-muted)', marginBottom: 12 }}>
        {copy.ui.subtotal}:{' '}
        <span className="sf-mono" style={{ color: 'var(--sf-text)' }}>
          {formatPrice(subtotal, locale)}
        </span>
      </div>

      <button type="button" className="sf-secondary-btn" onClick={onBack}>
        {copy.ui.backToOrder}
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
  locale?: Locale
  onReset: () => void
}

export function ConfirmedStage({
  theme,
  orderNumber,
  items,
  subtotal,
  tipPercent,
  locale = LOCALE,
  onReset,
}: ConfirmedStageProps) {
  const copy = getStorefrontCopy(locale)
  const { vat, tip: tipAmt, total: grandTotal } = orderTotals(subtotal, locale, tipPercent ?? 0)

  return (
    <section className="sf-stage-card" aria-label={copy.ui.orderConfirmed(orderNumber)}>
      <div className="sf-confirm-head">
        <div className="sf-confirm-icon">
          <IconCheckCircle size={22} />
        </div>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{copy.ui.orderConfirmed(orderNumber)}</h2>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--sf-text-secondary)' }}>
            {copy.themes[theme].confirmSub}
          </p>
        </div>
      </div>

      <div className="sf-order-list">
        {items.map((item) => (
          <div key={item.configKey} className="sf-order-row">
            <div className="sf-order-info">
              <div className="sf-order-name">
                {formatCount(item.quantity, locale)}× {item.title}
              </div>
              {item.subtitle && <div className="sf-order-sub">{item.subtitle}</div>}
            </div>
            <span className="sf-mono" style={{ fontSize: 12.5, color: 'var(--sf-text-secondary)' }}>
              {formatPrice(item.unitPrice * item.quantity, locale)}
            </span>
          </div>
        ))}
      </div>

      <div className="sf-totals" style={{ marginBlock: 14 }}>
        {theme === 'cafe' && (
          <>
            <div className="sf-total-row">
              <span>{copy.ui.subtotal}</span>
              <span className="sf-mono">{formatPrice(subtotal, locale)}</span>
            </div>
            <div className="sf-total-row" style={{ color: 'var(--sf-accent)' }}>
              <span>{copy.ui.baristaTip(tipPercent ?? 0)}</span>
              <span className="sf-mono">{formatPrice(tipAmt, locale)}</span>
            </div>
          </>
        )}
        <div className="sf-total-row">
          <span>{locale === 'ar' ? 'ضريبة القيمة المضافة ١٥٪' : 'VAT 15%'}</span>
          <span>{formatPrice(vat, locale)}</span>
        </div>
        <div className="sf-total-row sf-total-grand">
          <span>{copy.ui.total}</span>
          <span className="sf-price sf-mono">{formatPrice(grandTotal, locale)}</span>
        </div>
      </div>

      <button type="button" className="sf-checkout-btn" onClick={onReset}>
        {copy.ui.startNewOrder}
      </button>
    </section>
  )
}
