# Horilla MyHR-ERP: Tech Stack, Design Methodology & Theme Architecture Guide

This document provides a comprehensive technical overview of the architecture, design principles, theme engine, and design guidelines used in **Horilla MyHR-ERP**. Use this specification as a blueprint to adapt and replicate this system in new software applications.

---

## 1. Core Technology Stack

| Layer | Technology | Purpose & Usage in Architecture |
| :--- | :--- | :--- |
| **Backend Framework** | **Python 3.10+ / Django 4.2+** | Robust, scalable MVC/MVT web framework using Class-Based Views (CBVs), custom middleware, signals, and multi-company data isolation models. |
| **Frontend Rendering** | **Django Template Language (DTL)** | Modular HTML partials with template inheritance (`{% extends 'settings.html' %}`), custom template tags (`{% load i18n %}`), and context processors for global data injection. |
| **Dynamic AJAX / SPA** | **HTMX** | Lightweight declarative HTML attributes (`hx-get`, `hx-post`, `hx-target`, `hx-swap="outerHTML"`, `hx-indicator`, `hx-select-oob`) providing seamless single-page application interactivity without client-side heavy JavaScript bundles. |
| **Styling & CSS Engine** | **Tailwind CSS + Vanilla CSS** | Utility-first CSS framework (with arbitrary JIT values like `bg-[#f8fafc]`, `border-[#ebebeb]`) paired with centralized CSS custom properties (`:root { --primary-600: ... }`). |
| **UI Components** | **Horilla Theme System (`oh-` components)** | Custom atomic UI components (`.oh-btn`, `.oh-modal`, `.oh-table`, `.oh-badge`, `.oh-input`, `.oh-card`) with smooth micro-interactions. |
| **Rich Text Editor** | **Summernote WYSIWYG** | Integrated HTML rich-text editor configured to preserve raw HTML templates and dynamic placeholder insertion (`{{ employee_id }}`). |
| **Icons & Media** | **Ionicons 5+ & FontAwesome 6 Pro** | Scalable SVG icon systems (`<ion-icon name="create-outline">`, `<i class="fas fa-check">`) used for visual hierarchy. |

---

## 2. Design Methodology & User Experience (UX)

### A. Tokenized Color System
The application uses a 9-tier tonal palette scale for primary, secondary, and neutral colors stored dynamically per theme:
- **Primary Scale**: `primary-50` through `primary-900` (e.g., `primary-600` is the signature brand accent color).
- **Dark/Neutral Scale**: `dark-50` through `dark-600` (used for typography, surface backgrounds, borders, and shadows).
- **Secondary Scale**: `secondary-50` through `secondary-900` (used for secondary buttons, subtle pill backgrounds, and highlights).

### B. High-Contrast & Vibrant Visual Hierarchy
1. **Dynamic Brand Accent Highlight**: Key section headers, active navigation pills, and interactive call-to-actions (CTAs) leverage `color: var(--primary-600)` or `bg-primary-600` so the UI dynamically adapts when themes are switched.
2. **Card Grid Layouts**: Dashboard widgets and management settings use rounded cards (`rounded-lg border shadow-sm transition-all duration-300 hover:shadow-lg`) with distinct border hover highlights (`hover:border-primary-300`).
3. **Status & State Badging**: Pill badges (`.oh-badge`, `rounded-full text-white font-semibold shadow-sm`) provide immediate visual feedback for state indicators (`(Active)`, `Default Theme`, status indicators).

### C. Multi-Theme & Dark Mode Architecture
- **Root Mode Selector**: Toggling theme appends `class="dark"` to `<body>`.
- **CSS Variable Injection**: Primary colors remain reactive via CSS custom properties (`var(--primary-600)`).
- **Scoped Override Strategy**: Scoped `body.dark` selectors in `dark.css` override hardcoded surface colors (`bg-white` -> `#1b1b1b` / `#242424`, `border-[#ebebeb]` -> `#374151`, text `#1e293b` -> `#ffffff`).
- **Zero Red/Misleading Accent Rule in Dark Mode**: Dark mode strictly enforces pure white (`#ffffff`) or light gray (`#bbbbbb`) for main titles, breadcrumbs, accordion headers, and active tabs to maintain high contrast and eliminate jarring contrast errors.

---

## 3. Theme Engine Architecture

```mermaid
flowchart TD
    A[User / Company Session] -->|Request Page| B[CompanyTheme Middleware / Context Processor]
    B -->|Fetch Active Theme| C[(Database: HorillaColorTheme)]
    C -->|Expose Palette Data| D[Root Stylesheet: index.html]
    D -->|Inject CSS Variables| E[":root { --primary-600: #E54F38; ... }"]
    E --> F[Tailwind CSS & Custom UI Component Classes]
    F --> G[Dynamic HTMX Component Updates]
```

### Key Database Models (`horilla_theme/models.py`)
1. **`HorillaColorTheme`**: Defines color themes with color values for `primary_50` through `primary_900`, `secondary_50` to `900`, `dark_50` to `600`, theme description, and default flags (`is_default`).
2. **`CompanyTheme`**: Maps multi-tenant `Company` records to their selected `HorillaColorTheme` instance, allowing multi-company organizations to enforce individual branding.

### Theme Switching Mechanism
- When a user changes the theme, an HTMX `POST` request hits `ChangeThemeView`.
- Upon successful database update, HTMX triggers an out-of-band swap (`hx-target="#theme-cards-container"`) or dispatches `htmx:afterSwap` event to apply the updated CSS variables instantly without full page reloads.

---

## 4. Design Matrix & Guidelines for New Applications

When building a new software project following this design matrix, strictly observe the following principles:

### 1. Centralize All Design Tokens
Never hardcode hex colors directly inside component markup. Always expose tokens in a single `:root` block:
```css
:root {
  --primary-500: #F7C8C1;
  --primary-600: #E54F38;
  --primary-700: #ce4732;
  --bg-surface-light: #ffffff;
  --bg-surface-dark: #1b1b1b;
  --border-light: #e2e8f0;
  --border-dark: #374151;
}
```

### 2. Standardize Component Classes (`oh-` Pattern)
Create reusable atomic CSS components:
```css
.oh-btn--secondary {
  background-color: var(--primary-600);
  color: #ffffff;
  border-radius: 0.375rem;
  font-weight: 600;
  transition: all 0.2s ease-in-out;
}
.oh-btn--secondary:hover {
  filter: brightness(0.9);
}
```

### 3. Progressive Dynamic Interactivity with HTMX
Use HTMX for form submissions, dynamic filtering, modal loading, and live updates:
```html
<form
    hx-post="/theme/change/"
    hx-target="#cards-container"
    hx-swap="outerHTML"
    hx-trigger="click"
    class="cursor-pointer"
>
    <!-- Form Content -->
</form>
```

### 4. Dual-Theme Contrast Strategy
Ensure all card headers, table rows, modal popovers, and text elements remain legible:
- **Light Surfaces**: `#ffffff` background, `#1e293b` text, `#cbd5e1` borders.
- **Dark Surfaces**: `#1b1b1b` / `#242424` background, `#ffffff` headers, `#bbbbbb` subtext, `#374151` borders.
- **Card Titles**: Highlight in signature brand colors (`style="color: {{ theme.primary_600 }};"`) for immediate recognition.
