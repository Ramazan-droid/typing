# Keystroke - typing trainer (Next.js)

    npm install
    npm run dev      # http://localhost:2828
    npm run build && npm start

Firebase is not connected yet. Hook points:
- `lib/firebase.ts`  - init skeleton (commented)
- `lib/results.ts`   - `saveResult()` runs when a test finishes (no-op now)
- `app/page.tsx`     - TODO markers for the account menu and history link
- `.env.example`     - variables to fill in later
