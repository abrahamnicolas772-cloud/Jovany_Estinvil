import type { Language } from "@/lib/i18n";

export const policyVersion = "2026-12-15-v1";
export const policyStatus = "draft" as const;
export const policyCategories = [
  { id: "general", prefix: "G", labels: { en: "General Policies", ht: "Règ jeneral", fr: "Conditions générales", es: "Políticas generales" } },
  { id: "tax", prefix: "T", labels: { en: "Tax Preparation", ht: "Preparasyon taks", fr: "Préparation fiscale", es: "Preparación de impuestos" } },
  { id: "business", prefix: "B", labels: { en: "Business Development", ht: "Devlopman biznis", fr: "Développement d’entreprise", es: "Desarrollo empresarial" } },
  { id: "immigration", prefix: "I", labels: { en: "Immigration Services", ht: "Sèvis fòm imigrasyon", fr: "Services d’immigration", es: "Servicios de inmigración" } },
] as const;

export type PolicyTopics = Record<Language, { id: string; title: string; body: string }[]>;

export const policyPageCopy = {
  en: { title: "Website Policies", draft: "Draft for legal and operational review. Not yet approved for publication.", contents: "Table of contents", version: "Version" },
  ht: { title: "Règ ak kondisyon sit la", draft: "Bouyon pou revizyon legal ak operasyonèl. Poko apwouve pou piblikasyon.", contents: "Tab matyè", version: "Vèsyon" },
  fr: { title: "Politiques et conditions du site", draft: "Projet soumis à une relecture juridique et opérationnelle. Publication non approuvée.", contents: "Table des matières", version: "Version" },
  es: { title: "Políticas y condiciones del sitio", draft: "Borrador para revisión jurídica y operativa. Publicación aún no aprobada.", contents: "Índice", version: "Versión" },
};
