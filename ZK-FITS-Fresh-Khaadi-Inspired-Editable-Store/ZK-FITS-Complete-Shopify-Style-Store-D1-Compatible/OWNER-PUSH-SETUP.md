# ZK FITSS Owner App — Background Push Setup

This update adds standards-based Web Push (VAPID + encrypted payloads) for the installed Owner App. It does not replace or delete products, orders, settings, or existing D1 data. Migration `0010_push_subscriptions.sql` only creates a new table.

## 1) Install the package and deploy

From the project folder run:

```bash
npm install
```

Deploy the project using the same Cloudflare Pages project and GitHub workflow already used for ZK FITSS. Keep the existing D1 database (`zkfitss`) and R2 bucket bindings unchanged.

## 2) Create a VAPID key pair (once)

Run this command in a terminal with Node.js installed:

```bash
node -e "const c=require('crypto').createECDH('prime256v1');c.generateKeys();console.log('VAPID_PUBLIC_KEY='+c.getPublicKey().toString('base64url'));console.log('VAPID_PRIVATE_KEY='+c.getPrivateKey().toString('base64url'))"
```

Copy the two printed values. Do not publish or share the private key.

In Cloudflare Pages > your project > Settings > Variables and Secrets:

- Add plain-text variable `VAPID_PUBLIC_KEY` with the public value.
- Add secret `VAPID_PRIVATE_KEY` with the private value.
- Add plain-text variable `VAPID_SUBJECT` with `mailto:zkfitss@gmail.com`.

Set these for the Production environment (and Preview too only if you use Preview deployments). Redeploy after changing variables.

## 3) Apply the additive D1 migration

```bash
npx wrangler d1 migrations apply zkfitss --remote
```

This applies migration `0010_push_subscriptions.sql`; it does not drop or overwrite existing tables or orders. Do not run `schema.sql` against the live database.

## 4) Enable on Android

1. Open `https://zkfitss.com/admin.html` in Chrome and sign in.
2. Open the installed ZK FITS Owner App (or install it from Chrome menu first).
3. Tap **ENABLE ORDER ALERTS** and allow notifications.
4. A test notification should arrive.
5. Close the Owner App fully and place a small test order to verify background delivery.

Android/Chrome must be allowed to send notifications and the phone needs internet. Battery saver / force-stop can delay delivery. If the browser subscription is reset or the VAPID keys are changed, enable alerts again.

## What is included

- Push subscription saved in the new D1 table.
- Server sends encrypted Web Push to subscribed Owner App devices when a customer order is created.
- Service worker receives `push` events and displays a notification; tapping it opens the Orders area.
- Expired push subscriptions (HTTP 404/410) are removed automatically.

## Important

The ZIP contains the code and additive migration, but live delivery cannot be confirmed until you deploy it, set the three VAPID variables/secrets, apply migration 0010, and enable alerts on the installed Android app.
