import { VoiceDock } from './VoiceBar'
import { useState, type CSSProperties } from 'react'
import { LOCALE } from '../../lib/locale'
import { BurgersView } from './BurgersView'
import { CafeView } from './CafeView'
import { CantinaView } from './CantinaView'
import { getStorefrontCopy, orderTotals } from './data'
import { IconBag, IconRotate } from './icons'
import { CafeTipStage, ConfirmedStage, OrderPanel } from './OrderPanel'
import { STOREFRONT_CSS, THEME_TOKENS } from './styles'
import type { CheckoutStage, OrderLineItem, StorefrontProps, StorefrontTheme, TipPercent } from './types'

export type { StorefrontTheme, StorefrontProps }

/** Pick a theme from the interview's "what do you sell" answer. */
export function themeFor(what: string): StorefrontTheme {
  const s = what.toLowerCase()
  if (/burger|grill|smash|bbq|steak|fries|برغر|برجر|مشويات|شواء|مشوي/.test(s)) return 'burgers'
  if (/taco|mexic|cantina|burrito|guac|elote|churro|تاكو|مكسيك|كانتينا|بوريتو|ناتشو/.test(s)) {
    return 'cantina'
  }
  if (/caf[eé]|coffee|tea|matcha|espresso|latte|bakery|roast|قهوة|مقهى|كافيه|شاي|ماتشا|لاتيه|كرك/.test(s)) {
    return 'cafe'
  }
  return 'cafe'
}

function StorefrontInner({
  theme,
  business,
  owner,
  compact = false,
  locale = LOCALE,
  mobile = false,
  onConfirm,
}: StorefrontProps) {
  const [dock, setDock] = useState<HTMLDivElement | null>(null)
  const [items, setItems] = useState<OrderLineItem[]>([])
  const [stage, setStage] = useState<CheckoutStage>('ordering')
  const [tipPercent, setTipPercent] = useState<TipPercent | null>(null)
  const [orderNumber, setOrderNumber] = useState(42)

  const copy = getStorefrontCopy(locale)
  const dir: 'rtl' | 'ltr' = locale === 'ar' ? 'rtl' : 'ltr'
  const tokens = THEME_TOKENS[theme]
  const themeCopy = copy.themes[theme]
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)
  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0)

  const addLine = (line: Omit<OrderLineItem, 'quantity'>) => {
    setItems((prev) => {
      const idx = prev.findIndex((x) => x.configKey === line.configKey)
      if (idx >= 0) {
        return prev.map((x, i) => (i === idx ? { ...x, quantity: x.quantity + 1 } : x))
      }
      return [...prev, { ...line, quantity: 1 }]
    })
  }

  const incrementLine = (configKey: string) => {
    setItems((prev) => prev.map((x) => (x.configKey === configKey ? { ...x, quantity: x.quantity + 1 } : x)))
  }

  const decrementLine = (configKey: string) => {
    setItems((prev) =>
      prev
        .map((x) => (x.configKey === configKey ? { ...x, quantity: x.quantity - 1 } : x))
        .filter((x) => x.quantity > 0),
    )
  }

  const removeLine = (configKey: string) => {
    setItems((prev) => prev.filter((x) => x.configKey !== configKey))
  }

  const confirm = (tip: TipPercent = 0) => {
    const number = orderNumber >= 99 ? 12 : orderNumber + 1
    if (onConfirm) return onConfirm({ number, items, total: orderTotals(subtotal, locale, tip).total })
    setOrderNumber(number)
    setTipPercent(tip)
    setStage('confirmed')
  }

  const handleCheckout = () => {
    if (!items.length) return
    if (theme === 'cafe') setStage('tip')
    else confirm()
  }

  const resetOrder = () => {
    setItems([])
    setTipPercent(null)
    setStage('ordering')
  }

  const rootStyle = {
    '--sf-bg': onConfirm ? '#18110e' : tokens.bg,
    '--sf-surface': onConfirm ? '#251b16' : tokens.surface,
    '--sf-surface-raised': onConfirm ? '#33261f' : tokens.surfaceRaised,
    '--sf-accent': tokens.accent,
    '--sf-accent-text': tokens.accentText,
    '--sf-accent-gold': tokens.accentGold,
    '--sf-accent-soft': tokens.accentSoft,
    '--sf-accent-border': tokens.accentBorder,
    '--sf-border': tokens.border,
    '--sf-text': tokens.text,
    '--sf-text-secondary': tokens.textSecondary,
    '--sf-text-muted': tokens.textMuted,
    '--sf-success': tokens.success,
    '--sf-font':
      locale === 'ar'
        ? "'IBM Plex Sans Arabic','IBM Plex Sans',system-ui,sans-serif"
        : "'IBM Plex Sans',system-ui,sans-serif",
  } as CSSProperties

  return (
    <div
      className="sf-root"
      lang={locale}
      dir={dir}
      data-theme="dark"
      data-menu={theme}
      data-kiosk={!!onConfirm}
      data-compact={compact ? 'true' : 'false'}
      data-mobile={mobile ? 'true' : 'false'}
      style={rootStyle}
    >
      <style>{STOREFRONT_CSS}</style>

      {/* Themed Header */}
      <header className="sf-header">
        <div className="sf-brand-wrap">
          <div className="sf-brand-row">
            <span className="sf-brand-dot" aria-hidden="true" />
            <span className="sf-brand">{business}</span>
          </div>
          <p className="sf-tagline">{themeCopy.tagline}</p>
        </div>

        <div className="sf-header-actions">
          {totalCount > 0 && stage === 'ordering' && (
            <>
              <span className="sf-cart-badge">
                <IconBag size={12} />
                <span className="sf-mono">{totalCount}</span>
              </span>
              <button type="button" className="sf-pill-btn" onClick={resetOrder}>
                <IconRotate size={11} />
                <span>{copy.ui.clear}</span>
              </button>
            </>
          )}
        </div>
      </header>

      {/* Hero */}
      {stage === 'ordering' && (
        <section className="sf-hero">
          {owner && owner.trim() && <span className="sf-greeting">{copy.greeting(owner.trim())}</span>}
          <h1 className="sf-hero-title">{themeCopy.heroTitle}</h1>
          <p className="sf-hero-sub">{themeCopy.heroSub}</p>
        </section>
      )}

      {/* Main Content */}
      <div className="sf-body">
        {stage === 'tip' ? (
          <CafeTipStage subtotal={subtotal} locale={locale} onSelectTip={confirm} onBack={() => setStage('ordering')} />
        ) : stage === 'confirmed' ? (
          <ConfirmedStage
            theme={theme}
            orderNumber={orderNumber}
            items={items}
            subtotal={subtotal}
            tipPercent={tipPercent}
            locale={locale}
            onReset={resetOrder}
          />
        ) : (
          <VoiceDock.Provider value={dock}>
            <div className="sf-layout">
              <div>
                {theme === 'burgers' && <BurgersView onAddLine={addLine} compact={compact} locale={locale} />}
                {theme === 'cafe' && <CafeView onAddLine={addLine} compact={compact} locale={locale} />}
                {theme === 'cantina' && <CantinaView onAddLine={addLine} compact={compact} locale={locale} />}
              </div>

              <OrderPanel
                theme={theme}
                items={items}
                subtotal={subtotal}
                locale={locale}
                onIncrement={incrementLine}
                onDecrement={decrementLine}
                onRemove={removeLine}
                onCheckout={handleCheckout}
              />
            </div>
          </VoiceDock.Provider>
        )}
      </div>
      {onConfirm && <div className="sf-dock" ref={setDock} />}
    </div>
  )
}

export function Storefront(props: StorefrontProps) {
  return <StorefrontInner key={props.theme} {...props} />
}
