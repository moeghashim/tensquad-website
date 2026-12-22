import { VoiceBar } from './VoiceBar'
import { useState } from 'react'
import { LOCALE, type Locale } from '../../lib/locale'
import {
  ALL_TOPPINGS,
  BUN_OPTIONS,
  CHEESE_OPTIONS,
  HEAT_OPTIONS,
  PATTY_OPTIONS,
  formatPrice,
  formatRating,
  getBurgerImage,
  getBurgerPrice,
  getStorefrontCopy,
  type StorefrontCopy,
} from './data'
import { IconFlame, IconPlus, IconSparkles, IconStar, IconX } from './icons'
import type { BurgerConfig, BurgerMenuId, BurgerMenuItem, OrderLineItem, SideMenuItem } from './types'

interface BurgersViewProps {
  onAddLine: (line: Omit<OrderLineItem, 'quantity'>) => void
  compact?: boolean
  locale?: Locale
}

function buildBurgerLine(
  menu: BurgerMenuItem,
  cfg: BurgerConfig,
  copy: StorefrontCopy,
): Omit<OrderLineItem, 'quantity'> {
  const sortedToppings = [...cfg.toppings].sort()
  const configKey = `burger:${menu.id}:${cfg.patties}:${cfg.cheese}:${cfg.heat}:${cfg.bun}:${sortedToppings.join(',')}`
  const bl = copy.burgerLabels
  const core = [bl.patties[cfg.patties], bl.cheese[cfg.cheese], bl.heat[cfg.heat], bl.bun[cfg.bun]].join(' · ')
  const tops =
    sortedToppings.length > 0 ? sortedToppings.map((t) => bl.toppings[t]).join(', ') : copy.ui.plainNoToppings
  return {
    configKey,
    title: menu.name,
    subtitle: `${core} · ${tops}`,
    image: getBurgerImage(menu.id, cfg),
    unitPrice: getBurgerPrice(menu, cfg),
  }
}

export function BurgersView({ onAddLine, compact, locale = LOCALE }: BurgersViewProps) {
  const copy = getStorefrontCopy(locale)
  const [configs, setConfigs] = useState<Record<BurgerMenuId, BurgerConfig>>(() => {
    const init = {} as Record<BurgerMenuId, BurgerConfig>
    for (const b of copy.burgers) {
      init[b.id] = { ...b.defaults, toppings: [...b.defaults.toppings] }
    }
    return init
  })
  const [reviewBurgerId, setReviewBurgerId] = useState<BurgerMenuId | null>(null)

  const patchConfig = (id: BurgerMenuId, patch: Partial<BurgerConfig>) => {
    setConfigs((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }))
  }

  const toggleTopping = (id: BurgerMenuId, topping: BurgerConfig['toppings'][number]) => {
    setConfigs((prev) => {
      const cur = prev[id]
      const has = cur.toppings.includes(topping)
      return {
        ...prev,
        [id]: {
          ...cur,
          toppings: has ? cur.toppings.filter((t) => t !== topping) : [...cur.toppings, topping],
        },
      }
    })
  }

  const addSide = (item: SideMenuItem) => {
    onAddLine({
      configKey: `side:${item.id}`,
      title: item.name,
      image: item.image,
      unitPrice: item.price,
    })
  }

  const reviewBurger = reviewBurgerId ? (copy.burgers.find((b) => b.id === reviewBurgerId) ?? null) : null
  const reviewBuzz = reviewBurgerId ? copy.burgerBuzz[reviewBurgerId] : null

  return (
    <div>
      <VoiceBar
        locale={locale}
        choices={[
          ...copy.burgers.map((b) => ({ name: b.name, add: () => onAddLine(buildBurgerLine(b, configs[b.id], copy)) })),
          ...[...copy.sides, ...copy.drinks].map((s) => ({ name: s.name, add: () => addSide(s) })),
        ]}
      />
      {/* Burgers grid */}
      <div className="sf-grid">
        {copy.burgers.map((burger) => {
          const cfg = configs[burger.id]
          const buzz = copy.burgerBuzz[burger.id]
          const photoSrc = getBurgerImage(burger.id, cfg)
          const livePrice = getBurgerPrice(burger, cfg)
          const imgScale = cfg.patties === 'triple' ? 1.06 : cfg.patties === 'single' ? 0.94 : 1

          return (
            <article key={burger.id} className="sf-card" aria-label={burger.name}>
              <div className="sf-card-top">
                <span className="sf-hype-badge">
                  <IconSparkles size={10} />
                  <span>{buzz.hypeBadge}</span>
                </span>
                <button
                  type="button"
                  className="sf-star-btn"
                  onClick={() => setReviewBurgerId(burger.id)}
                  aria-label={`${copy.ui.readRaves} · ${burger.name}`}
                >
                  <IconStar size={10} style={{ color: 'var(--sf-accent)' }} />
                  <span>{formatRating(buzz.rating, locale)}</span>
                </button>
              </div>

              <div className="sf-photo-box">
                <img
                  key={photoSrc}
                  src={photoSrc}
                  alt={burger.name}
                  className="sf-photo-blend"
                  style={{ transform: `scale(${imgScale})` }}
                  draggable={false}
                />
              </div>

              <div className="sf-card-head">
                <h3 className="sf-card-title">{burger.name}</h3>
                <span className="sf-price sf-mono">{formatPrice(livePrice, locale)}</span>
              </div>
              <p className="sf-card-desc">{burger.tagline}</p>

              {/* Customizers */}
              <div className="sf-controls">
                <div className="sf-control-row">
                  <span className="sf-control-label">{copy.ui.patties}</span>
                  <div className="sf-seg" role="group" aria-label={copy.ui.patties}>
                    {PATTY_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="sf-seg-btn"
                        aria-pressed={cfg.patties === opt}
                        onClick={() => patchConfig(burger.id, { patties: opt })}
                      >
                        {copy.burgerLabels.patties[opt]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sf-control-row">
                  <span className="sf-control-label">{copy.ui.cheese}</span>
                  <div className="sf-seg" role="group" aria-label={copy.ui.cheese}>
                    {CHEESE_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="sf-seg-btn"
                        aria-pressed={cfg.cheese === opt}
                        onClick={() => patchConfig(burger.id, { cheese: opt })}
                      >
                        {copy.burgerLabels.cheese[opt]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sf-control-row">
                  <span className="sf-control-label">{copy.ui.heat}</span>
                  <div className="sf-seg" role="group" aria-label={copy.ui.heat}>
                    {HEAT_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="sf-seg-btn"
                        aria-pressed={cfg.heat === opt}
                        onClick={() => patchConfig(burger.id, { heat: opt })}
                      >
                        {copy.burgerLabels.heat[opt]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sf-control-row">
                  <span className="sf-control-label">{copy.ui.bun}</span>
                  <div className="sf-seg" role="group" aria-label={copy.ui.bun}>
                    {BUN_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="sf-seg-btn"
                        aria-pressed={cfg.bun === opt}
                        onClick={() => patchConfig(burger.id, { bun: opt })}
                      >
                        {copy.burgerLabels.bun[opt]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Topping toggles */}
              <div className="sf-chips" role="group" aria-label={burger.name}>
                {ALL_TOPPINGS.map((topping) => {
                  const active = cfg.toppings.includes(topping)
                  return (
                    <button
                      key={topping}
                      type="button"
                      className={`sf-chip ${active ? '' : 'sf-chip-off'}`}
                      aria-pressed={active}
                      onClick={() => toggleTopping(burger.id, topping)}
                    >
                      {active ? `✓ ${copy.burgerLabels.toppings[topping]}` : `+ ${copy.burgerLabels.toppings[topping]}`}
                    </button>
                  )
                })}
              </div>

              <div className="sf-card-footer">
                <button
                  type="button"
                  className="sf-add-btn"
                  onClick={() => onAddLine(buildBurgerLine(burger, cfg, copy))}
                >
                  <IconPlus size={13} />
                  <span>{compact ? copy.ui.addShort : copy.ui.addToOrder}</span>
                  <span className="sf-mono">· {formatPrice(livePrice, locale)}</span>
                </button>
              </div>
            </article>
          )
        })}
      </div>

      {/* Sides strip */}
      <div className="sf-section-label">{copy.ui.sidesTitle}</div>
      <div className="sf-strip">
        {copy.sides.map((side) => (
          <button
            key={side.id}
            type="button"
            className="sf-mini-pill"
            title={`${side.tag} — "${side.quote}"`}
            onClick={() => addSide(side)}
          >
            <img src={side.image} alt={side.name} className="sf-mini-thumb" draggable={false} />
            <span>{side.name}</span>
            <span
              style={{ display: 'inline-flex', alignItems: 'center', gap: 2, color: 'var(--sf-accent)', fontSize: 11 }}
            >
              <IconStar size={10} />
              {formatRating(side.rating, locale)}
            </span>
            <span className="sf-mono" style={{ fontSize: 11, color: 'var(--sf-text-muted)' }}>
              {formatPrice(side.price, locale)}
            </span>
            <IconPlus size={12} style={{ color: 'var(--sf-accent)' }} />
          </button>
        ))}
      </div>

      {/* Drinks strip */}
      <div className="sf-section-label">{copy.ui.drinksTitle}</div>
      <div className="sf-strip">
        {copy.drinks.map((drink) => (
          <button
            key={drink.id}
            type="button"
            className="sf-mini-pill"
            title={`${drink.tag} — "${drink.quote}"`}
            onClick={() => addSide(drink)}
          >
            <img src={drink.image} alt={drink.name} className="sf-mini-thumb" draggable={false} />
            <span>{drink.name}</span>
            <span
              style={{ display: 'inline-flex', alignItems: 'center', gap: 2, color: 'var(--sf-accent)', fontSize: 11 }}
            >
              <IconStar size={10} />
              {formatRating(drink.rating, locale)}
            </span>
            <span className="sf-mono" style={{ fontSize: 11, color: 'var(--sf-text-muted)' }}>
              {formatPrice(drink.price, locale)}
            </span>
            <IconPlus size={12} style={{ color: 'var(--sf-accent)' }} />
          </button>
        ))}
      </div>

      {/* Customer Reviews / Buzz Strip */}
      <div className="sf-buzz-wrap">
        <div className="sf-section-label" style={{ marginTop: 0 }}>
          {copy.ui.customerBuzz}
        </div>
        <div className="sf-buzz-grid">
          {copy.burgers.slice(0, 3).map((b) => {
            const buzz = copy.burgerBuzz[b.id]
            return (
              <button key={b.id} type="button" className="sf-buzz-card" onClick={() => setReviewBurgerId(b.id)}>
                <div className="sf-buzz-meta">
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 3,
                      color: 'var(--sf-accent)',
                      fontWeight: 600,
                    }}
                  >
                    <IconStar size={10} />
                    {formatRating(buzz.rating, locale)}
                  </span>
                  <span>{b.name}</span>
                </div>
                <p className="sf-buzz-quote">“{buzz.headlineQuote}”</p>
                <div className="sf-buzz-meta">
                  <span>— {buzz.headlineAuthor}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: 'var(--sf-accent)' }}>
                    <IconFlame size={10} />
                    {copy.ui.orderedToday(buzz.orderedToday)}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Review Spotlight Modal */}
      {reviewBurger && reviewBuzz && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sf-review-modal-title"
          className="sf-modal-backdrop"
          onClick={() => setReviewBurgerId(null)}
        >
          <div className="sf-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sf-modal-head">
              <img
                src={reviewBurger.image}
                alt={reviewBurger.name}
                className="sf-photo-blend"
                style={{ width: 76, height: 76, objectFit: 'contain', flex: 'none' }}
                draggable={false}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <span className="sf-hype-badge">
                  <IconSparkles size={10} />
                  {reviewBuzz.hypeBadge}
                </span>
                <h2 id="sf-review-modal-title" style={{ margin: '6px 0 2px', fontSize: 19, fontWeight: 600 }}>
                  {reviewBurger.name}
                </h2>
                <p style={{ margin: 0, fontSize: 12, color: 'var(--sf-text-secondary)' }}>{reviewBurger.tagline}</p>
              </div>
              <button
                type="button"
                className="sf-close-btn"
                aria-label={copy.ui.closeModal}
                onClick={() => setReviewBurgerId(null)}
              >
                <IconX size={14} />
              </button>
            </div>

            <div className="sf-stats-grid">
              <div>
                <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--sf-accent)' }}>
                  ★ {formatRating(reviewBuzz.rating, locale)}
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--sf-text-muted)' }}>
                  {copy.ui.reviewsCount(reviewBuzz.reviewCount)}
                </div>
              </div>
              <div style={{ borderInline: '1px solid var(--sf-border)' }}>
                <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--sf-success)' }}>
                  {reviewBuzz.wouldOrderAgainPct}%
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--sf-text-muted)' }}>{copy.ui.wouldOrderAgain}</div>
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--sf-text)' }}>{reviewBuzz.orderedToday}</div>
                <div style={{ fontSize: 10.5, color: 'var(--sf-text-muted)' }}>
                  {copy.ui.orderedToday(reviewBuzz.orderedToday)}
                </div>
              </div>
            </div>

            <div className="sf-chips">
              {reviewBuzz.flavorTags.map((tag) => (
                <span key={tag} className="sf-tag-neutral">
                  ✦ {tag}
                </span>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
              {reviewBuzz.reviews.map((rev) => (
                <div
                  key={`${rev.author}-${rev.timeAgo}`}
                  style={{
                    padding: 11,
                    borderRadius: 14,
                    border: '1px solid var(--sf-border)',
                    background: 'rgba(255,255,255,0.03)',
                  }}
                >
                  <div className="sf-buzz-meta" style={{ marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, color: 'var(--sf-text)' }}>{rev.author}</span>
                    <span>{rev.timeAgo}</span>
                  </div>
                  <p style={{ margin: '0 0 6px', fontSize: 12.5, color: 'var(--sf-text-secondary)' }}>“{rev.quote}”</p>
                  <div style={{ fontSize: 10.5, color: 'var(--sf-accent)', fontWeight: 500 }}>
                    {copy.ui.verifiedOrder} · {rev.verifiedCombo}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                display: 'flex',
                gap: 8,
                marginTop: 16,
                paddingTop: 14,
                borderTop: '1px solid var(--sf-border)',
              }}
            >
              <button type="button" className="sf-secondary-btn" onClick={() => setReviewBurgerId(null)}>
                {copy.ui.backToMenu}
              </button>
              <button
                type="button"
                className="sf-add-btn"
                onClick={() => {
                  onAddLine(buildBurgerLine(reviewBurger, configs[reviewBurger.id], copy))
                  setReviewBurgerId(null)
                }}
              >
                <IconPlus size={13} />
                <span>
                  {copy.ui.addToOrder} · {formatPrice(getBurgerPrice(reviewBurger, configs[reviewBurger.id]), locale)}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
