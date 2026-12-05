---
name: "Pádel Iglesia — Warm Solar Club"
description: "A welcoming, sunlit geometric design system pairing golden-yellow club energy with crisp white surfaces for a parish padel community web-app."
---

## Overview

Pádel Iglesia is a community-first padel web-app rooted in parish hospitality and active sport. The visual language pairs a bright, sunlit golden-yellow brand identity with clean, high-contrast white cards set against a cool slate-blue canvas backdrop. Bold geometric display typography establishes clarity and warmth, while generous whitespace keeps the focus on a single, effortless Google Sign-In action.

## Colors

The palette anchors on the club's signature golden yellow (`primary-container: "#F5B800"`) for brand energy, paired with deep warm bronze (`primary: "#795900"`) for accessible interactive states and crisp white (`surface-container-lowest: "#FFFFFF"`) for elevated cards. A cool slate-blue outer backdrop (`canvas-backdrop: "#E3EAF0"`) frames the warm golden card with balanced contrast.

```yaml
colors:
  brand-gold: "#F5B800"
  brand-amber: "#D9A300"
  brand-espresso: "#261A00"
  canvas-backdrop: "#E3EAF0"
  canvas-backdrop-shape: "#D5DFE8"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  light:
    primary: "#795900"
    on-primary: "#FFFFFF"
    primary-container: "#F5B800"
    on-primary-container: "#261A00"
    secondary: "#745B20"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFEFD4"
    on-secondary-container: "#402D00"
    tertiary: "#006782"
    on-tertiary: "#FFFFFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    background: "#E3EAF0"
    on-background: "#201B11"
    surface: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FFF8EC"
    surface-container: "#FFEFD4"
    surface-container-high: "#F8ECDC"
    on-surface: "#201B11"
    on-surface-variant: "#4F4632"
    outline: "#827660"
    outline-variant: "#D4C5AC"
  dark:
    primary: "#FFD98B"
    on-primary: "#402D00"
    primary-container: "#F5B800"
    on-primary-container: "#261A00"
    secondary: "#E4C27D"
    on-secondary: "#402D00"
    secondary-container: "#5D450C"
    on-secondary-container: "#FFEFD4"
    tertiary: "#AEE6FF"
    on-tertiary: "#003545"
    error: "#FFB4AB"
    on-error: "#690005"
    background: "#181309"
    on-background: "#ECE1D0"
    surface: "#201B11"
    surface-container-lowest: "#120E05"
    surface-container-low: "#241F15"
    surface-container: "#2F291E"
    surface-container-high: "#3A3429"
    on-surface: "#ECE1D0"
    on-surface-variant: "#D4C5AC"
    outline: "#9C8F78"
    outline-variant: "#4F4632"
```

## Typography

**Wix Madefor Display** brings crisp geometric confidence to headings and brand titles, while **Instrument Sans** delivers clean, open legibility for supporting copy, badges, and button labels. **Red Hat Mono** is reserved for match codes or court timestamps.

```yaml
typography:
  display-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 40px
    fontWeight: 800
    lineHeight: 46px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Wix Madefor Display"
    fontSize: 30px
    fontWeight: 800
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop auth and primary views center an elevated split-panel card (`max-w-5xl`) within a full-bleed viewport (`min-h-screen`), collapsing cleanly to a single stacked column on mobile. A strict 8px spacing scale governs padding and gaps.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **Ambient shadows** and clean surface contrast: the main split card floats over the cool slate-blue backdrop with a soft diffused shadow, while the primary Google Sign-In action sits inside a warm golden-tinted highlight zone with a crisp tactile border and subtle hover lift.

## Shapes

Friendly, approachable geometry: large pill radii (`full`) for primary action buttons and badges, paired with generous `xl` (`24px`) corners on the outer split card and organic curved SVG wave dividers between illustration and action panels.

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel crisp and welcoming. Button hovers lift gently with a 150ms ease-out transition, and focus rings appear immediately.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, clear, and community-oriented in Spanish. Direct and inviting without corporate jargon.
- **Capitalisation:** Sentence case for subtitles and helper text; bold uppercase or title case for primary welcome headings.
- **Action labels:** Clear verb-led actions such as "Continuar con Google".

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
