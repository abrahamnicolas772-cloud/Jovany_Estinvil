import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Instrument_Serif } from "next/font/google";
import { LanguageProvider } from "@/lib/i18n";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.speakwithjovany.com"),
  title: {
    default: "JGE | Tax Preparation & Business Services",
    template: "%s | Jovany G. Estinvil",
  },
  description:
    "Professional tax preparation for individuals, freelancers, and businesses. Book online with Jovany G. Estinvil, Tax Preparer & Business Consultant.",
  applicationName: "JGE — Jovany G. Estinvil",
  creator: "Jovany G. Estinvil",
  publisher: "Jovany G. Estinvil",
  keywords: [
    "tax preparation",
    "tax preparer",
    "personal tax return",
    "freelance tax preparation",
    "business tax return",
    "business consulting",
    "LIMBIZ",
    "immigration form preparation",
    "business development",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "JGE — Jovany G. Estinvil",
    title: "JGE | Tax Preparation & Business Services",
    description:
      "Professional tax preparation for individuals, freelancers, and businesses. Book online with Jovany G. Estinvil.",
    locale: "en_US",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "JGE tax preparation and business services" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "JGE | Tax Preparation & Business Services",
    description: "Professional tax preparation for individuals, freelancers, and businesses.",
    images: ["/opengraph-image"],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${jakarta.variable} ${instrumentSerif.variable} font-sans antialiased`}
      >
        <LanguageProvider>
          {children}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "AccountingService",
                name: "Jovany G. Estinvil — Tax Preparer & Business Consultant",
                url: "https://www.speakwithjovany.com",
                image: "https://www.speakwithjovany.com/opengraph-image",
                email: "services@speakwithjovany.com",
                telephone: "+1-689-201-9779",
                description:
        "Tax preparation, business development, and immigration forms support from Jovany G. Estinvil.",
                brand: { "@type": "Brand", name: "JGE" },
              }).replace(/</g, "\\u003c"),
            }}
          />
        </LanguageProvider>
      </body>
    </html>
  );
}
