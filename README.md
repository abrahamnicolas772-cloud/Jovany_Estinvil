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

### Appointment booking

Copy `.env.example` to `.env.local` for local development and set `NEXT_PUBLIC_GOOGLE_BOOKING_URL` to the HTTPS URL for the business's appointment schedule. Add the same variable in Vercel under **Project Settings → Environment Variables**, enable it for Production, then redeploy. Do not commit `.env.local` or any secret values.

If the booking URL is not configured, the appointment form clearly tells visitors that their details were not sent and provides an email link. The form does not store or transmit submitted details.

### Search engine setup

The site generates a 48 px JGE favicon, an Apple home-screen icon, Open Graph preview image, canonical page URLs, page-specific titles and descriptions, schema.org business data, `robots.txt`, and `sitemap.xml`. After production deployment, verify `https://www.speakwithjovany.com` in [Google Search Console](https://search.google.com/search-console). If using HTML-tag verification, set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` to the token from Google's meta tag in Vercel and redeploy. Then submit `https://www.speakwithjovany.com/sitemap.xml` in Search Console. Google controls when and how pages appear in search; adding a sitemap does not guarantee immediate indexing.

### Client login and signup

Client accounts use Supabase Auth. Create a Supabase project, then copy its Project URL and publishable key into `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Add the same values to Vercel's Production environment variables and redeploy. Never put a Supabase secret/service-role key in a `NEXT_PUBLIC_` variable or commit it to the repository.

In Supabase **Authentication → URL Configuration**, set the Site URL to `https://www.speakwithjovany.com` and add these Redirect URLs: `https://www.speakwithjovany.com/auth/callback`, `http://localhost:3000/auth/callback`, and the matching preview deployment callback while testing previews. Enable email/password and configure the confirmation and password-reset email templates. To use the Google and Apple buttons, also enable each OAuth provider in Supabase and add its provider credentials and callback URL there. Email/password signup, login, password reset, and the protected `/account` page are implemented; provider logins require that dashboard setup.

### Pricing and testimonials

The service cards ask visitors to contact the business for pricing until confirmed rates are supplied. Fictional demo testimonials are not included on the live homepage. Add only approved customer reviews and real rates before displaying them publicly.

### Deploy

Import the GitHub repository at [vercel.com/new](https://vercel.com/new). Vercel detects Next.js automatically. Configure the booking URL above before deploying, then check the deployed pages and booking link.
