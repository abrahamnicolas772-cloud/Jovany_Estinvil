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

export const immigrationNotice = {
  en: "I AM NOT AN ATTORNEY LICENSED TO PRACTICE LAW AND MAY NOT GIVE LEGAL ADVICE OR ACCEPT FEES FOR LEGAL ADVICE. I AM NOT ACCREDITED TO REPRESENT YOU IN IMMIGRATION MATTERS.",
  ht: "MWEN PA YON AVOKA KI GEN LISANS POU PRATIKE LALWA, EPI MWEN PA GEN DWA BAY KONSÈY LEGAL NI RESEVWA LAJAN POU KONSÈY LEGAL. MWEN PA AKREDITE POU REPREZANTE OU NAN ZAFÈ IMIGRASYON.",
  fr: "JE NE SUIS PAS AVOCAT TITULAIRE D’UNE LICENCE POUR EXERCER LE DROIT ET JE NE PEUX NI DONNER DE CONSEILS JURIDIQUES NI EN PERCEVOIR DES HONORAIRES. JE NE SUIS PAS ACCRÉDITÉ POUR VOUS REPRÉSENTER EN MATIÈRE D’IMMIGRATION.",
  es: "NO SOY ABOGADO CON LICENCIA PARA EJERCER LA ABOGACÍA Y NO PUEDO BRINDAR ASESORAMIENTO LEGAL NI COBRAR HONORARIOS POR ÉL. NO ESTOY ACREDITADO PARA REPRESENTARLE EN ASUNTOS DE INMIGRACIÓN.",
};

export const immigrationNoticeSummary = {
  en: "Jovany is not an attorney and cannot give legal advice or represent you in immigration matters.",
  ht: "Jovany pa avoka. Li pa ka bay konsèy legal ni reprezante w nan zafè imigrasyon.",
  fr: "Jovany n’est pas avocat et ne peut pas donner de conseils juridiques ni vous représenter en immigration.",
  es: "Jovany no es abogado y no puede dar asesoramiento legal ni representarle en asuntos de inmigración.",
};

export const policyPageCopy = {
  en: { title: "Website Policies", draft: "Draft for legal and operational review. Not yet approved for publication.", contents: "Table of contents", notice: "Mandatory immigration notice", version: "Version" },
  ht: { title: "Règ ak kondisyon sit la", draft: "Bouyon pou revizyon legal ak operasyonèl. Poko apwouve pou piblikasyon.", contents: "Tab matyè", notice: "Avi obligatwa pou imigrasyon", version: "Vèsyon" },
  fr: { title: "Politiques et conditions du site", draft: "Projet soumis à une relecture juridique et opérationnelle. Publication non approuvée.", contents: "Table des matières", notice: "Avis obligatoire en immigration", version: "Version" },
  es: { title: "Políticas y condiciones del sitio", draft: "Borrador para revisión jurídica y operativa. Publicación aún no aprobada.", contents: "Índice", notice: "Aviso obligatorio sobre inmigración", version: "Versión" },
};
