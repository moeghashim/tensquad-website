import { VoiceBar } from './VoiceBar'
import { useState } from 'react'
import { LOCALE, type Locale } from '../../lib/locale'
import {
  DIETARY_RULE_LIST,
  MEXICAN_SPICE_OPTIONS,
  formatPrice,
  formatRating,
  getDishExclusionReasons,
  getStorefrontCopy,
  type StorefrontCopy,
} from './data'
import { IconAlert, IconFlame, IconInfo, IconPlus, IconShield, IconStar, IconX } from './icons'
import type { CantinaDishConfig, DietaryRuleId, DishCategory, MexicanDish, MexicanDishId, OrderLineItem } from './types'

interface CantinaViewProps {
  onAddLine: (line: Omit<OrderLineItem, 'quantity'>) => void
  compact?: boolean
  locale?: Locale
}

const CATEGORIES: DishCategory[] = ['appetizer', 'meal', 'dessert']

function buildCantinaLine(
  dish: MexicanDish,
  cfg: CantinaDishConfig,
  copy: StorefrontCopy,
): Omit<OrderLineItem, 'quantity'> {
  const porkPart = dish.containsPork ? (cfg.includePork ? 'pork' : 'beef') : 'std'
  const configKey = `cantina:${dish.id}:${cfg.spice}:${porkPart}`
  const parts = [copy.cantinaLabels.spice[cfg.spice]]
  if (dish.containsPork) {
    parts.push(cfg.includePork ? copy.ui.withPork : copy.ui.beefOnly)
  }
  return {
    configKey,
    title: dish.name,
    subtitle: parts.join(' · '),
    image: dish.image,
    unitPrice: dish.price,
  }
}

export function CantinaView({ onAddLine, compact, locale = LOCALE }: CantinaViewProps) {
  const copy = getStorefrontCopy(locale)
  const [dietaryRules, setDietaryRules] = useState<DietaryRuleId[]>([])
  const [inspectedDishId, setInspectedDishId] = useState<MexicanDishId | null>(null)
  const [configs, setConfigs] = useState<Record<MexicanDishId, CantinaDishConfig>>(() => {
    const init = {} as Record<MexicanDishId, CantinaDishConfig>
    for (const d of copy.cantinaMenu) {
      init[d.id] = {
        spice: d.defaultSpice,
        ...(d.containsPork ? { includePork: true } : {}),
      }
    }
    return init
  })

  const toggleRule = (rule: DietaryRuleId) => {
    setDietaryRules((prev) => (prev.includes(rule) ? prev.filter((r) => r !== rule) : [...prev, rule]))
  }

  const patchConfig = (id: MexicanDishId, patch: Partial<CantinaDishConfig>) => {
    setConfigs((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }))
  }

  const exclusions = (dish: MexicanDish) =>
    getDishExclusionReasons(
      dish.containsPork && configs[dish.id].includePork === false ? { ...dish, containsPork: false } : dish,
      dietaryRules,
      locale,
    )
  const inspectedDish = inspectedDishId ? (copy.cantinaMenu.find((d) => d.id === inspectedDishId) ?? null) : null

  return (
    <div>
      <VoiceBar
        locale={locale}
        choices={copy.cantinaMenu
          .filter((d) => !exclusions(d).length)
          .map((d) => ({ name: d.name, add: () => onAddLine(buildCantinaLine(d, configs[d.id], copy)) }))}
      />
      {/* Dietary Filter Chips */}
      <div className="sf-filter-bar" role="group" aria-label={copy.ui.dietaryFilter}>
        <span className="sf-filter-label">{copy.ui.dietaryFilter}</span>
        {DIETARY_RULE_LIST.map((rule) => {
          const active = dietaryRules.includes(rule)
          return (
            <button key={rule} type="button" className="sf-chip" aria-pressed={active} onClick={() => toggleRule(rule)}>
              {active ? '✓ ' : ''}
              {copy.cantinaLabels.dietary[rule]}
            </button>
          )
        })}
        {dietaryRules.length > 0 && (
          <button
            type="button"
            className="sf-chip"
            onClick={() => setDietaryRules([])}
            style={{ marginInlineStart: 'auto' }}
          >
            {copy.ui.clearFilters}
          </button>
        )}
      </div>

      {/* Categorized Dishes */}
      {CATEGORIES.map((cat) => {
        const dishes = copy.cantinaMenu.filter((d) => d.category === cat)
        return (
          <section key={cat} aria-label={copy.cantinaLabels.categories[cat]}>
            <div className="sf-section-label">{copy.cantinaLabels.categories[cat]}</div>
            <div className="sf-grid">
              {dishes.map((dish, index) => {
                const cfg = configs[dish.id]
                const reasons = exclusions(dish)
                const safe = reasons.length === 0

                return (
                  <article key={dish.id} className={`sf-card ${safe ? '' : 'sf-card-dimmed'}`} aria-label={dish.name}>
                    <div className="sf-card-top">
                      {!safe ? (
                        <span className="sf-tag-warn">
                          <IconAlert size={10} />
                          <span>{reasons[0]}</span>
                        </span>
                      ) : dietaryRules.length > 0 ? (
                        <span className="sf-tag-safe">
                          <IconShield size={10} />
                          <span>{copy.ui.safeMatch}</span>
                        </span>
                      ) : (
                        <span className="sf-tag-neutral">
                          <IconFlame size={10} style={{ color: 'var(--sf-accent)' }} />
                          <span>{copy.ui.calories(dish.calories)}</span>
                        </span>
                      )}

                      <button
                        type="button"
                        className="sf-star-btn"
                        onClick={() => setInspectedDishId(dish.id)}
                        aria-label={`${copy.ui.ingredientsBtn} · ${dish.name}`}
                      >
                        <IconInfo size={10} style={{ color: 'var(--sf-accent-gold)' }} />
                        <span>{copy.ui.ingredientsBtn}</span>
                      </button>
                    </div>

                    <div
                      className="sf-photo-box"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setInspectedDishId(dish.id)}
                    >
                      <img src={dish.image} alt={dish.name} className="sf-photo-blend" draggable={false} />
                    </div>

                    <span className="sf-rating">★ {formatRating([4.9, 4.8, 4.7][index % 3], locale)}</span>
                    <div className="sf-card-head">
                      <h3 className="sf-card-title">{dish.name}</h3>
                      <span className="sf-price sf-mono">{formatPrice(dish.price, locale)}</span>
                    </div>
                    <p className="sf-card-desc">{dish.description}</p>

                    {/* Dietary tags */}
                    <div className="sf-chips">
                      {dish.dietaryTags.slice(0, 3).map((tag) => (
                        <span key={tag} className="sf-tag-safe">
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Spice + optional Pork toggle */}
                    <div className="sf-controls">
                      <div className="sf-control-row">
                        <span className="sf-control-label">{copy.ui.spiceLevel}</span>
                        <div className="sf-seg" role="group" aria-label={copy.ui.spiceLevel}>
                          {MEXICAN_SPICE_OPTIONS.map((sp) => (
                            <button
                              key={sp}
                              type="button"
                              className="sf-seg-btn"
                              aria-pressed={cfg.spice === sp}
                              onClick={() => patchConfig(dish.id, { spice: sp })}
                            >
                              {copy.cantinaLabels.spice[sp]}
                            </button>
                          ))}
                        </div>
                      </div>

                      {dish.containsPork && (
                        <div className="sf-control-row">
                          <span className="sf-control-label">{copy.ui.porkOption}</span>
                          <div className="sf-seg" role="group" aria-label={copy.ui.porkOption}>
                            <button
                              type="button"
                              className="sf-seg-btn"
                              aria-pressed={cfg.includePork === true}
                              onClick={() => patchConfig(dish.id, { includePork: true })}
                            >
                              {copy.ui.withPork}
                            </button>
                            <button
                              type="button"
                              className="sf-seg-btn"
                              aria-pressed={cfg.includePork === false}
                              onClick={() => patchConfig(dish.id, { includePork: false })}
                            >
                              {copy.ui.beefOnly}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="sf-card-footer">
                      <button
                        type="button"
                        className="sf-add-btn"
                        disabled={!safe}
                        onClick={() => onAddLine(buildCantinaLine(dish, cfg, copy))}
                      >
                        <IconPlus size={13} />
                        <span>{compact ? copy.ui.addShort : copy.ui.addToOrder}</span>
                        <span className="sf-mono">· {formatPrice(dish.price, locale)}</span>
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        )
      })}

      {/* Customer Buzz Strip */}
      <div className="sf-buzz-wrap">
        <div className="sf-section-label" style={{ marginTop: 0 }}>
          {copy.ui.customerBuzz}
        </div>
        <div className="sf-buzz-grid">
          {copy.cantinaBuzz.map((rev) => (
            <div key={rev.author} className="sf-buzz-card">
              <div className="sf-buzz-meta">
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                    color: 'var(--sf-accent-gold)',
                    fontWeight: 600,
                  }}
                >
                  <IconStar size={10} />
                  {formatRating(rev.rating, locale)}
                </span>
                <span>{rev.itemLabel}</span>
              </div>
              <p className="sf-buzz-quote">“{rev.quote}”</p>
              <div className="sf-buzz-meta">
                <span>— {rev.author}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Ingredient & Allergen Spotlight Modal */}
      {inspectedDish && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sf-ing-modal-title"
          className="sf-modal-backdrop"
          onClick={() => setInspectedDishId(null)}
        >
          <div className="sf-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sf-modal-head">
              <img
                src={inspectedDish.image}
                alt={inspectedDish.name}
                className="sf-photo-blend"
                style={{ width: 76, height: 76, objectFit: 'contain', flex: 'none' }}
                draggable={false}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 10.5,
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    color: 'var(--sf-accent)',
                  }}
                >
                  {copy.ui.ingredientsTitle}
                </div>
                <h2 id="sf-ing-modal-title" style={{ margin: '4px 0 2px', fontSize: 19, fontWeight: 600 }}>
                  {inspectedDish.name}
                </h2>
                <div
                  style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: 12, color: 'var(--sf-text-secondary)' }}
                >
                  <span className="sf-mono" style={{ color: 'var(--sf-accent-gold)' }}>
                    {formatPrice(inspectedDish.price, locale)}
                  </span>
                  <span>·</span>
                  <span>{copy.ui.calories(inspectedDish.calories)}</span>
                </div>
              </div>
              <button
                type="button"
                className="sf-close-btn"
                aria-label={copy.ui.closeModal}
                onClick={() => setInspectedDishId(null)}
              >
                <IconX size={14} />
              </button>
            </div>

            <div className="sf-section-label" style={{ marginTop: 14 }}>
              {copy.ui.everyIngredient}
            </div>
            <div className="sf-ing-grid">
              {inspectedDish.ingredients.map((ing) => (
                <div key={ing.label} className={`sf-ing-tile ${ing.alert ? 'sf-ing-tile-alert' : ''}`}>
                  <span style={{ fontSize: 18, lineHeight: 1 }} aria-hidden="true">
                    {ing.icon}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--sf-text)' }}>{ing.label}</div>
                    {ing.alert && <div style={{ fontSize: 10, fontWeight: 600, color: '#fca5a5' }}>⚠ {ing.alert}</div>}
                  </div>
                </div>
              ))}
            </div>

            <div className="sf-chips" style={{ marginTop: 12 }}>
              {inspectedDish.dietaryTags.map((tag) => (
                <span key={tag} className="sf-tag-safe">
                  ✓ {tag}
                </span>
              ))}
              {!inspectedDish.isKosher && <span className="sf-tag-warn">{copy.ui.notKosher}</span>}
            </div>

            <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--sf-text-secondary)' }}>
              {inspectedDish.chefNote}
            </p>

            <div
              style={{
                display: 'flex',
                gap: 8,
                marginTop: 16,
                paddingTop: 14,
                borderTop: '1px solid var(--sf-border)',
              }}
            >
              <button type="button" className="sf-secondary-btn" onClick={() => setInspectedDishId(null)}>
                {copy.ui.backToMenu}
              </button>
              <button
                type="button"
                className="sf-add-btn"
                onClick={() => {
                  onAddLine(buildCantinaLine(inspectedDish, configs[inspectedDish.id], copy))
                  setInspectedDishId(null)
                }}
              >
                <IconPlus size={13} />
                <span>
                  {copy.ui.addToOrder} · {formatPrice(inspectedDish.price, locale)}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
