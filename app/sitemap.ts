import type { MetadataRoute } from "next";

const baseUrl = "https://www.speakwithjovany.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: baseUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/tax-preparation`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${baseUrl}/business-development`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/immigration-services`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/book`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/appointment`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/shop`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${baseUrl}/policies`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/policies/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/policies/terms-of-service`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/policies/cancellation-refund`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/policies/complaints`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
