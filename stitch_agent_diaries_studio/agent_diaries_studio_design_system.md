---
name: "Obsidian Studio — Agent Diaries Design System"
description: "Dark-first creative production workspace with deep charcoal surfaces, refined violet accents, and precision editorial typography."
---

## Overview

**Obsidian Studio** is the visual language for **Agent Diaries Studio**, an AI filmmaking and creative production platform. Designed for independent filmmakers, YouTube and short-form creators, and storytellers, the interface feels like a precision non-linear editing suite and creative studio rather than a generic AI dashboard.

The aesthetic is **dark-first minimalism** with **tonal charcoal layering** and **restrained violet accents**. Surfaces step subtly from obsidian canvas (`#100D16`) through layered charcoal containers (`#1D1A24` to `#2C2833`) so generated imagery, storyboards, and character portraits command full visual attention without halation or neon clutter.

## Colors

The palette anchors on an electric editorial violet (`#7C3AED`) paired with deep violet-tinted charcoal neutrals. Primary actions and active states use high-contrast violet containers (`primary-container: #7C3AED` with `#EDE0FF` text) or luminous lavender (`#D2BBFF`) on dark surfaces. Semantic status tokens (`success`, `warning`, `error`) are reserved strictly for generation states, continuity alerts, and budget thresholds.

```yaml
colors:
  success: "#34D399"
  on-success: "#052E16"
  warning: "#FBBF24"
  on-warning: "#451A03"
  light:
    primary: "#630ED4"
    on-primary: "#FFFFFF"
    primary-container: "#7C3AED"
    on-primary-container: "#EDE0FF"
    secondary: "#6A4FA0"
    on-secondary: "#FFFFFF"
    secondary-container: "#C4A7FF"
    on-secondary-container: "#523787"
    tertiary: "#7D3D00"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#A15100"
    on-tertiary-container: "#FFE0CD"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FEF7FF"
    on-background: "#1D1A24"
    surface: "#FEF7FF"
    surface-dim: "#DFD7E6"
    surface-bright: "#FEF7FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F9F1FF"
    surface-container: "#F3EBFA"
    surface-container-high: "#EDE5F4"
    surface-container-highest: "#E8DFEE"
    on-surface: "#1D1A24"
    surface-variant: "#E9DEF4"
    on-surface-variant: "#4A4455"
    outline: "#7B7487"
    outline-variant: "#CCC3D8"
    inverse-surface: "#332F39"
    inverse-on-surface: "#F6EEFC"
    inverse-primary: "#D2BBFF"
  dark:
    primary: "#D2BBFF"
    on-primary: "#3F008E"
    primary-container: "#7C3AED"
    on-primary-container: "#EDE0FF"
    secondary: "#D2BBFF"
    on-secondary: "#3B1E6F"
    secondary-container: "#523787"
    on-secondary-container: "#C3A6FF"
    tertiary: "#FFB784"
    on-tertiary: "#4F2500"
    tertiary-container: "#A15100"
    on-tertiary-container: "#FFE0CD"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#15121B"
    on-background: "#E8DFEE"
    surface: "#15121B"
    surface-dim: "#15121B"
    surface-bright: "#3C3742"
    surface-container-lowest: "#100D16"
    surface-container-low: "#1D1A24"
    surface-container: "#221E28"
    surface-container-high: "#2C2833"
    surface-container-highest: "#37333E"
    on-surface: "#E8DFEE"
    surface-variant: "#4A4455"
    on-surface-variant: "#CCC3D8"
    outline: "#958DA1"
    outline-variant: "#4A4455"
    inverse-surface: "#E8DFEE"
    inverse-on-surface: "#332F39"
    inverse-primary: "#732EE4"
```

## Typography

A three-role typographic hierarchy balances studio authority with long-form script legibility:
- **Headline (`Mona Sans`):** Tightly tracked grotesque display for project titles, module headers, and scene headings.
- **Body (`Commissioner`):** Clean humanist sans with open counters for story drafts, character profiles, and directorial notes.
- **Mono (`Reddit Mono`):** Tabular precision for scene durations, timecodes, token/cost estimates, and character IDs.

```yaml
typography:
  display-lg:
    fontFamily: "Mona Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Mona Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Mona Sans"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Mona Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Mona Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Commissioner"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 23px
    letterSpacing: 0px
  body-md:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Mona Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Mona Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Reddit Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Reddit Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop screens use a persistent left studio rail (`248px` wide) paired with a fluid workspace canvas (`max-w-[1440px]`) and a 12-column CSS Grid for cards, storyboards, and split director panes. Spacing follows a strict `4px` / `8px` base rhythm. Below `lg`, the navigation rail collapses into a drawer and multi-column splits stack cleanly.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 28px
```

## Elevation & Depth

Hierarchy is established through **tonal surface stepping** and **hairline `outline-variant` borders** (`1px`), never heavy drop shadows or glowing neon blurs.
- Base canvas: `surface-container-lowest` (`#100D16`) / `surface` (`#15121B`).
- Primary panels & cards: `surface-container-low` (`#1D1A24`) or `surface-container` (`#221E28`) with subtle `border-dark-outline-variant/60`.
- Elevated popovers, active cards, and input wells: `surface-container-high` (`#2C2833`) and `surface-container-highest` (`#37333E`).

## Shapes

Precision studio geometry with controlled, consistent corner radii: `8px` for inputs and buttons, `12px` for cards and storyboard tiles, `16px` for major workspace panels, and `9999px` for status pills and avatars.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and functional, mirroring professional NLE software. Button and tab feedback resolves in `100ms`; panel transitions decelerate smoothly in `200ms`. Nothing loops or pulses unless representing an active live generation job.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, calm, and studio-grade. Never hype-driven ("Unleash magic", "Reimagine").
- **Capitalisation:** Sentence case for headings, buttons, and navigation items; uppercase only for compact `11px` mono/status tags when appropriate.
- **Action Labels:** Outcome-oriented verb phrases (`Create New Project`, `Generate Scene Breakdown`, `Add Character`).
- **Numbers & Cost:** All durations (`02:14`), scene counts (`8 scenes`), and USD budgets (`$14.20 / $25.00`) use `tabular-nums` and `Reddit Mono` where scanned as telemetry.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`

## Do's and Don'ts

- **Do** pair dark surfaces (`bg-dark-surface-container`) with `text-dark-on-surface` and `text-dark-on-surface-variant`.
- **Do** keep violet accents (`bg-dark-primary-container`, `text-dark-primary`) focused on primary CTAs, active nav items, and selected states.
- **Don't** use pure `#000000` backgrounds, neon glow blobs, `backdrop-blur` glassmorphism, or gradient text headings.
- **Don't** fabricate fake percentage progress bars for AI video jobs.
