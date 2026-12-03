import type { Metadata } from "next";

const siteName = "JGE — Jovany G. Estinvil";
const shareImage = "/opengraph-image";

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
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
