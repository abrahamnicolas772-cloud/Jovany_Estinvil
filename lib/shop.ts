export const editions = [
  { code: "en", name: "English" },
  { code: "ht", name: "Haitian Creole" },
  { code: "fr", name: "French" },
  { code: "es", name: "Spanish" },
] as const;
export const formats = [
  { code: "ebook", name: "eBook", cents: 999, shipping: false },
  { code: "paperback", name: "Paperback", cents: 2999, shipping: true },
  { code: "hardcover", name: "Hardcover", cents: 3499, shipping: true },
] as const;
export const bookTitle = "28 Essential Steps to Build a Strong and Successful Business in the United States";
export const shopItems = [
  { id: "personal-tax", name: "Personal Tax Return", description: "Federal tax preparation for individuals and couples.", price: "From $250", href: "/book?service=personal-tax-return" },
  { id: "freelance-tax", name: "Self-Employed & Freelance", description: "Tax preparation for independent workers.", price: "From $300", href: "/book?service=self-employed-freelance" },
  { id: "business-tax", name: "Business Tax Return", description: "Business filing needs and availability review.", price: "Request a Review", href: "/book?service=business-tax-return" },
  ...editions.flatMap(edition => formats.map(format => ({
    id: "book-" + edition.code + "-" + format.code,
    name: bookTitle,
    description: "A business development guide by Jovany G. Estinvil.",
    price: "$" + (format.cents / 100).toFixed(2),
    href: "https://limbiz-test.vercel.app/books",
    edition: edition.name, format: format.name, shipping: format.shipping,
  }))),
];
export function isBook(item: typeof shopItems[number]): item is typeof shopItems[number] & { edition: string; format: string; shipping: boolean } {
  return "edition" in item && "format" in item && "shipping" in item;
}
