<p align="center">
  <img src="public/images/og.jpg" alt="Miravatech: website, aplikasi mobile, dan server" width="100%">
</p>

<p align="center">
  <b>Miravatech</b> · Website, mobile app, and server services by a professional team<br>
  <sub>未来をつくる。 · building the future</sub>
</p>

<p align="center">
  <a href="https://founder.miravatech.dev"><img alt="Founder: Yushika" src="https://img.shields.io/badge/founder-Yushika-2c3a8f?style=flat-square&labelColor=161616"></a>
  <a href="https://cofounder.miravatech.dev"><img alt="Cofounder: Lumiva" src="https://img.shields.io/badge/cofounder-Lumiva-2c3a8f?style=flat-square&labelColor=161616"></a>
  <img alt="Laravel 13" src="https://img.shields.io/badge/Laravel-13-2c3a8f?style=flat-square&labelColor=161616">
  <img alt="Inertia 3" src="https://img.shields.io/badge/Inertia-3-bb907c?style=flat-square&labelColor=35231c">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-bb907c?style=flat-square&labelColor=35231c">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind-4-bb907c?style=flat-square&labelColor=35231c">
</p>

---

## 一 · What it is

The website for **Miravatech**, a professional team building websites (Laravel + React), mobile apps (Flutter), and server setup and maintenance. It has two sides:

- **Public site:** services, a four-step process, packages (梅 Ume, 竹 Take, 松 Matsu), a portfolio, FAQ, and WhatsApp buttons with the message already filled in.
- **Project tracker:** every order gets a code like `MRV-7KQ2-M9XA`. Clients enter it on the site to see which stage their project is in and the latest note from the team, without waiting for a chat reply.

<p align="center">
  <img src="docs/readme/home.webp" alt="Miravatech home page" width="100%">
</p>

## 二 · Features

|                              |                                                                                                                                          |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 🦌 **Landing page**          | Hero, services, process (聞く · 設計 · 作る · 届ける), packages, portfolio, about, FAQ, and a call to action                             |
| 🔎 **Project status lookup** | Public `/cek-status` page by project code, throttled to 30 requests a minute so codes can't be guessed                                   |
| 🗂️ **Admin panel**           | Manage service categories, packages, and projects; post status updates that build each project's timeline                                |
| 💳 **Payment status**        | Unpaid, down payment, or paid, tracked per project                                                                                       |
| 🔐 **Accounts**              | Laravel Fortify login with two-factor authentication and passkeys                                                                        |
| 🌐 **Two languages**         | Indonesian at `/`, English at `/en`, with a switch in the header                                                                         |
| ✉️ **Contact form**          | Saves each message, emails it to the team with the visitor as reply-to, and adds it to Prospek as a new lead                             |
| 📇 **Leads (Prospek)**       | Seven stages, notes, follow-up dates, owners, value and source per lead, WhatsApp templates, and one click to turn a lead into a project |
| 🧾 **Quotations**            | PDF offers from a lead in Indonesian or English, with discount, PPN and payment terms; download or email them                            |
| 📖 **Case studies**          | One page per portfolio project in both languages, with optional results and extra images                                                 |
| ✏️ **Content (Konten)**      | Every public text and image is edited in the admin, in both languages, with preview, history and restore                                 |
| 📨 **Client emails**         | Each project update can be emailed to the client with the status, the note and the status link                                           |
| ⭐ **Client reviews**        | Clients review a finished project on its status page; approved reviews appear on the home page                                           |
| 💬 **WhatsApp ordering**     | Each package button opens WhatsApp with a message naming the package                                                                     |

<table>
  <tr>
    <td width="68%"><img src="docs/readme/status-check.webp" alt="Project status lookup"></td>
    <td width="32%"><img src="docs/readme/mobile.webp" alt="Miravatech on a phone"></td>
  </tr>
  <tr>
    <td align="center"><sub>Cek Status Project: clients follow their project by code</sub></td>
    <td align="center"><sub>Phone layout</sub></td>
  </tr>
</table>

<p align="center">
  <img src="docs/readme/portfolio.webp" alt="Portfolio section" width="100%">
</p>

## 三 · Stack

- **Backend:** PHP 8.3+, Laravel 13, Laravel Fortify, Wayfinder
- **Frontend:** Inertia 3, React 19, TypeScript, Tailwind CSS 4, Radix UI
- **Motion:** Lenis (smooth scroll), GSAP (scroll scenes), Motion (menu and FAQ), View Transitions between pages; all of it stays off for reduced motion
- **Quality:** Pest, Larastan, Pint, and `vp check` (lint, format, types), all run by `composer ci:check`

## 四 · Run it locally

```bash
composer setup   # install, .env, app key, migrate, npm install, build
composer dev     # server, queue, and Vite together
```

Seed the Ume / Take / Matsu packages with `php artisan db:seed --class=ProductSeeder`, then set prices from the admin panel.

Contact details come from `.env` until they are saved in the admin under Konten, Info perusahaan. After that, the saved ones are used everywhere:

```dotenv
MIRAVATECH_WHATSAPP=          # 08xx or 628xx
MIRAVATECH_EMAIL=
MIRAVATECH_INSTAGRAM=
MIRAVATECH_BUSINESS_HOURS=    # e.g. "Senin–Jumat, 09.00–17.00 WIB"
```

Anything left empty is simply hidden on the site. Keep the email filled: contact form messages go there.

## 五 · Production

```bash
npm run build:ssr                 # browser and server builds
php artisan migrate --force
php artisan storage:link          # once, so uploaded images can be seen
php artisan inertia:start-ssr     # keep running with systemd or Supervisor, restart after each deploy
```

- **Server rendering:** gives search engines and AI tools the full page. If the process stops, the site keeps working and renders in the browser.
- **Scheduler:** run `php artisan schedule:run` every minute from cron. It deletes leads 12 months after their last activity, as the privacy page promises, and emails each owner their due leads at 08:00 WIB (`leads:remind`). It also deletes uploaded images that no saved version uses.
- **Mail:** fill in the Lark settings listed in `.env.example`. A message whose email failed is still saved and marked in the admin panel.
- **Uploads:** images need the PHP extensions `gd` (with WebP) and `exif`, and upload limits of at least 6 MB in PHP (`upload_max_filesize`, `post_max_size`) and nginx (`client_max_body_size`). Include `storage/app/public` in the backups, together with the database.
- **Caching:** files under `/build/assets` have a hash in their name, so nginx can cache them for a year.

## 六 · Editing content

| Change                                       | Where                                                                                                                    |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Page texts, team, FAQ, privacy, contact info | Admin, Konten                                                                                                            |
| Portfolio and case studies                   | Admin, Konten, Daftar project                                                                                            |
| Packages and prices                          | Admin, Paket                                                                                                             |
| A new editable field                         | `app/Content/Schema.php`, with its first text in `database/data/content` and its type in `resources/js/types/content.ts` |

A save is live at once. The last 10 versions of each section are kept under Riwayat and can be restored.

---

<p align="center">
  <img src="public/images/brand/logo-icon-black.svg" alt="" width="48"><br>
  <sub>© 2026 Miravatech · <a href="https://founder.miravatech.dev">Yushika</a> &amp; <a href="https://cofounder.miravatech.dev">Lumiva</a> · 未来をつくる。</sub>
</p>
