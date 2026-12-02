# ZK FITSS — Final website package

This package keeps the existing storefront, products, settings, blog, analytics, ticker, product gallery, and admin dashboard. It includes the original ZK FITSS favicon artwork in the requested placements, plus order-status emails and persistent unread-order notifications.

## New in this build
- Browser tab favicon: transparent background with the original floral ZK monogram.
- Google Search favicon asset: the same floral ZK monogram on a white square, provided at 48×48 and larger sizes. Google controls when its result cache refreshes.
- Admin sidebar shows a red unread-order count beside **Customer Orders**. It updates during the existing 20-second admin refresh. Opening Customer Orders marks unread orders as read and clears the badge.
- Changing an order to **Confirmed**, **Shipped**, **Delivered**, or **Cancelled** sends a matching customer email. An unchanged status does not send a duplicate email.

## Required deployment steps
1. Back up the currently deployed project and extract this ZIP over the existing project folder.
2. Apply the new D1 migration once:
   ```bash
   npx wrangler d1 migrations apply zkfitss --remote
   ```
   This applies migration `0009_order_notifications.sql`, which adds the persistent admin-read timestamp. Do not manually rerun a migration that D1 already records as applied.
3. Deploy the project using the existing Cloudflare Pages/Workers configuration. Keep the existing D1 and R2 bindings.
4. In Cloudflare Pages/Workers secrets, make sure `RESEND_API_KEY` is configured. The sender configured by `EMAIL_FROM` (or Store Customization → Verified Sender Email) must be verified with Resend. `ADMIN_EMAIL` is optional; Store Customization → Admin New-Order Email is used as a fallback.
5. In Admin → Store Customization, make sure **Email Notifications** is set to **Enabled** and save settings.
6. Test with a real order/customer email address. Change its status one step at a time and confirm each email arrives. The admin update message will report if the provider rejects an email.

## Important
- Email sending requires a working Resend API key and a verified sender domain/address. Code changes alone cannot guarantee delivery if provider credentials or sender verification are missing.
- New orders start unread. Orders that existed before migration are marked as already read so the dashboard does not show an old-order notification flood.
- Google Search may continue showing its cached favicon for some time after deployment and recrawling.


## ZK FITS Owner App (Android PWA)

This release adds an installable private admin dashboard app experience. Deploy the full project to the existing Cloudflare Pages project, then open `https://www.zkfitss.com/admin.html` in Chrome on Android and sign in. Use the **INSTALL APP** prompt (or Chrome menu > Install app / Add to Home screen). Tap **ENABLE ORDER ALERTS** and allow notifications.

The app reuses the existing admin login, D1 database, order status controls and customer email workflow. It does not create a second order database. The service worker deliberately does not cache `/api/*` responses or customer order data.

**Notification limitation:** this build detects new orders by polling the authenticated dashboard every 20 seconds and can show Android/browser notifications while the dashboard app is running. It does not yet deliver push notifications after the app/browser is fully closed. Closed-app push requires a Web Push provider/VAPID keys and a server-side push sender to be configured; do not treat the in-app alert as background push.
