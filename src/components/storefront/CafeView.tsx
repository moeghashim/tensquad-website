import { useState } from 'react'
import {
  CAFFEINE_OPTIONS,
  COPY,
  MILK_OPTIONS,
  SUGAR_OPTIONS,
  TEMP_OPTIONS,
  formatPrice,
  getCafeDrinkPrice,
} from './data'
import { IconFlame, IconPlus, IconSnowflake, IconStar } from './icons'
import type { CafeDrinkConfig, CafeDrinkId, CafeMenuItem, OrderLineItem } from './types'

interface CafeViewProps {
  onAddLine: (line: Omit<OrderLineItem, 'quantity'>) => void
  compact?: boolean
}

function buildCafeLine(drink: CafeMenuItem, cfg: CafeDrinkConfig): Omit<OrderLineItem, 'quantity'> {
  const cl = COPY.cafeLabels
  const configKey = `cafe:${drink.id}:${cfg.temp}:${cfg.milk}:${cfg.sugar}:${cfg.caffeine}`
  return {
    configKey,
    title: `${cl.temp[cfg.temp]} ${drink.name}`,
    subtitle: `${cl.milk[cfg.milk]} · ${cl.sugar[cfg.sugar]} · ${cl.caffeine[cfg.caffeine]}`,
    image: drink.image,
    unitPrice: getCafeDrinkPrice(drink, cfg),
  }
}

export function CafeView({ onAddLine, compact }: CafeViewProps) {
  const [configs, setConfigs] = useState<Record<CafeDrinkId, CafeDrinkConfig>>(() => {
    const init = {} as Record<CafeDrinkId, CafeDrinkConfig>
    for (const d of COPY.cafeMenu) {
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
      <div className="sf-grid">
        {COPY.cafeMenu.map((drink) => {
          const cfg = configs[drink.id]
          const livePrice = getCafeDrinkPrice(drink, cfg)
          const isIced = cfg.temp === 'iced'

          return (
            <article key={drink.id} className="sf-card" aria-label={drink.name}>
              <div className="sf-photo-box">
                <img
                  src={drink.image}
                  alt={drink.name}
                  className="sf-photo-blend"
                  draggable={false}
                />
                <span className={`sf-temp-badge ${isIced ? 'sf-temp-iced' : 'sf-temp-hot'}`}>
                  {isIced ? <IconSnowflake size={10} /> : <IconFlame size={10} />}
                  <span>{COPY.cafeLabels.temp[cfg.temp]}</span>
                </span>
              </div>

              <div className="sf-card-head">
                <h3 className="sf-card-title">{drink.name}</h3>
                <span className="sf-price sf-mono">{formatPrice(livePrice)}</span>
              </div>
              <p className="sf-card-desc">{drink.tagline}</p>

              <div className="sf-controls">
                {/* Temp */}
                <div className="sf-control-row">
                  <span className="sf-control-label">{COPY.ui.temp}</span>
                  <div className="sf-seg" role="group" aria-label={COPY.ui.temp}>
                    {TEMP_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="sf-seg-btn"
                        aria-pressed={cfg.temp === opt}
                        onClick={() => patchConfig(drink.id, { temp: opt })}
                      >
                        {COPY.cafeLabels.temp[opt]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Milk */}
                <div className="sf-control-row">
                  <span className="sf-control-label">{COPY.ui.milk}</span>
                  <div className="sf-seg" role="group" aria-label={COPY.ui.milk}>
                    {MILK_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="sf-seg-btn"
                        aria-pressed={cfg.milk === opt}
                        aria-label={COPY.cafeLabels.milk[opt]}
                        onClick={() => patchConfig(drink.id, { milk: opt })}
                      >
                        {COPY.cafeLabels.milkShort[opt]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sugar */}
                <div className="sf-control-row">
                  <span className="sf-control-label">{COPY.ui.sugar}</span>
                  <div className="sf-seg" role="group" aria-label={COPY.ui.sugar}>
                    {SUGAR_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="sf-seg-btn"
                        aria-pressed={cfg.sugar === opt}
                        aria-label={COPY.cafeLabels.sugar[opt]}
                        onClick={() => patchConfig(drink.id, { sugar: opt })}
                      >
                        {COPY.cafeLabels.sugarShort[opt]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Caffeine */}
                <div className="sf-control-row">
                  <span className="sf-control-label">{COPY.ui.caffeine}</span>
                  <div className="sf-seg" role="group" aria-label={COPY.ui.caffeine}>
                    {CAFFEINE_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="sf-seg-btn"
                        aria-pressed={cfg.caffeine === opt}
                        aria-label={COPY.cafeLabels.caffeine[opt]}
                        onClick={() => patchConfig(drink.id, { caffeine: opt })}
                      >
                        {COPY.cafeLabels.caffeineShort[opt]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="sf-card-footer">
                <button
                  type="button"
                  className="sf-add-btn"
                  onClick={() => onAddLine(buildCafeLine(drink, cfg))}
                >
                  <IconPlus size={13} />
                  <span>{compact ? COPY.ui.addShort : COPY.ui.addToOrder}</span>
                  <span className="sf-mono">· {formatPrice(livePrice)}</span>
                </button>
              </div>
            </article>
          )
        })}
      </div>

      {/* Customer Buzz Strip */}
      <div className="sf-buzz-wrap">
        <div className="sf-section-label" style={{ marginTop: 0 }}>
          {COPY.ui.customerBuzz}
        </div>
        <div className="sf-buzz-grid">
          {COPY.cafeBuzz.map((rev) => (
            <div key={rev.author} className="sf-buzz-card">
              <div className="sf-buzz-meta">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: 'var(--sf-accent-gold)', fontWeight: 600 }}>
                  <IconStar size={10} />
                  {rev.rating.toFixed(1)}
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
