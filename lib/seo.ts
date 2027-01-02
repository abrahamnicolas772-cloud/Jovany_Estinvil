import type { Metadata } from "next";

const siteName = "JGE — Jovany G. Estinvil";
const shareImage = "/opengraph-image";
const siteUrl = "https://www.speakwithjovany.com";

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: new URL(path, siteUrl).toString() },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: new URL(path, siteUrl).toString(),
      siteName,
      title: `${title} | Jovany G. Estinvil`,
      description,
      images: [{ url: shareImage, width: 1200, height: 630, alt: "JGE tax preparation and business services" }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Jovany G. Estinvil`,
      description,
      images: [shareImage],
    },
  };
}

export const privatePageMetadata: Metadata = {
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export const policyPageMetadata = (title: string, description: string, path: string): Metadata => ({
  ...pageMetadata(title, description, path),
});
