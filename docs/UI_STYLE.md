# UI Theme Update

Online Banking uses a clean, neutral interface:

- White cards with restrained borders and shadows.
- Light blue surfaces with navy accents.
- Black/charcoal primary text and dark primary action buttons.
- White page cards and soft blue page backgrounds.
- Short hover, focus, and page-entry transitions.
- Reduced-motion preference is respected.

The root route opens the sign-in screen directly. The academic overview/feature-card landing page is no longer part of the entry flow. The modular React Router pages are wired into the Vite entry point. Customer, administrator, DFA, network-monitor, and banking routes are active.

MongoDB Atlas, JWT authentication, bcrypt password hashing, role-based access, transfer validation, and network monitoring remain part of the application. Database initialization creates indexes only and does not insert sample records.

The interface uses no bank branding. Currency is read from account records, and dates use the India locale/time zone.
