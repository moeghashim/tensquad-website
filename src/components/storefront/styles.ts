import type { StorefrontTheme } from './types'

export interface ThemeTokens {
  bg: string
  surface: string
  surfaceRaised: string
  accent: string
  accentText: string
  accentGold: string
  accentSoft: string
  accentBorder: string
  border: string
  text: string
  textSecondary: string
  textMuted: string
  success: string
  glow: string
}

export const THEME_TOKENS: Record<StorefrontTheme, ThemeTokens> = {
  burgers: {
    bg: '#161311',
    surface: '#1e1a17',
    surfaceRaised: '#25201c',
    accent: '#e5a438',
    accentText: '#161311',
    accentGold: '#e5a438',
    accentSoft: 'rgba(229, 164, 56, 0.14)',
    accentBorder: 'rgba(229, 164, 56, 0.42)',
    border: 'rgba(246, 240, 230, 0.1)',
    text: '#f6f0e6',
    textSecondary: 'rgba(246, 240, 230, 0.66)',
    textMuted: 'rgba(246, 240, 230, 0.42)',
    success: '#4ade80',
    glow: 'rgba(229, 164, 56, 0.14)',
  },
  cafe: {
    bg: '#11221c',
    surface: '#162d25',
    surfaceRaised: '#1c382e',
    accent: '#7dd3a8',
    accentText: '#11221c',
    accentGold: '#e8c47a',
    accentSoft: 'rgba(125, 211, 168, 0.15)',
    accentBorder: 'rgba(125, 211, 168, 0.42)',
    border: 'rgba(209, 250, 229, 0.12)',
    text: '#f5f2ea',
    textSecondary: 'rgba(245, 242, 234, 0.68)',
    textMuted: 'rgba(245, 242, 234, 0.44)',
    success: '#7dd3a8',
    glow: 'rgba(125, 211, 168, 0.14)',
  },
  cantina: {
    bg: '#1a1210',
    surface: '#241814',
    surfaceRaised: '#2c1e19',
    accent: '#e86f42',
    accentText: '#1a1210',
    accentGold: '#f0b443',
    accentSoft: 'rgba(232, 111, 66, 0.16)',
    accentBorder: 'rgba(232, 111, 66, 0.45)',
    border: 'rgba(254, 215, 170, 0.12)',
    text: '#faf3e8',
    textSecondary: 'rgba(250, 243, 232, 0.68)',
    textMuted: 'rgba(250, 243, 232, 0.44)',
    success: '#4ade80',
    glow: 'rgba(232, 111, 66, 0.15)',
  },
}

/**
 * All styles are strictly scoped under `.sf-root` so nothing leaks to the host page.
 * Logical properties are used throughout so LTR and RTL mirror cleanly.
 */
export const STOREFRONT_CSS = `
.sf-root {
  box-sizing: border-box;
  position: relative;
  width: 100%;
  background-color: var(--sf-bg);
  color: var(--sf-text);
  font-family: var(--sf-font);
  -webkit-font-smoothing: antialiased;
  line-height: 1.45;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid var(--sf-border);
  text-align: start;
}
.sf-root *,
.sf-root *::before,
.sf-root *::after {
  box-sizing: border-box;
}
.sf-root button {
  font-family: inherit;
  cursor: pointer;
}
.sf-root button:focus-visible {
  outline: 2px solid var(--sf-accent);
  outline-offset: 2px;
}
.sf-mono {
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
  font-variant-numeric: tabular-nums;
}

/* Studio dark-background photo blend */
.sf-photo-blend {
  mix-blend-mode: lighten;
  mask-image: radial-gradient(circle at 50% 50%, #000 38%, rgba(0, 0, 0, 0.85) 52%, transparent 74%);
  -webkit-mask-image: radial-gradient(circle at 50% 50%, #000 38%, rgba(0, 0, 0, 0.85) 52%, transparent 74%);
  user-select: none;
  pointer-events: none;
}

/* Header */
.sf-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 16px;
  padding-block: 16px 12px;
  padding-inline: 22px;
  border-bottom: 1px solid var(--sf-border);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.025) 0%, transparent 100%);
}
.sf-root[data-compact="true"] .sf-header {
  padding-block: 12px 10px;
  padding-inline: 16px;
}
.sf-brand-wrap {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.sf-brand-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.sf-brand-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: var(--sf-accent);
  box-shadow: 0 0 12px var(--sf-accent);
  flex: none;
}
.sf-brand {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--sf-text);
  margin: 0;
}
.sf-root[data-compact="true"] .sf-brand {
  font-size: 16px;
}
.sf-tagline {
  font-size: 12px;
  color: var(--sf-text-muted);
  margin: 0;
}
.sf-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.sf-pill-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding-inline: 12px;
  border-radius: 999px;
  border: 1px solid var(--sf-border);
  background: rgba(255, 255, 255, 0.04);
  color: var(--sf-text-secondary);
  font-size: 12px;
  font-weight: 500;
  transition: border-color 0.16s ease, color 0.16s ease, background 0.16s ease;
}
.sf-pill-btn:hover {
  border-color: var(--sf-accent-border);
  color: var(--sf-text);
  background: rgba(255, 255, 255, 0.08);
}
.sf-cart-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding-inline: 12px;
  border-radius: 999px;
  border: 1px solid var(--sf-accent-border);
  background: var(--sf-accent-soft);
  color: var(--sf-accent);
  font-size: 12px;
  font-weight: 600;
}

/* Hero */
.sf-hero {
  padding-block: 24px 18px;
  padding-inline: 22px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.sf-root[data-compact="true"] .sf-hero {
  padding-block: 16px 12px;
  padding-inline: 16px;
}
.sf-greeting {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding-block: 3px;
  padding-inline: 11px;
  border-radius: 999px;
  border: 1px solid var(--sf-accent-border);
  background: var(--sf-accent-soft);
  color: var(--sf-accent-gold);
  font-size: 11.5px;
  font-weight: 600;
}
.sf-hero-title {
  margin: 0;
  font-size: clamp(24px, 3.6vw, 38px);
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 1.15;
  color: var(--sf-text);
  max-width: 680px;
}
.sf-root[data-compact="true"] .sf-hero-title {
  font-size: 21px;
}
.sf-hero-sub {
  margin: 0;
  font-size: 14px;
  color: var(--sf-text-secondary);
  max-width: 540px;
}
.sf-root[data-compact="true"] .sf-hero-sub {
  font-size: 12.5px;
}

/* Main workspace layout */
.sf-body {
  padding-block: 4px 24px;
  padding-inline: 22px;
}
.sf-root[data-compact="true"] .sf-body {
  padding-block: 4px 18px;
  padding-inline: 14px;
}
.sf-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 20px;
  align-items: start;
}
.sf-root[data-compact="true"] .sf-layout {
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}
@media (max-width: 920px) {
  .sf-layout {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* Product grids */
.sf-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.sf-root[data-compact="true"] .sf-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.sf-root[data-mobile="true"] .sf-grid {
  grid-template-columns: minmax(0, 1fr);
}
@media (max-width: 520px) {
  .sf-grid,
  .sf-root[data-compact="true"] .sf-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* Product card */
.sf-card {
  position: relative;
  display: flex;
  flex-direction: column;
  border-radius: 18px;
  border: 1px solid var(--sf-border);
  background: var(--sf-surface);
  padding: 14px;
  transition: border-color 0.18s ease, background 0.18s ease, transform 0.18s ease;
}
.sf-root[data-compact="true"] .sf-card {
  padding: 11px;
  border-radius: 15px;
}
.sf-card:hover {
  border-color: var(--sf-accent-border);
  background: var(--sf-surface-raised);
}
.sf-card-dimmed {
  opacity: 0.48;
  filter: grayscale(35%);
  border-color: rgba(239, 68, 68, 0.25);
}
.sf-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 6px;
}
.sf-hype-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding-block: 2px;
  padding-inline: 8px;
  border-radius: 999px;
  border: 1px solid var(--sf-accent-border);
  background: var(--sf-accent-soft);
  color: var(--sf-accent);
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}
.sf-star-btn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding-block: 2px;
  padding-inline: 7px;
  border-radius: 999px;
  border: 1px solid var(--sf-border);
  background: rgba(0, 0, 0, 0.35);
  color: var(--sf-text);
  font-size: 10.5px;
  font-weight: 600;
  flex: none;
  transition: border-color 0.16s ease, color 0.16s ease;
}
.sf-star-btn:hover {
  border-color: var(--sf-accent);
  color: var(--sf-accent);
}
.sf-photo-box {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 132px;
  margin-bottom: 8px;
}
.sf-root[data-compact="true"] .sf-photo-box {
  height: 104px;
}
.sf-photo-box img {
  max-height: 100%;
  max-width: 100%;
  object-fit: contain;
  transition: transform 0.25s ease;
}
.sf-card:hover .sf-photo-box img {
  transform: scale(1.04);
}
.sf-temp-badge {
  position: absolute;
  bottom: 4px;
  inset-inline-end: 4px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding-block: 2px;
  padding-inline: 8px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 600;
  border: 1px solid;
}
.sf-temp-iced {
  border-color: rgba(125, 211, 252, 0.35);
  background: rgba(8, 47, 73, 0.78);
  color: #bae6fd;
}
.sf-temp-hot {
  border-color: rgba(252, 211, 77, 0.35);
  background: rgba(69, 26, 3, 0.78);
  color: #fde68a;
}

.sf-card-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.sf-card-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--sf-text);
  letter-spacing: -0.01em;
}
.sf-root[data-compact="true"] .sf-card-title {
  font-size: 13.5px;
}
.sf-price {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--sf-accent-gold);
  white-space: nowrap;
}
.sf-card-desc {
  margin: 4px 0 10px;
  font-size: 12px;
  color: var(--sf-text-secondary);
  line-height: 1.4;
}
.sf-root[data-compact="true"] .sf-card-desc {
  font-size: 11px;
  margin-bottom: 8px;
}

/* Customizer controls */
.sf-controls {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 10px;
}
.sf-control-row {
  display: flex;
  align-items: center;
  gap: 6px;
}
.sf-control-label {
  width: 52px;
  flex: none;
  font-size: 10.5px;
  color: var(--sf-text-muted);
  font-weight: 500;
}
.sf-root[data-compact="true"] .sf-control-label {
  width: 44px;
  font-size: 10px;
}
.sf-seg {
  display: flex;
  flex: 1;
  gap: 2px;
  padding: 2px;
  border-radius: 999px;
  border: 1px solid var(--sf-border);
  background: rgba(0, 0, 0, 0.26);
  min-width: 0;
}
.sf-seg-btn {
  flex: 1;
  min-width: 0;
  border: 0;
  border-radius: 999px;
  padding-block: 4px;
  padding-inline: 4px;
  background: transparent;
  color: var(--sf-text-muted);
  font-size: 10.5px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: background 0.14s ease, color 0.14s ease;
}
.sf-seg-btn:hover {
  color: var(--sf-text);
}
.sf-seg-btn[aria-pressed="true"] {
  background: var(--sf-accent);
  color: var(--sf-accent-text);
  font-weight: 600;
}
.sf-root[data-compact="true"] .sf-seg-btn {
  font-size: 9.5px;
  padding-block: 3px;
}

/* Chips (toppings & dietary tags) */
.sf-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 10px;
}
.sf-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding-block: 2.5px;
  padding-inline: 8px;
  border-radius: 999px;
  border: 1px solid var(--sf-border);
  background: transparent;
  color: var(--sf-text-muted);
  font-size: 10.5px;
  font-weight: 500;
  transition: border-color 0.14s ease, background 0.14s ease, color 0.14s ease;
}
.sf-chip:hover {
  border-color: var(--sf-accent-border);
  color: var(--sf-text);
}
.sf-chip[aria-pressed="true"] {
  border-color: var(--sf-accent-border);
  background: var(--sf-accent-soft);
  color: var(--sf-text);
}
.sf-chip-off {
  text-decoration: line-through;
  opacity: 0.65;
}
.sf-tag-safe {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding-block: 2px;
  padding-inline: 7px;
  border-radius: 999px;
  border: 1px solid rgba(74, 222, 128, 0.28);
  background: rgba(74, 222, 128, 0.12);
  color: #4ade80;
  font-size: 10px;
  font-weight: 600;
}
.sf-tag-warn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding-block: 2px;
  padding-inline: 7px;
  border-radius: 999px;
  border: 1px solid rgba(248, 113, 113, 0.35);
  background: rgba(239, 68, 68, 0.18);
  color: #fecaca;
  font-size: 10px;
  font-weight: 600;
}
.sf-tag-neutral {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding-block: 2px;
  padding-inline: 7px;
  border-radius: 999px;
  border: 1px solid var(--sf-border);
  background: rgba(255, 255, 255, 0.04);
  color: var(--sf-text-secondary);
  font-size: 10px;
  font-weight: 500;
}

/* Primary Add button */
.sf-card-footer {
  margin-top: auto;
  display: flex;
  align-items: center;
  gap: 6px;
  padding-top: 8px;
  border-top: 1px solid var(--sf-border);
}
.sf-add-btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  padding-inline: 12px;
  border-radius: 999px;
  border: 0;
  background: var(--sf-accent);
  color: var(--sf-accent-text);
  font-size: 12px;
  font-weight: 600;
  transition: opacity 0.15s ease, transform 0.12s ease;
}
.sf-add-btn:hover {
  opacity: 0.92;
}
.sf-add-btn:active {
  transform: scale(0.98);
}
.sf-add-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.sf-secondary-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 34px;
  padding-inline: 11px;
  border-radius: 999px;
  border: 1px solid var(--sf-border);
  background: rgba(255, 255, 255, 0.04);
  color: var(--sf-text-secondary);
  font-size: 11.5px;
  font-weight: 500;
  transition: border-color 0.15s ease, color 0.15s ease;
}
.sf-secondary-btn:hover {
  border-color: var(--sf-accent-border);
  color: var(--sf-text);
}

/* Sides & Drinks strips (Burgers) */
.sf-section-label {
  margin: 18px 0 8px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--sf-accent-gold);
}
.sf-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.sf-mini-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding-block: 5px;
  padding-inline: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--sf-border);
  background: var(--sf-surface);
  color: var(--sf-text);
  font-size: 12px;
  font-weight: 500;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.sf-mini-pill:hover {
  border-color: var(--sf-accent-border);
  background: var(--sf-surface-raised);
}
.sf-mini-thumb {
  width: 26px;
  height: 26px;
  border-radius: 999px;
  object-fit: cover;
  flex: none;
}

/* Dietary filter bar (Cantina) */
.sf-filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid var(--sf-border);
  background: rgba(0, 0, 0, 0.22);
}
.sf-filter-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--sf-text-muted);
  margin-inline-end: 4px;
}

/* Order Summary Panel */
.sf-order-panel {
  border-radius: 18px;
  border: 1px solid var(--sf-border);
  background: var(--sf-surface);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.sf-root[data-compact="false"] .sf-order-panel {
  position: sticky;
  top: 16px;
}
.sf-order-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.sf-order-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--sf-text);
  display: inline-flex;
  align-items: center;
  gap: 7px;
}
.sf-order-empty {
  padding-block: 20px;
  text-align: center;
  font-size: 12.5px;
  color: var(--sf-text-muted);
  border-block: 1px dashed var(--sf-border);
}
.sf-order-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-block: 1px solid var(--sf-border);
  padding-block: 12px;
}
.sf-order-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.sf-order-thumb {
  width: 40px;
  height: 40px;
  object-fit: contain;
  flex: none;
}
.sf-order-info {
  flex: 1;
  min-width: 0;
}
.sf-order-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--sf-text);
}
.sf-order-sub {
  font-size: 11px;
  color: var(--sf-text-muted);
  margin-top: 2px;
}
.sf-order-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  flex: none;
}
.sf-stepper {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 4px;
  border-radius: 999px;
  border: 1px solid var(--sf-border);
  background: rgba(0, 0, 0, 0.25);
}
.sf-step-btn {
  width: 22px;
  height: 22px;
  border-radius: 999px;
  border: 0;
  background: transparent;
  color: var(--sf-text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}
.sf-step-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--sf-text);
}
.sf-step-qty {
  min-width: 18px;
  text-align: center;
  font-size: 12px;
  font-weight: 600;
  color: var(--sf-text);
}
.sf-totals {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12.5px;
}
.sf-total-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  color: var(--sf-text-secondary);
}
.sf-total-grand {
  font-size: 15px;
  font-weight: 600;
  color: var(--sf-text);
  padding-top: 6px;
  border-top: 1px solid var(--sf-border);
}
.sf-total-grand .sf-price {
  font-size: 17px;
}
.sf-checkout-btn {
  width: 100%;
  height: 42px;
  border-radius: 999px;
  border: 0;
  background: var(--sf-accent);
  color: var(--sf-accent-text);
  font-size: 13.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: opacity 0.15s ease;
}
.sf-checkout-btn:hover {
  opacity: 0.92;
}
.sf-checkout-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

/* Tip & Confirmed Cards */
.sf-stage-card {
  max-width: 480px;
  margin-inline: auto;
  border-radius: 22px;
  border: 1px solid var(--sf-accent-border);
  background: var(--sf-surface);
  padding: 24px;
  box-shadow: 0 20px 56px rgba(0, 0, 0, 0.45);
}
.sf-tip-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-block: 18px;
}
.sf-tip-btn {
  border-radius: 16px;
  border: 1px solid var(--sf-border);
  background: rgba(0, 0, 0, 0.24);
  padding: 14px 10px;
  text-align: center;
  color: var(--sf-text);
  transition: border-color 0.16s ease, background 0.16s ease;
}
.sf-tip-btn:hover,
.sf-tip-btn[data-featured="true"] {
  border-color: var(--sf-accent-border);
  background: var(--sf-accent-soft);
}
.sf-confirm-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}
.sf-confirm-icon {
  width: 42px;
  height: 42px;
  border-radius: 999px;
  background: rgba(74, 222, 128, 0.16);
  color: var(--sf-success);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

/* Customer Buzz / Reviews Strip */
.sf-buzz-wrap {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--sf-border);
}
.sf-buzz-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.sf-root[data-compact="true"] .sf-buzz-grid,
.sf-root[data-mobile="true"] .sf-buzz-grid {
  grid-template-columns: minmax(0, 1fr);
}
@media (max-width: 720px) {
  .sf-buzz-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
.sf-buzz-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid var(--sf-border);
  background: rgba(255, 255, 255, 0.025);
  text-align: start;
  color: var(--sf-text);
  transition: border-color 0.15s ease, background 0.15s ease;
}
button.sf-buzz-card:hover {
  border-color: var(--sf-accent-border);
  background: rgba(255, 255, 255, 0.05);
}
.sf-buzz-quote {
  margin: 0;
  font-size: 12px;
  font-style: italic;
  color: var(--sf-text-secondary);
  line-height: 1.45;
}
.sf-buzz-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  color: var(--sf-text-muted);
}

/* Modal Backdrop & Dialog (scoped inside .sf-root or fixed overlay) */
.sf-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.72);
  backdrop-filter: blur(5px);
}
.sf-modal {
  width: 100%;
  max-width: 520px;
  max-height: 86vh;
  overflow-y: auto;
  border-radius: 22px;
  border: 1px solid var(--sf-accent-border);
  background: var(--sf-surface);
  color: var(--sf-text);
  padding: 20px;
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.7);
  text-align: start;
}
.sf-modal-head {
  display: flex;
  align-items: center;
  gap: 14px;
}
.sf-close-btn {
  width: 32px;
  height: 32px;
  border-radius: 999px;
  border: 1px solid var(--sf-border);
  background: rgba(255, 255, 255, 0.06);
  color: var(--sf-text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.sf-close-btn:hover {
  color: var(--sf-text);
  background: rgba(255, 255, 255, 0.12);
}
.sf-stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-block: 14px;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid var(--sf-border);
  background: rgba(0, 0, 0, 0.25);
  text-align: center;
}
.sf-ing-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 10px;
}
.sf-root[data-mobile="true"] .sf-ing-grid {
  grid-template-columns: minmax(0, 1fr);
}
@media (max-width: 480px) {
  .sf-ing-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
.sf-ing-tile {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  border-radius: 12px;
  border: 1px solid var(--sf-border);
  background: rgba(0, 0, 0, 0.24);
}
.sf-ing-tile-alert {
  border-color: rgba(248, 113, 113, 0.4);
  background: rgba(239, 68, 68, 0.12);
}
.sf-root[data-kiosk=true]{
  color-scheme:dark;container-type:inline-size;overflow:auto;flex:1;min-height:0;
}
.sf-dock{position:sticky;bottom:0;z-index:3}
.sf-rating{color:var(--sf-accent-gold);font-size:12px;font-variant-numeric:tabular-nums}
.sf-voice{display:flex;align-items:center;gap:12px;background:#281e19;border-top:1px solid var(--sf-border);padding:10px 16px;box-shadow:0 -6px 26px #10090440}
.sf-voice>div{flex:1;min-width:0}
.sf-voice output{display:block;overflow-wrap:anywhere;font-size:14px}
.sf-voice>span{font-variant-numeric:tabular-nums;font-size:12px;color:var(--sf-text-secondary)}
.sf-voice input{width:100%;border:1px solid var(--sf-accent);border-radius:10px;background:#18110e;padding:8px;color:white;font-size:16px}
.sf-voice button{color:inherit;display:flex;align-items:center;justify-content:center;background:transparent;border:1px solid var(--sf-border);min-width:40px;height:40px;border-radius:24px}
.sf-voice .sf-mic{gap:3px;background:var(--sf-accent);width:48px;height:48px;color:#211713}
.sf-mic i{height:10px;width:3px;background:currentColor;border-radius:3px;animation:sf-wave 1s ease-in-out infinite alternate}
.sf-mic i:nth-child(even){height:18px;animation-delay:-.6s}
.sf-mic i:nth-child(3){height:26px;animation-delay:-.3s}
@keyframes sf-wave{to{transform:scaleY(.45)}}
@container(max-width:960px){.sf-layout{grid-template-columns:minmax(0,1fr)}}
@container(max-width:640px){.sf-grid,.sf-buzz-grid{grid-template-columns:minmax(0,1fr)}.sf-body{padding-inline:12px}.sf-voice{padding:8px;gap:6px}}
`
