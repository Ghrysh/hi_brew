# hibrew — Coffee & Cuisine (Interactive Web Prototype)

Interactive company profile, **QR table digital ordering**, and **online table reservation** prototype tailored specifically to **Hi Brew Coffee & Cuisine** (`@hi.brewcoffee`, Jl. Boscha No. 43, Bandung).

> **Brand Essence**: *"Since 2018, at the foot of Boscha, Hi Brew started as a coffee shop — and became a second home. Hello comfort, welcome home."*

---

## 1. Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173` (or simulate scanning a QR code at a specific table with `?table=05`, e.g. `http://localhost:5173/?table=05`).

To build for production:

```bash
npm run build
npm run preview
```

---

## 2. How to Demo This Prototype to Hi Brew

1. **Company Profile & Cozy Animated Hero**:
   - Showcase the interactive **Cozy Cafe Mood Deck** (*Signature Brew*, *Morning Pour*, *Comfort Table*) with smooth Framer Motion transitions, scroll parallax, and the authentic **Dancing Rose Black** display font (`public/fonts/dancing-rose-black.otf/.ttf`) used across Hi Brew's menus and signage.
   - Show the **Our Story** section crafted directly from Hi Brew's actual story (*"Anak Rumahan"*, Est. 2018), exact brand palette (`#6E7854` Olive Sage, `#3A291A` Espresso Roast, `#F7F4ED` Porcelain Cream), and stretching black cat mascot.
2. **QR Table Self-Ordering (Replaces Linktree -> PDF -> Cashier / Bell)**:
   - Click the **Table `07`** badge in the top navbar to simulate scanning a QR code on any table (`01`–`12`).
   - Browse the full categorized menu (42 real photos extracted directly from Hi Brew's PDF menus + authentic prices and descriptions).
   - Tap a customizable drink (e.g. *Tiramisu Coffee* or *Curated Matcha*) to choose **Hot/Iced**, **Oat/Coconut Milk (+Rp 10.000)**, **Sweetness**, and **Barista Notes**.
   - Open the Order Drawer, submit via **QRIS / GoPay / Pay at Cashier**, and show the **Live Kitchen Progress** tracker.
3. **Staff / POS Preview (Live Sync Demo)**:
   - Click **Staff View** in the navbar (or *"Demo: Update Status from Staff View"* inside the order tracker).
   - Advance an order from `New Order` → `Preparing` → `Ready` → `Served` and watch the customer tracker update immediately.
4. **Online Table Reservation (Replaces Manual Admin Chat)**:
   - Scroll to **Reserve Your Favorite Corner at Boscha**.
   - Pick a seating zone (*Indoor Cozy AC*, *Outdoor Boscha Garden*, *Slow Bar Counter*, *Communal Work Table*), select date/time/party size, and get an instant confirmation with a **Booking Code (`RSV-XXXX`)** and copyable summary. It immediately appears under **Staff View → Reservations**.

---

## 3. Architecture & File Map (For Next AI / Developer)

```text
hi_brew/
├── public/
│   ├── fonts/                 # Custom Dancing Rose Black (.otf / .ttf) brand display font
│   └── images/menu/           # 42 optimized WebP photos extracted from Hi Brew PDF menus
├── src/
│   ├── components/
│   │   ├── BrandMark.tsx          # Hi Brew Dancing Rose wordmark, stretching cat & peeking eyes SVGs
│   │   ├── Navbar.tsx             # Sticky nav, QR table simulator, Staff View trigger, Order Bag
│   │   ├── HeroSection.tsx        # Cozy animated editorial hero, mood deck & marquee ribbon
│   │   ├── StorySection.tsx       # Olive brand card ("Anak Rumahan") + animated photo mosaic
│   │   ├── MenuSection.tsx        # Searchable, filterable digital menu + floating cart bar
│   │   ├── ItemModal.tsx          # Drink/food customization modal (temp, milk, sweetness, notes)
│   │   ├── CartDrawer.tsx         # Checkout flow + Live Order Status Tracker
│   │   ├── ReservationSection.tsx # Zone-based online table booking + instant RSV code
│   │   ├── StaffDemoDrawer.tsx    # Kitchen/Barista order queue & reservation manager (demo)
│   │   └── LocationFooter.tsx     # Jl. Boscha No. 43 address, hours, WA RSVP & Instagram
│   ├── data/
│   │   └── menuData.ts            # Brand metadata, 9 categories, full menu catalog, zones & slots
│   ├── store/
│   │   └── useHiBrewStore.tsx     # React Context + localStorage persistence for orders/reservations
│   ├── utils/
│   │   └── format.ts              # IDR currency formatter, order/booking code generators
│   ├── types.ts                   # Shared TypeScript interfaces
│   ├── index.css                  # Tailwind v4 theme tokens & typography
│   └── App.tsx                    # Root layout composition
├── BAKERY MENU_update_agustus.pdf # Original Hi Brew Bakery PDF (reference)
├── DRINK MENU_update_NOV2026.pdf  # Original Hi Brew Drinks PDF (reference)
└── MAIN MENU_update_NOV2026.pdf   # Original Hi Brew Main Menu PDF (reference)
```

---

## 4. Brand Design Tokens

| Token | Hex | Source / Usage |
| :--- | :--- | :--- |
| `--color-cream` | `#F7F4ED` | Primary warm ceramic background |
| `--color-linen` | `#EFEAE0` | Secondary surface & subtle panels |
| `--color-olive` | `#6E7854` | Signature Hi Brew Olive Sage (Main Menu cover & plate rim) |
| `--color-olive-dark` | `#4F583A` | Accessible hover / active olive state |
| `--color-espresso` | `#3A291A` | Deep Roast Brown (Drinks Menu cover & kraft cups) |
| `--color-espresso-deep` | `#22170E` | Footer & high-contrast dark buttons |
| `--color-ink` | `#1A1714` | Primary typography & stretching cat silhouette |

Typography:
- **Brand / Display**: `Dancing Rose` (`dancing-rose-black.otf` / `.ttf` — custom local font)
- **Headings**: `Bricolage Grotesque` (bold)
- **Editorial Accent**: `Instrument Serif` (italic)
- **Body**: `DM Sans`
- **Prices / Table & Order IDs**: `JetBrains Mono` (`tabular-nums`)

---

## 5. Handoff Roadmap for Production (Next AI Instructions)

If continuing from this prototype into production:
1. **POS & Backend Integration**: Replace `localStorage` in `src/store/useHiBrewStore.tsx` with a real backend (e.g. Supabase / Firebase / Hi Brew's existing POS webhook such as Moka / ESB / Olsera).
2. **Real-Time Order Updates**: Subscribe the customer's Live Order Tracker in `CartDrawer.tsx` to WebSockets / Supabase Realtime so kitchen status updates push automatically across devices.
3. **Dynamic QRIS Payment**: Connect `paymentMethod === 'QRIS'` in `CartDrawer.tsx` to Midtrans or Xendit QRIS API to generate real scannable QR codes and auto-confirm payment webhooks.
4. **WhatsApp Reservation Notifications**: Trigger an automated WhatsApp confirmation message (via Fonnte / Twilio / Official WABA) when `createReservation` succeeds in `ReservationSection.tsx`.
5. **Menu Expansion & Admin CRUD**: Add any remaining seasonal items from `BAKERY MENU_update_agustus.pdf`, `DRINK MENU_update_NOV2026.pdf`, and `MAIN MENU_update_NOV2026.pdf`, and protect `StaffDemoDrawer` behind a staff PIN / dedicated `/admin` route.
6. **3D Asset Upgrade**: `HiBrewCup3D.tsx` currently uses procedural Three.js geometry for instant zero-network loading. If a bespoke `.glb` model of Hi Brew's actual cup/logo is created in Blender, compress it with `gltf-transform optimize --compress draco --texture-compress webp` per `.agents/skills/3d-web-experience/SKILL.md`.
