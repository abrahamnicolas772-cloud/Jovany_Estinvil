import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "JGE — Jovany G. Estinvil",
    short_name: "JGE",
    description: "Tax preparation and business services.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f6f8",
    theme_color: "#101b35",
    icons: [
      { src: "/icon", sizes: "48x48", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
