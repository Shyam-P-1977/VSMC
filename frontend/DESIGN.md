# VSCMS interface

## Brand and hierarchy

Deep Teal (#04403F and #065F5B) identifies workshops and anchors the navigation. Signal Yellow (#FFD60A) marks the primary action and selected map pin. Pair yellow with dark ink (#0F1B1B). The light teal tint (#D8F0EE) appears behind low-emphasis controls. Public pages alternate light surfaces with dark workshop photography and teal bands.

Inter is the UI family. Oswald is reserved for the automotive hero and selected display numerals. JetBrains Mono distinguishes registration plates, invoice numbers, times and IDs. Short headings and fluid sizes provide hierarchy without uppercase body copy.

## Tokens

`src/index.css` defines theme variables and `tailwind.config.js` exposes them to components. Use the base surface for the page, raised surfaces for cards and overlay surfaces for dialogs. Content, muted and subtle text have separate levels. Status pairs provide foreground and background colors for pending, accepted, assigned, in progress, awaiting parts, completed, cancelled and rejected states. Every status also has a text label.

The system includes control, panel and overlay radii, page gutters, spacing steps, focus rings and elevation. The dark theme uses its own surfaces, borders and status pairs. An explicit light or dark preference takes precedence over the operating system. The header provides the theme control.

## Navigation and workflows

Dashboard pages share the sticky header, role-specific sidebar, mobile navigation drawer, breadcrumbs and account controls. Command search opens with Ctrl/Cmd+K. Tables provide labeled record cards on narrow screens. Drawers and dialogs use native modal focus management. The component API is documented in `src/shared/ui/README.md`. The development gallery is available at `/design-system`.

Customers discover workshops in a synchronized map and list. Request browser location only after the customer selects **Use my location**. Distinguish a saved service location from a live device fix. Numbered pins identify workshops and shared pins reveal workshops with identical coordinates. Directions open in Google Maps. The interactive map uses the configured Google browser key or loads the Leaflet fallback on demand.

Booking uses vehicle and slot selection, diagnosis, and final review. A sticky appointment summary on wide screens mirrors the selected workshop, vehicle and time. The draft is scoped to the customer and center. Photos are selected again after a refresh. Workshop staff use the dispatch table to inspect an appointment, accept a slot, record a rejection reason or assign a mechanic.

## Accessibility, motion and delivery

Use visible field labels, textual status, a visible keyboard focus indicator and 44px action targets. Use semantic buttons for actions and links for navigation. Keep errors near the related control. Respect reduced motion through global CSS and Framer Motion's configuration. Give photographs an aspect ratio and reserve map space before loading its provider.

The Vite build splits routes and loads charts and the map on demand. Build and lint run from `frontend`. The browser review harness accepts a route, expected selector, viewport widths and an optional role fixture. Fixture screenshots verify presentation. The receipt Selenium test exercises the customer workflow with a seeded API.
