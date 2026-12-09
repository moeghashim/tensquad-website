import { portraitSources } from '../../lib/portraits'
import { ALL } from './agents'
import { agentText, useHome } from './context'

export function GetStarted() {
  const { c, href, lh, ls } = useHome()
  return (
    <section aria-label={c.aria.getStarted} style={{ paddingBlock: '0 96px' }}>
      <div className="hm-wrap">
        <div
          style={{
            background: '#181818',
            color: '#fff',
            borderRadius: 28,
            padding: '64px clamp(24px,4vw,48px) 0',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 20,
            overflow: 'hidden',
          }}
        >
          <h2
            style={{
              margin: 0,
              maxWidth: 700,
              fontSize: 'clamp(32px,4vw,44px)',
              lineHeight: lh(1.14, 1.4),
              fontWeight: 600,
              letterSpacing: ls('-0.03em'),
              textWrap: 'balance',
            }}
          >
            {c.getStarted.title}
          </h2>
          <p style={{ margin: 0, maxWidth: 540, fontSize: 17, lineHeight: '26px', color: '#cdcdcd' }}>{c.getStarted.lead}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <a href={href('start')} className="hm-gs">
              {c.getStarted.primary}
            </a>
            <a href="#" className="hm-gs hm-gs-ghost">
              {c.getStarted.secondary}
            </a>
          </div>
          <div
            style={{
              marginTop: 24,
              width: '100%',
              maxWidth: 920,
              background: '#f3f3f3',
              borderRadius: '24px 24px 0 0',
              padding: '20px 16px 0',
              boxSizing: 'border-box',
            }}
          >
            <div className="hm-gs-crowd">
              {ALL.map((a, i) => {
                const portrait = portraitSources(a.slug, 'full')
                return (
                  <img
                    key={a.slug}
                    src={portrait.src}
                    srcSet={portrait.srcSet}
                    alt={agentText(c, a.slug).name}
                    className="hm-gs-mascot"
                    style={{
                      animation: `ts-bob 2.4s ease-in-out ${-i * 0.18}s infinite`,
                    }}
                  />
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
