This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Production setup

### Policies and immigration review

The supplied policy document is imported into `lib/policy-topics.json` as 54 topics in each of EN, HT, FR and ES. The `/policies` page is available on the main site and identifies the text as a draft when no reviewer is recorded.

Run `supabase/migrations/202612150001_policy_acceptance.sql` in Supabase to enable acceptance storage. Set `JGE_POLICY_REVIEWED_BY` only when a reviewer is known. The tax intake records affirmative acceptance, language, timestamp and a hash of the stored version. Separate tax disclosure consents, e-file authorizations and immigration disclosures must be collected separately where required.

The public `/immigration-services` page demonstrates form selection and the two service paths with fictional information and simulated payment and scheduling. It does not collect real immigration documents or payments. The supplied guide calls for legal review before enabling a real workflow. Place the required notice at the business location as well.

The PDF importer in `scripts/import-policy-pdf.py` requires `pypdf`. If policy text changes, assign a new version and repeat the review before publishing. Never reuse an approved version for changed text.

### Appointment booking

Copy `.env.example` to `.env.local` for local development and set `NEXT_PUBLIC_GOOGLE_BOOKING_URL` to the HTTPS URL for the business's appointment schedule. Add the same variable in Vercel under **Project Settings → Environment Variables**, enable it for Production, then redeploy. Do not commit `.env.local` or any secret values.

### General consultation appointments

The separate `/appointment` page handles a 30-minute general consultation for $49.99. `/book` remains the tax intake workflow. Run `supabase/migrations/202612270001_consultation_appointments.sql` in the Supabase SQL editor before enabling paid consultation booking. Set `JGE_APPOINTMENT_CALENDAR_URL` to the Google Calendar appointment schedule URL. The secure PayPal flow also requires the PayPal client ID and server-only client secret, plus Supabase URL and server-only service role key. The page stays unavailable for payment until all required settings exist. Gmail settings send payment and scheduling email; optional Twilio settings send appointment updates only when the customer separately opts in. Admins can manage paid bookings, reschedules, completed meetings, credits, and PayPal refunds at `/admin/appointments`.

The tax intake form saves requests in Supabase. Standard federal returns can continue to Stripe Checkout once Stripe keys are configured; cases marked for review are emailed to the business contact through Gmail and optionally Twilio. The client account includes private document upload after payment. Without the relevant production keys and database migration, the form explains that the workflow is not ready and provides an email link.

### Tax intake, payments, notifications, and document portal

1. In Supabase SQL Editor, run `supabase/migrations/202612070001_tax_workflow.sql`. This creates row-protected intake/document tables and a private `tax-documents` bucket.
2. In Vercel **Project Settings → Environment Variables**, add the variables from `.env.example` for Production. Keep `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GMAIL_APP_PASSWORD`, and `TWILIO_AUTH_TOKEN` server-only; never prefix these secrets with `NEXT_PUBLIC_`.
3. In Stripe, configure a webhook to `https://www.speakwithjovany.com/api/stripe/webhook` and subscribe to `checkout.session.completed`. Copy its signing secret to `STRIPE_WEBHOOK_SECRET`. Test in Stripe test mode before enabling live payments.
4. Set `GMAIL_USER` to the Gmail mailbox that sends site email and `GMAIL_APP_PASSWORD` to a Google app password (not the Gmail account password). Set `JGE_NOTIFICATION_EMAIL` and `JGE_NOTIFICATION_PHONE` to the business inbox and Twilio destination. SMS is optional.
5. Set `JGE_ADMIN_EMAIL` to the owner's Supabase login email. Open `/admin/requests` while signed in with that account to review requests, approve a confirmed fee, send a checkout link, and update paid work status.
6. Enable email confirmation in Supabase Auth. Clients sign in with the same email used on the paid tax request; the portal links eligible requests to that account and provides private, short-lived document links. Uploads accept PDF/JPG/PNG up to 10 MB. Customer SMS is sent only when they opt in on the intake form; owner SMS alerts are controlled by `JGE_NOTIFICATION_PHONE`.

The public intake intentionally does not request Social Security numbers, bank details, or tax-file uploads. The form calculates the displayed estimate again on the server before creating Checkout. Review-required work is stored as a review request and is not sent to payment automatically.

### Shop checkout for books

The `/shop` page lists the 2026 book editions. A customer chooses one language and format, then goes directly to secure checkout; there is no cart step. Checkout places the order/help panel on the left and name, card number, CVV, expiration, and invoice email fields on the right. Stripe Elements securely hosts the card fields; the site never receives or stores card numbers or security codes. Prices and allowed product IDs are checked on the server. Printed book orders also collect a US shipping address. The webhook marks an order paid only after Stripe confirms the payment intent. The old `/cart` route redirects to `/shop`.

To activate this workflow:

1. Create or select the production Supabase project. In its SQL Editor, run the existing shop prerequisites if they are not already applied, then run `supabase/migrations/202612240002_shop_orders.sql`. Keep the service-role key private.
2. Add `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and `NEXT_PUBLIC_SITE_URL` in Vercel **Project Settings → Environment Variables** for Production. `NEXT_PUBLIC_SITE_URL` must be `https://www.speakwithjovany.com`. Use Stripe test keys first, then replace them with live keys after a successful test purchase. The publishable key starts with `pk_test_` or `pk_live_`; the server key starts with `sk_test_` or `sk_live_` and must stay server-only.
3. In Stripe Developers → Webhooks, add `https://www.speakwithjovany.com/api/stripe/webhook` and subscribe to `payment_intent.succeeded` (book card payments) and `checkout.session.completed` (tax and immigration Checkout flows). Copy the endpoint's `whsec_...` signing secret into `STRIPE_WEBHOOK_SECRET` (use the matching test or live endpoint secret).
4. Redeploy after adding or changing environment variables. Confirm the deployment has the production values, place a test order, verify the Stripe event is delivered successfully, and confirm the matching row in `shop_orders` changes from `awaiting_payment` to `paid`.

PayPal book checkout uses the Orders v2 API from server routes. The browser receives only the PayPal client ID; the client secret stays server-side. The create and capture routes recompute the cart total, sign order details, and verify PayPal's approved order and captured amount before showing success. Set `NEXT_PUBLIC_PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, and `PAYPAL_MODE` (`live` or `sandbox`) in Vercel. Card checkout needs `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, and `NEXT_PUBLIC_STRIPE_CHECKOUT_ENABLED=true`. When Supabase is configured, card orders are saved to `shop_orders`; without Supabase, order name, email, products, and shipping details are attached to the Stripe PaymentIntent for fulfillment from Stripe. Stripe Tax is not enabled by this code; configure and verify tax collection in Stripe before relying on automatic tax calculations.

The English, Haitian Creole, French, and Spanish eBook PDFs are kept under `private/books/`, outside `public/`. Next.js tracing includes these files only in the secure download route. After Stripe or PayPal confirms a completed purchase, the customer receives a signed download URL that expires after 24 hours. The route rechecks the provider payment before streaming the purchased edition. Printed editions continue through the existing shipping flow. Never move these PDFs into `public/` or place a storage URL in the product page.

### Search engine setup

The site generates a 48 px JGE favicon, an Apple home-screen icon, Open Graph preview image, canonical page URLs, page-specific titles and descriptions, schema.org business data, `robots.txt`, and `sitemap.xml`. After production deployment, verify `https://www.speakwithjovany.com` in [Google Search Console](https://search.google.com/search-console). If using HTML-tag verification, set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` to the token from Google's meta tag in Vercel and redeploy. Then submit `https://www.speakwithjovany.com/sitemap.xml` in Search Console. Google controls when and how pages appear in search; adding a sitemap does not guarantee immediate indexing.

### Client login and signup

The `/login` and `/signup` forms use Firebase Authentication. The public Firebase web configuration is read from `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`, and optional `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID`. Add `NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY` for the registered reCAPTCHA Enterprise site key. Copy these values into `.env.local` for local development. Firebase's modular web SDK is loaded from Google's official CDN. Remember Me selects browser-local persistence; otherwise sign-in uses browser-session persistence.

Signup validates a 15–128 character password with uppercase and lowercase letters, a number, and a symbol, requires confirmation, records the preferred language and terms acceptance, and sends a verification email. Login blocks unverified email/password accounts and offers password reset. Google popup sign-in is available on both forms and records a profile when the provider returns a user. No Apple sign-in is shown.

In Firebase Console, enable **Authentication → Sign-in method → Email/Password** and **Google**. Under **Authentication → Settings → Authorized domains**, add `speakwithjovany.com` and `www.speakwithjovany.com`; localhost is available for local development. Set the Firebase password policy to match the app's client validation. Google also needs its OAuth consent screen/client configuration.

Publish the owner-scoped Firestore rules in `firebase/firestore.rules` (Firebase Console → Firestore Database → Rules, or `firebase deploy --only firestore:rules` after Firebase CLI login). The rules allow a signed-in customer to read and edit only their own basic profile; all other collections remain denied. They do not allow client document uploads. The `/account` page now reads the Firebase profile and shows honest empty states for appointments, service status, payments, and documents until those records are connected to a secure backend. It does not display fabricated customer data.

Add the public Firebase variables to Vercel Production and redeploy after code or environment changes. Do not put service-account credentials, Stripe keys, PayPal secrets, or other server credentials in `NEXT_PUBLIC_` variables. If Firebase App Check is enabled in the project, set the public reCAPTCHA Enterprise site key here and keep enforcement in monitoring until Firebase reports the expected legitimate traffic. The account page lets customers enroll or remove an SMS second factor, and login handles Firebase's SMS challenge for enrolled users. SMS quotas and the SMS region policy must be set in Firebase Console. If a customer loses access to their enrolled phone, direct them to JGE's identity-verified support process; the site does not issue recovery codes.

### Pricing and testimonials

The 2026 tax service rates are shown from $250/$300 with per-document estimate rules in the intake flow. Fictional demo testimonials are not included on the live homepage. Add only approved customer reviews before displaying them publicly.

### Immigration services and policies preview

The immigration forms page is a non-indexed preview. Selection and service actions are not connected; do not enable immigration payments, appointments, or document collection until Jovany approves the service and a Florida attorney reviews its scope, title, fees, notices, translations, signed disclosures, and records policy. The Policies page is also a non-indexed draft landing page pending a clean, verified source transcription and legal/operational review. Keep this work on a preview branch until those reviews are complete.

### Deploy

Import the GitHub repository at [vercel.com/new](https://vercel.com/new). Vercel detects Next.js automatically. Configure the booking URL above before deploying, then check the deployed pages and booking link.
