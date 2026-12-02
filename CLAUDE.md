# Frontend & UI Engineering Standards

- **Required skills for any UI work in this folder:** Before building or restyling anything, load `frontend-design:frontend-design` and `anthropic-skills:ui-ux-pro-max`, and use them to enhance the web UI. Use Lenis (already wired in via CDN in `index.html` / `script.js`) for smooth scrolling on new pages, with reduced-motion support kept on.

- **Tech Stack:** Use semantic HTML5, Tailwind CSS (via CDN for rapid prototypes or local config), and Lucide icons (`lucide` / `lucide-react`) for crisp iconography.
- **Visual Polish:**
  - Use subtle `1px` borders (`border-white/10` on dark or `border-slate-200/80` on light) instead of heavy drop shadows.
  - Add smooth micro-interactions (`transition-all duration-200 ease-out`) on buttons, cards, and inputs.
  - Enforce responsive grids (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`) so nothing breaks on mobile.
- **Code Hygiene:** Keep animations hardware-accelerated (`transform`, `opacity`), ensure WCAG AA color contrast, and verify zero console errors before finishing.
