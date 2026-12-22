import { VoiceBar } from './VoiceBar'
import { useState } from 'react'
import { LOCALE, type Locale } from '../../lib/locale'
import {
  CAFFEINE_OPTIONS,
  MILK_OPTIONS,
  SUGAR_OPTIONS,
  TEMP_OPTIONS,
  formatPrice,
  formatRating,
  getCafeDrinkPrice,
  getStorefrontCopy,
  type StorefrontCopy,
} from './data'
import { IconFlame, IconPlus, IconSnowflake, IconStar } from './icons'
import type { CafeDrinkConfig, CafeDrinkId, CafeMenuItem, OrderLineItem } from './types'

interface CafeViewProps {
  onAddLine: (line: Omit<OrderLineItem, 'quantity'>) => void
  compact?: boolean
  locale?: Locale
}

function buildCafeLine(
  drink: CafeMenuItem,
  cfg: CafeDrinkConfig,
  copy: StorefrontCopy,
): Omit<OrderLineItem, 'quantity'> {
  const cl = copy.cafeLabels
  const configKey = `cafe:${drink.id}:${cfg.temp}:${cfg.milk}:${cfg.sugar}:${cfg.caffeine}`
  return {
    configKey,
    title: `${cl.temp[cfg.temp]} ${drink.name}`,
    subtitle: `${cl.milk[cfg.milk]} · ${cl.sugar[cfg.sugar]} · ${cl.caffeine[cfg.caffeine]}`,
    image: drink.image,
    unitPrice: getCafeDrinkPrice(drink, cfg),
  }
}

export function CafeView({ onAddLine, compact, locale = LOCALE }: CafeViewProps) {
  const copy = getStorefrontCopy(locale)
  const [configs, setConfigs] = useState<Record<CafeDrinkId, CafeDrinkConfig>>(() => {
    const init = {} as Record<CafeDrinkId, CafeDrinkConfig>
    for (const d of copy.cafeMenu) {
      init[d.id] = { ...d.defaults }
    }
    return init
  })

  const patchConfig = (id: CafeDrinkId, patch: Partial<CafeDrinkConfig>) => {
    setConfigs((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }))
  }

  return (
    <div>
      <VoiceBar
        locale={locale}
        choices={copy.cafeMenu.map((d) => ({
          name: d.name,
          add: () => onAddLine(buildCafeLine(d, configs[d.id], copy)),
        }))}
      />
      <div className="sf-grid">
        {copy.cafeMenu.map((drink, index) => {
          const cfg = configs[drink.id]
          const livePrice = getCafeDrinkPrice(drink, cfg)
          const isIced = cfg.temp === 'iced'

          return (
            <article key={drink.id} className="sf-card" aria-label={drink.name}>
              <div className="sf-photo-box">
                <img src={drink.image} alt={drink.name} className="sf-photo-blend" draggable={false} />
                <span className={`sf-temp-badge ${isIced ? 'sf-temp-iced' : 'sf-temp-hot'}`}>
                  {isIced ? <IconSnowflake size={10} /> : <IconFlame size={10} />}
                  <span>{copy.cafeLabels.temp[cfg.temp]}</span>
                </span>
              </div>

              <span className="sf-rating">★ {formatRating([4.9, 4.8, 4.7][index % 3], locale)}</span>
              <div className="sf-card-head">
                <h3 className="sf-card-title">{drink.name}</h3>
                <span className="sf-price sf-mono">{formatPrice(livePrice, locale)}</span>
              </div>
              <p className="sf-card-desc">{drink.tagline}</p>

              <div className="sf-controls">
                {/* Temp */}
                <div className="sf-control-row">
                  <span className="sf-control-label">{copy.ui.temp}</span>
                  <div className="sf-seg" role="group" aria-label={copy.ui.temp}>
                    {TEMP_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="sf-seg-btn"
                        aria-pressed={cfg.temp === opt}
                        onClick={() => patchConfig(drink.id, { temp: opt })}
                      >
                        {copy.cafeLabels.temp[opt]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Milk */}
                <div className="sf-control-row">
                  <span className="sf-control-label">{copy.ui.milk}</span>
                  <div className="sf-seg" role="group" aria-label={copy.ui.milk}>
                    {MILK_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="sf-seg-btn"
                        aria-pressed={cfg.milk === opt}
                        aria-label={copy.cafeLabels.milk[opt]}
                        onClick={() => patchConfig(drink.id, { milk: opt })}
                      >
                        {copy.cafeLabels.milkShort[opt]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sugar */}
                <div className="sf-control-row">
                  <span className="sf-control-label">{copy.ui.sugar}</span>
                  <div className="sf-seg" role="group" aria-label={copy.ui.sugar}>
                    {SUGAR_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="sf-seg-btn"
                        aria-pressed={cfg.sugar === opt}
                        aria-label={copy.cafeLabels.sugar[opt]}
                        onClick={() => patchConfig(drink.id, { sugar: opt })}
                      >
                        {copy.cafeLabels.sugarShort[opt]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Caffeine */}
                <div className="sf-control-row">
                  <span className="sf-control-label">{copy.ui.caffeine}</span>
                  <div className="sf-seg" role="group" aria-label={copy.ui.caffeine}>
                    {CAFFEINE_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="sf-seg-btn"
                        aria-pressed={cfg.caffeine === opt}
                        aria-label={copy.cafeLabels.caffeine[opt]}
                        onClick={() => patchConfig(drink.id, { caffeine: opt })}
                      >
                        {copy.cafeLabels.caffeineShort[opt]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="sf-card-footer">
                <button type="button" className="sf-add-btn" onClick={() => onAddLine(buildCafeLine(drink, cfg, copy))}>
                  <IconPlus size={13} />
                  <span>{compact ? copy.ui.addShort : copy.ui.addToOrder}</span>
                  <span className="sf-mono">· {formatPrice(livePrice, locale)}</span>
                </button>
              </div>
            </article>
          )
        })}
      </div>

      {/* Customer Buzz Strip */}
      <div className="sf-buzz-wrap">
        <div className="sf-section-label" style={{ marginTop: 0 }}>
          {copy.ui.customerBuzz}
        </div>
        <div className="sf-buzz-grid">
          {copy.cafeBuzz.map((rev) => (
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
    </div>
  )
}
