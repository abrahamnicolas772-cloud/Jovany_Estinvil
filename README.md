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

### Pricing and testimonials

The service cards ask visitors to contact the business for pricing until confirmed rates are supplied. Fictional demo testimonials are not included on the live homepage. Add only approved customer reviews and real rates before displaying them publicly.

### Deploy

Import the GitHub repository at [vercel.com/new](https://vercel.com/new). Vercel detects Next.js automatically. Configure the booking URL above before deploying, then check the deployed pages and booking link.
