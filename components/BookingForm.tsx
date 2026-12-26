"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, CalendarDays, CircleHelp, LockKeyhole } from "lucide-react";
import { useLanguage, type Language } from "@/lib/i18n";

type Service = "personal-tax-return" | "self-employed-freelance" | "business-tax-return";
type CountValue = "" | "0" | "1" | "2" | "3" | "4" | "5" | "6+";
type DocumentKey = "w2" | "nec" | "k" | "misc" | "interest" | "dividends" | "retirement" | "socialSecurity" | "unemployment" | "investments";
type PendingDocument = { waiting: string; count: CountValue; exact: string };
type Intake = {
  service: Service | "";
  taxYear: string;
  fullName: string;
  email: string;
  phone: string;
  smsConsent: boolean;
  states: string[];
  otherState: string;
  needsStateReturn: string;
  filingStatus: string;
  dependents: CountValue;
  dependentExact: string;
  freelance: string;
  llc: string;
  llcOwner: string;
  llcElection: string;
  llcActivity: string;
  incomes: string[];
  workTypes: string[];
  workOther: string;
  otherIncomeTypes: string[];
  otherIncome: string;
  w2: CountValue;
  w2Exact: string;
  nec: CountValue;
  necExact: string;
  k: CountValue;
  kExact: string;
  misc: CountValue;
  miscExact: string;
  interest: CountValue;
  interestExact: string;
  dividends: CountValue;
  dividendsExact: string;
  retirement: CountValue;
  retirementExact: string;
  socialSecurity: CountValue;
  socialSecurityExact: string;
  unemployment: CountValue;
  unemploymentExact: string;
  investments: CountValue;
  investmentsExact: string;
  properties: CountValue;
  propertiesExact: string;
  otherDetails: string;
  moreBusinesses: string;
  pending: Partial<Record<DocumentKey, PendingDocument>>;
};

const blankIntake: Intake = {
  service: "", taxYear: "2025", fullName: "", email: "", phone: "", smsConsent: false, states: [], otherState: "", needsStateReturn: "",
  filingStatus: "", dependents: "", dependentExact: "", freelance: "", llc: "", llcOwner: "",
  llcElection: "", llcActivity: "", incomes: [], workTypes: [], workOther: "", otherIncomeTypes: [],
  otherIncome: "", w2: "", w2Exact: "", nec: "", necExact: "", k: "", kExact: "", misc: "",
  miscExact: "", interest: "", interestExact: "", dividends: "", dividendsExact: "", retirement: "",
  retirementExact: "", socialSecurity: "", socialSecurityExact: "", unemployment: "", unemploymentExact: "",
  investments: "", investmentsExact: "", properties: "", propertiesExact: "", otherDetails: "", moreBusinesses: "", pending: {},
};

const states = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"], ["CA", "California"],
  ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"], ["FL", "Florida"], ["GA", "Georgia"],
  ["HI", "Hawaii"], ["ID", "Idaho"], ["IL", "Illinois"], ["IN", "Indiana"], ["IA", "Iowa"],
  ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"], ["MD", "Maryland"],
  ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"], ["MS", "Mississippi"], ["MO", "Missouri"],
  ["MT", "Montana"], ["NE", "Nebraska"], ["NV", "Nevada"], ["NH", "New Hampshire"], ["NJ", "New Jersey"],
  ["NM", "New Mexico"], ["NY", "New York"], ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"],
  ["OK", "Oklahoma"], ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"], ["SC", "South Carolina"],
  ["SD", "South Dakota"], ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"], ["VT", "Vermont"],
  ["VA", "Virginia"], ["WA", "Washington"], ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"], ["DC", "District of Columbia"],
] as const;

const workTypes = [
  "Deliveries / Courier", "Rideshare / Passenger transport", "Cleaning / Home services", "Beauty / Personal care",
  "Construction / Skilled trades", "Online sales / Retail", "Food / Catering", "Freelance / Professional services",
  "Content creation / Media", "Caregiving / Childcare", "Other",
];
const otherIncomeOptions = ["Digital assets", "Gambling", "Schedule K-1", "Foreign income", "Other"];
const filingStatuses = ["Single", "Married Filing Jointly", "Married Filing Separately", "Head of Household", "Qualifying Surviving Spouse"];
const incomeOptions = ["Wages (W-2)", "Self-employment / Freelance", "Interest / Dividends", "Investments / Capital gains", "Retirement / Social Security", "Unemployment", "Rental income", "Other"];
const fieldClass = "mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-[#101B35] outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#145DFF] focus:ring-4 focus:ring-[#145DFF]/10";
const labelClass = "block text-sm font-bold text-[#101B35]";
const storageKey = "jge-tax-intake-v1";

const copy: Record<Language, Record<string, string>> = {
  en: {
    intro: "Choose a service and share a few details to get started.", details: "Your details", stepDescription: "Estimate your federal preparation fee.",
    service: "Service", personal: "Personal Tax Return — from $250", selfService: "Self-Employed & Freelance — from $300", business: "Business Tax Return — Request a Review", filingDetails: "Your filing details",
    taxYear: "Tax Year", fullName: "Full Name", email: "Email Address", phone: "Phone Number", smsConsent: "Text me service updates (optional). Message and data rates may apply. Reply STOP to opt out.", statesQuestion: "In which states did you live or work during the selected tax year?",
    chooseStates: "Choose every state that applies", otherState: "Other state or location", stateReturn: "Do you need a separate state tax return?", yes: "Yes", no: "No",
    filingStatus: "Filing Status", dependents: "How many dependents will you claim?", exactCount: "Enter the exact number", taxWork: "Did you do any freelance, gig, or other self-employed work during the tax year?",
    ownLlc: "Did you own an LLC at any time during the tax year?", onlyOwner: "Were you the only owner?", elected: "Did the LLC elect to be taxed as an S corporation or C corporation?", llcActive: "Did the LLC have business activity during the tax year?",
    incomeType: "Income Type", chooseAll: "Choose all that apply", workType: "What type of work did you do?", describeOtherWork: "Describe your other work", other: "Other", describeOther: "Please describe", w2Count: "How many W-2 forms did you receive?",
    necCount: "How many 1099-NEC forms did you receive across all your activities?", kCount: "How many 1099-K forms did you receive across all your activities?", miscCount: "How many 1099-MISC forms did you receive across all your activities?", directCash: "If you received direct or cash payments, you can enter 0 for 1099 forms and report the income in your records.",
    interestCount: "How many 1099-INT documents did you receive?", dividendCount: "How many 1099-DIV documents did you receive?", brokerageCount: "How many brokerage statements show investment sales?", combinedNote: "Do not count the same consolidated statement twice. Count combined interest or dividend statements here only if they are not included below under investments.",
    retirementCount: "How many 1099-R forms did you receive?", socialCount: "How many SSA-1099 forms did you receive?", unemploymentCount: "How many 1099-G forms did you receive for unemployment?", rentalCount: "How many properties did you rent out?",
    otherIncomeType: "What kind of other income did you receive?", otherIncomeDescription: "Briefly describe the other income", multipleBusinesses: "Do you have another business with income and expenses that should be calculated separately?", reviewHelp: "Request a Review", corporateUnavailable: "Separate corporation tax return preparation is currently unavailable.",
    feeEstimate: "Estimated federal preparation fee", feeLine: "Your estimated preparation fee is", feeDisclosure: "The final fee may increase slightly if our review shows that you need additional services. We’ll explain any change and confirm the final price with you before payment.",
    reviewRequired: "A review is needed before we can confirm your service and fee.", reviewRequiredButton: "Request a Review", summaryTitle: "Your estimate", taxPrep: "Federal tax preparation", dependentsLine: "Dependents", additionalW2: "Additional W-2 forms", extra1099: "Additional business 1099 forms", interestDocs: "Interest and dividend documents", retirementDocs: "Retirement forms", socialDocs: "Social Security forms", unemploymentDocs: "Unemployment forms", investmentsLine: "Investment statements", total: "Estimated total", reviewOnly: "Fee to be confirmed after review",
    secureNotice: "Do not enter Social Security numbers, bank details, or upload tax documents here. Send sensitive records only through a private client portal when Jovany provides one.", sessionNotice: "Your answers are saved only in this browser tab so you can change language or return to this form. They are not sent or stored on a server.",
    reviewBeforePayment: "Before payment, Jovany will review your request and confirm the exact service and fee with you.", continuePayment: "Continue to Payment", requestEmail: "Email Jovany to continue", estimateDisclaimer: "This is an estimate for federal tax preparation only. A separate state return or additional service may have a separate fee.",
    formIncomplete: "Please complete all required fields before continuing.", reviewRequestReady: "Your review request was securely submitted. Email Jovany if you need to add anything.", paymentUnavailable: "Your request was saved, but online payment is not connected yet. Contact Jovany to confirm the final fee and receive a payment link.", submissionFailed: "We could not securely submit this form yet. Please email Jovany to continue.", submitting: "Submitting securely…", clearAnswers: "Clear my answers", select: "Select", zeroToFive: "Select a number", sixPlus: "6 or more", acceptEstimate: "I understand this is an estimate. Jovany will confirm the final service and fee before payment.",
    waitingForms: "Are you still waiting for any forms of this type?", howManyMore: "How many more are you expecting?", received: "Received", pending: "Pending", documentChecklist: "Document checklist preview",
  },
  ht: {
    intro: "Chwazi yon sèvis epi bay kèk detay pou kòmanse.", details: "Enfòmasyon ou", stepDescription: "Kalkile pri estimatif preparasyon deklarasyon federal la.",
    service: "Sèvis", personal: "Deklarasyon Taks Pèsonèl — apati $250", selfService: "Travay Endepandan ak Freelance — apati $300", business: "Deklarasyon Taks Biznis — Mande yon revizyon", filingDetails: "Detay deklarasyon taks ou",
    taxYear: "Ane taks", fullName: "Non konplè", email: "Adrès imèl", phone: "Nimewo telefòn", smsConsent: "Voye mizajou sou sèvis la pa mesaj tèks (si ou vle). Tarif mesaj ak done ka aplikab. Reponn STOP pou dezabòne.", statesQuestion: "Nan ki eta ou te rete oswa travay pandan ane taks ou chwazi a?",
    chooseStates: "Chwazi tout eta ki aplikab yo", otherState: "Lòt eta oswa kote", stateReturn: "Èske w bezwen yon deklarasyon taks apa pou yon eta?", yes: "Wi", no: "Non",
    filingStatus: "Estati deklarasyon taks", dependents: "Konbyen depandan w ap reklame?", exactCount: "Antre kantite egzak la", taxWork: "Èske w te fè travay freelance, gig oswa nenpòt lòt travay endepandan pandan ane taks la?",
    ownLlc: "Èske w te posede yon LLC pandan ane taks la?", onlyOwner: "Èske se ou menm sèl ki te mèt LLC a?", elected: "Èske LLC a te chwazi taks kòm yon kòporasyon S oswa kòporasyon C?", llcActive: "Èske LLC a te gen aktivite biznis pandan ane taks la?",
    incomeType: "Kalite revni", chooseAll: "Chwazi tout sa ki aplikab", workType: "Ki kalite travay ou te fè?", describeOtherWork: "Dekri lòt travay ou a", other: "Lòt", describeOther: "Tanpri bay detay", w2Count: "Konbyen fòm W-2 ou te resevwa?",
    necCount: "Konbyen fòm 1099-NEC ou te resevwa pou tout aktivite w yo?", kCount: "Konbyen fòm 1099-K ou te resevwa pou tout aktivite w yo?", miscCount: "Konbyen fòm 1099-MISC ou te resevwa pou tout aktivite w yo?", directCash: "Si w te resevwa peman dirèk oswa lajan kach, ou ka antre 0 pou fòm 1099 yo epi deklare revni a nan rejis ou.",
    interestCount: "Konbyen dokiman 1099-INT ou te resevwa?", dividendCount: "Konbyen dokiman 1099-DIV ou te resevwa?", brokerageCount: "Konbyen relve koutye ki montre lavant envestisman ou te resevwa?", combinedNote: "Pa konte menm relve konbine a de fwa. Konte relve enterè oswa dividann konbine yo la sèlman si w pa deja konte yo nan envestisman anba a.",
    retirementCount: "Konbyen fòm 1099-R ou te resevwa?", socialCount: "Konbyen fòm SSA-1099 ou te resevwa?", unemploymentCount: "Konbyen fòm 1099-G pou chomaj ou te resevwa?", rentalCount: "Konbyen pwopriyete ou te lwe?",
    otherIncomeType: "Ki kalite lòt revni ou te resevwa?", otherIncomeDescription: "Dekri lòt revni sa a an kèk mo", multipleBusinesses: "Èske w gen yon lòt biznis ki gen revni ak depans pou kalkile apa?", reviewHelp: "Mande yon revizyon", corporateUnavailable: "Preparasyon deklarasyon taks apa pou kòporasyon pa disponib kounye a.",
    feeEstimate: "Pri estimatif preparasyon federal la", feeLine: "Pri estimatif preparasyon deklarasyon taks ou a se", feeDisclosure: "Pri final la ka ogmante yon ti kras si revizyon an montre w bezwen sèvis anplis. N ap esplike nenpòt chanjman epi konfime pri final la avè w anvan peman.",
    reviewRequired: "Nou bezwen revize dosye a anvan nou konfime sèvis ak pri a.", reviewRequiredButton: "Mande yon revizyon", summaryTitle: "Estimasyon ou", taxPrep: "Preparasyon taks federal", dependentsLine: "Depandan", additionalW2: "Lòt fòm W-2", extra1099: "Lòt fòm 1099 biznis", interestDocs: "Dokiman enterè ak dividann", retirementDocs: "Fòm retrèt", socialDocs: "Fòm Sekirite Sosyal", unemploymentDocs: "Fòm chomaj", investmentsLine: "Relve envestisman", total: "Total estimatif", reviewOnly: "Pri a ap konfime apre revizyon",
    secureNotice: "Pa antre nimewo Sekirite Sosyal, detay labank oswa telechaje dokiman taks la a. Voye dokiman sansib sèlman nan pòtay prive Jovany ap ba w la.", sessionNotice: "Repons ou yo sere sèlman nan onglet navigatè sa a pou w ka chanje lang oswa retounen nan fòm nan. Yo pa voye ni anrejistre sou sèvè.",
    reviewBeforePayment: "Anvan peman, Jovany ap revize demann ou an epi konfime sèvis ak pri egzak la avè w.", continuePayment: "Kontinye pou peman", requestEmail: "Ekri Jovany pou kontinye", estimateDisclaimer: "Sa a se yon estimasyon pou preparasyon deklarasyon federal sèlman. Yon deklarasyon eta apa oswa sèvis anplis ka gen yon pri apa.",
    formIncomplete: "Tanpri ranpli tout chan obligatwa yo anvan ou kontinye.", reviewRequestReady: "Nou voye demann revizyon ou an an sekirite. Ekri Jovany si w bezwen ajoute yon lòt detay.", paymentUnavailable: "Nou anrejistre demann ou an, men peman sou entènèt poko konekte. Kontakte Jovany pou konfime pri final la epi resevwa lyen peman an.", submissionFailed: "Nou poko ka voye fòm sa a an sekirite. Ekri Jovany pou kontinye.", submitting: "N ap voye l an sekirite…", clearAnswers: "Efase repons mwen yo", select: "Chwazi", zeroToFive: "Chwazi yon kantite", sixPlus: "6 oswa plis", acceptEstimate: "Mwen konprann sa a se yon estimasyon. Jovany ap konfime sèvis ak pri final la anvan peman.",
    waitingForms: "Èske w ap tann lòt fòm nan menm kategori sa a?", howManyMore: "Konbyen lòt fòm w ap tann?", received: "Resevwa", pending: "Ap tann", documentChecklist: "Apèsi sou lis dokiman yo",
  },
  fr: {
    intro: "Choisissez un service et indiquez quelques informations pour commencer.", details: "Vos coordonnées", stepDescription: "Estimez vos frais de préparation fédérale.",
    service: "Service", personal: "Déclaration personnelle — à partir de 250 $", selfService: "Indépendants et freelances — à partir de 300 $", business: "Déclaration d’entreprise — demander une vérification", filingDetails: "Détails de votre déclaration",
    taxYear: "Année fiscale", fullName: "Nom complet", email: "Adresse e-mail", phone: "Téléphone", smsConsent: "Recevoir les mises à jour du service par SMS (facultatif). Des frais de messages et de données peuvent s’appliquer. Répondez STOP pour vous désabonner.", statesQuestion: "Dans quels États avez-vous vécu ou travaillé pendant l’année fiscale choisie ?",
    chooseStates: "Sélectionnez tous les États concernés", otherState: "Autre État ou lieu", stateReturn: "Avez-vous besoin d’une déclaration fiscale distincte pour un État ?", yes: "Oui", no: "Non",
    filingStatus: "Situation fiscale", dependents: "Combien de personnes à charge déclarerez-vous ?", exactCount: "Saisissez le nombre exact", taxWork: "Avez-vous exercé une activité freelance, à la tâche ou indépendante pendant l’année fiscale ?",
    ownLlc: "Avez-vous possédé une LLC pendant l’année fiscale ?", onlyOwner: "Étiez-vous l’unique propriétaire ?", elected: "La LLC a-t-elle choisi d’être imposée comme une société S ou C ?", llcActive: "La LLC a-t-elle exercé une activité pendant l’année fiscale ?",
    incomeType: "Type de revenus", chooseAll: "Sélectionnez toutes les réponses applicables", workType: "Quel type d’activité avez-vous exercé ?", describeOtherWork: "Décrivez votre autre activité", other: "Autre", describeOther: "Veuillez préciser", w2Count: "Combien de formulaires W-2 avez-vous reçus ?",
    necCount: "Combien de formulaires 1099-NEC avez-vous reçus pour toutes vos activités ?", kCount: "Combien de formulaires 1099-K avez-vous reçus pour toutes vos activités ?", miscCount: "Combien de formulaires 1099-MISC avez-vous reçus pour toutes vos activités ?", directCash: "Pour les paiements directs ou en espèces, vous pouvez indiquer 0 formulaire 1099 et déclarer les revenus dans vos registres.",
    interestCount: "Combien de formulaires 1099-INT avez-vous reçus ?", dividendCount: "Combien de formulaires 1099-DIV avez-vous reçus ?", brokerageCount: "Combien de relevés de courtage indiquent des ventes d’investissements ?", combinedNote: "Ne comptez pas deux fois un même relevé consolidé. Comptez ici les relevés combinés d’intérêts ou de dividendes uniquement s’ils ne sont pas inclus dans les investissements ci-dessous.",
    retirementCount: "Combien de formulaires 1099-R avez-vous reçus ?", socialCount: "Combien de formulaires SSA-1099 avez-vous reçus ?", unemploymentCount: "Combien de formulaires 1099-G pour chômage avez-vous reçus ?", rentalCount: "Combien de biens avez-vous loués ?",
    otherIncomeType: "Quel autre type de revenu avez-vous reçu ?", otherIncomeDescription: "Décrivez brièvement cet autre revenu", multipleBusinesses: "Avez-vous une autre activité dont les revenus et dépenses doivent être calculés séparément ?", reviewHelp: "Demander une vérification", corporateUnavailable: "La préparation des déclarations de société distinctes n’est pas disponible actuellement.",
    feeEstimate: "Estimation des frais de préparation fédérale", feeLine: "Vos frais estimés de préparation sont de", feeDisclosure: "Les frais définitifs peuvent légèrement augmenter si notre examen révèle des services supplémentaires. Nous expliquerons tout changement et confirmerons le prix final avant le paiement.",
    reviewRequired: "Un examen est nécessaire avant de confirmer le service et les frais.", reviewRequiredButton: "Demander une vérification", summaryTitle: "Votre estimation", taxPrep: "Préparation fiscale fédérale", dependentsLine: "Personnes à charge", additionalW2: "Formulaires W-2 supplémentaires", extra1099: "Formulaires 1099 professionnels supplémentaires", interestDocs: "Documents d’intérêts et dividendes", retirementDocs: "Formulaires de retraite", socialDocs: "Formulaires de sécurité sociale", unemploymentDocs: "Formulaires de chômage", investmentsLine: "Relevés d’investissement", total: "Total estimé", reviewOnly: "Tarif à confirmer après examen",
    secureNotice: "Ne saisissez aucun numéro de sécurité sociale, renseignement bancaire et ne téléversez aucun document fiscal ici. Transmettez les documents sensibles uniquement via un portail client privé fourni par Jovany.", sessionNotice: "Vos réponses restent uniquement dans cet onglet du navigateur pour vous permettre de changer de langue ou de revenir au formulaire. Elles ne sont ni envoyées ni enregistrées sur un serveur.",
    reviewBeforePayment: "Avant tout paiement, Jovany examinera votre demande et confirmera avec vous le service et le prix exacts.", continuePayment: "Continuer vers le paiement", requestEmail: "Écrire à Jovany pour continuer", estimateDisclaimer: "Cette estimation concerne uniquement la préparation fédérale. Une déclaration d’État distincte ou un service supplémentaire peut entraîner des frais séparés.",
    formIncomplete: "Veuillez remplir tous les champs obligatoires avant de continuer.", reviewRequestReady: "Votre demande a été envoyée de façon sécurisée. Écrivez à Jovany pour ajouter une information si nécessaire.", paymentUnavailable: "Votre demande a été enregistrée, mais le paiement en ligne n’est pas encore configuré. Contactez Jovany pour confirmer le tarif et recevoir un lien de paiement.", submissionFailed: "Le formulaire n’a pas pu être envoyé de façon sécurisée. Écrivez à Jovany pour continuer.", submitting: "Envoi sécurisé en cours…", clearAnswers: "Effacer mes réponses", select: "Sélectionner", zeroToFive: "Choisir un nombre", sixPlus: "6 ou plus", acceptEstimate: "Je comprends qu’il s’agit d’une estimation. Jovany confirmera le service et le tarif définitifs avant le paiement.",
    waitingForms: "Attendez-vous encore des formulaires de ce type ?", howManyMore: "Combien d’autres en attendez-vous ?", received: "Reçus", pending: "En attente", documentChecklist: "Aperçu de la liste des documents",
  },
  es: {
    intro: "Elige un servicio y comparte algunos datos para comenzar.", details: "Tus datos", stepDescription: "Calcula un estimado de la preparación federal.",
    service: "Servicio", personal: "Declaración personal — desde $250", selfService: "Autónomos y freelancers — desde $300", business: "Declaración empresarial — Solicitar revisión", filingDetails: "Datos de tu declaración",
    taxYear: "Año fiscal", fullName: "Nombre completo", email: "Correo electrónico", phone: "Teléfono", smsConsent: "Recibir actualizaciones del servicio por mensaje (opcional). Pueden aplicarse cargos por mensajes y datos. Responde STOP para cancelar.", statesQuestion: "¿En qué estados viviste o trabajaste durante el año fiscal seleccionado?",
    chooseStates: "Elige todos los estados correspondientes", otherState: "Otro estado o lugar", stateReturn: "¿Necesitas una declaración de impuestos estatal por separado?", yes: "Sí", no: "No",
    filingStatus: "Estado civil tributario", dependents: "¿Cuántos dependientes vas a declarar?", exactCount: "Escribe la cantidad exacta", taxWork: "¿Hiciste trabajo freelance, por encargo u otro trabajo por cuenta propia durante el año fiscal?",
    ownLlc: "¿Fuiste dueño de una LLC durante el año fiscal?", onlyOwner: "¿Fuiste el único dueño?", elected: "¿La LLC eligió tributar como corporación S o C?", llcActive: "¿La LLC tuvo actividad comercial durante el año fiscal?",
    incomeType: "Tipo de ingresos", chooseAll: "Elige todas las opciones correspondientes", workType: "¿Qué tipo de trabajo hiciste?", describeOtherWork: "Describe tu otro trabajo", other: "Otro", describeOther: "Especifica", w2Count: "¿Cuántos formularios W-2 recibiste?",
    necCount: "¿Cuántos formularios 1099-NEC recibiste entre todas tus actividades?", kCount: "¿Cuántos formularios 1099-K recibiste entre todas tus actividades?", miscCount: "¿Cuántos formularios 1099-MISC recibiste entre todas tus actividades?", directCash: "Si recibiste pagos directos o en efectivo, puedes indicar 0 formularios 1099 y declarar los ingresos en tus registros.",
    interestCount: "¿Cuántos documentos 1099-INT recibiste?", dividendCount: "¿Cuántos documentos 1099-DIV recibiste?", brokerageCount: "¿Cuántos estados de cuenta muestran ventas de inversiones?", combinedNote: "No cuentes dos veces el mismo estado consolidado. Cuenta aquí los estados combinados de intereses o dividendos solo si no están incluidos en inversiones abajo.",
    retirementCount: "¿Cuántos formularios 1099-R recibiste?", socialCount: "¿Cuántos formularios SSA-1099 recibiste?", unemploymentCount: "¿Cuántos formularios 1099-G por desempleo recibiste?", rentalCount: "¿Cuántas propiedades alquilaste?",
    otherIncomeType: "¿Qué otro tipo de ingresos recibiste?", otherIncomeDescription: "Describe brevemente esos ingresos", multipleBusinesses: "¿Tienes otro negocio cuyos ingresos y gastos deban calcularse por separado?", reviewHelp: "Solicitar una revisión", corporateUnavailable: "La preparación de declaraciones separadas de corporaciones no está disponible actualmente.",
    feeEstimate: "Estimado de preparación federal", feeLine: "El costo estimado de preparación es", feeDisclosure: "El precio final podría aumentar un poco si la revisión determina que necesitas servicios adicionales. Explicaremos cualquier cambio y confirmaremos el precio final antes del pago.",
    reviewRequired: "Debemos revisar el caso antes de confirmar el servicio y el precio.", reviewRequiredButton: "Solicitar una revisión", summaryTitle: "Tu estimado", taxPrep: "Preparación federal de impuestos", dependentsLine: "Dependientes", additionalW2: "Formularios W-2 adicionales", extra1099: "Formularios 1099 empresariales adicionales", interestDocs: "Documentos de intereses y dividendos", retirementDocs: "Formularios de jubilación", socialDocs: "Formularios del Seguro Social", unemploymentDocs: "Formularios de desempleo", investmentsLine: "Estados de cuenta de inversiones", total: "Total estimado", reviewOnly: "Precio por confirmar después de la revisión",
    secureNotice: "No ingreses números del Seguro Social, datos bancarios ni subas documentos tributarios aquí. Envía documentos confidenciales solo mediante un portal privado que Jovany te proporcione.", sessionNotice: "Tus respuestas se guardan solo en esta pestaña del navegador para que puedas cambiar el idioma o volver al formulario. No se envían ni guardan en un servidor.",
    reviewBeforePayment: "Antes del pago, Jovany revisará tu solicitud y confirmará contigo el servicio y el precio exactos.", continuePayment: "Continuar al pago", requestEmail: "Escribir a Jovany para continuar", estimateDisclaimer: "Este estimado es solo para preparación federal. Una declaración estatal separada u otro servicio puede tener un costo adicional.",
    formIncomplete: "Completa todos los campos obligatorios antes de continuar.", reviewRequestReady: "Tu solicitud se envió de forma segura. Escribe a Jovany si necesitas agregar algo.", paymentUnavailable: "Guardamos tu solicitud, pero el pago en línea aún no está configurado. Contacta a Jovany para confirmar el precio y recibir un enlace de pago.", submissionFailed: "Aún no pudimos enviar este formulario de forma segura. Escribe a Jovany para continuar.", submitting: "Enviando de forma segura…", clearAnswers: "Borrar mis respuestas", select: "Seleccionar", zeroToFive: "Elige una cantidad", sixPlus: "6 o más", acceptEstimate: "Entiendo que es un estimado. Jovany confirmará el servicio y el precio finales antes del pago.",
    waitingForms: "¿Todavía esperas algún formulario de este tipo?", howManyMore: "¿Cuántos más esperas?", received: "Recibidos", pending: "Pendientes", documentChecklist: "Vista previa de la lista de documentos",
  },
};

function countValue(choice: CountValue, exact: string) {
  if (choice === "6+") return Number(exact || 0);
  return Number(choice || 0);
}

export default function BookingForm() {
  const { t, language } = useLanguage();
  const m = copy[language];
  const searchParams = useSearchParams();
  const requestedService = searchParams.get("service") ?? "";
  const validServices: Service[] = ["personal-tax-return", "self-employed-freelance", "business-tax-return"];
  const initialService = validServices.includes(requestedService as Service) ? requestedService as Service : "";
  const [form, setForm] = useState<Intake>(() => ({ ...blankIntake, service: initialService }));
  const [hydrated, setHydrated] = useState(false);
  const [estimateShown, setEstimateShown] = useState(false);
  const [estimateAccepted, setEstimateAccepted] = useState(false);
  const [policyVersion, setPolicyVersion] = useState<string | null>(null);
  const [acceptedLanguage, setAcceptedLanguage] = useState<Language | null>(null);
  const policyAccepted = acceptedLanguage === language;
  const [policyLoaded, setPolicyLoaded] = useState(false);
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/policies/current", { signal: controller.signal, cache: "no-store" })
      .then((response) => { if (!response.ok) throw new Error("Policy lookup failed"); return response.json() as Promise<{ version: string | null }>; })
      .then((data) => { setPolicyVersion(data.version); setPolicyLoaded(true); })
      .catch(() => { /* Keep submission disabled if policy status cannot be determined. */ });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const restore = () => {
      if (cancelled) return;
      try {
        const saved = window.sessionStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<Intake>;
          setForm({ ...blankIntake, ...parsed, service: validServices.includes(parsed.service as Service) ? parsed.service as Service : initialService });
        }
      } catch {
        try { window.sessionStorage.removeItem(storageKey); } catch { /* Storage may be unavailable in private browsing. */ }
      }
      setHydrated(true);
    };
    const timer = window.setTimeout(restore, 0);
    return () => { cancelled = true; window.clearTimeout(timer); };
  // The query is a one-time entry hint; an existing same-tab draft takes precedence.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.sessionStorage.setItem(storageKey, JSON.stringify(form));
  }, [form, hydrated]);

  const update = <K extends keyof Intake,>(key: K, value: Intake[K]) => setForm((current) => ({ ...current, [key]: value }));
  const isBusiness = form.service === "business-tax-return";
  const isSelfEmployed = form.freelance === "yes" || form.incomes.includes("Self-employment / Freelance");
  const setFreelance = (value: string) => setForm((current) => ({
    ...current,
    freelance: value,
    incomes: value === "yes" ? [...new Set([...current.incomes, "Self-employment / Freelance"])] : current.incomes.filter((item) => item !== "Self-employment / Freelance"),
  }));
  const toggle = (key: "incomes" | "workTypes" | "otherIncomeTypes", value: string) => setForm((current) => ({
    ...current,
    [key]: current[key].includes(value) ? current[key].filter((item) => item !== value) : [...current[key], value],
    ...(key === "incomes" && value === "Self-employment / Freelance" ? { freelance: current.incomes.includes(value) ? "no" : "yes" } : {}),
  }));

  const received = useMemo(() => ({
    w2: countValue(form.w2, form.w2Exact), nec: countValue(form.nec, form.necExact),
    k: countValue(form.k, form.kExact), misc: countValue(form.misc, form.miscExact),
    interest: countValue(form.interest, form.interestExact), dividends: countValue(form.dividends, form.dividendsExact),
    retirement: countValue(form.retirement, form.retirementExact), social: countValue(form.socialSecurity, form.socialSecurityExact),
    unemployment: countValue(form.unemployment, form.unemploymentExact), investments: countValue(form.investments, form.investmentsExact),
    properties: countValue(form.properties, form.propertiesExact), dependents: countValue(form.dependents, form.dependentExact),
  }), [form]);
  const pendingCount = useCallback((key: DocumentKey) => form.pending[key]?.waiting === "yes"
    ? countValue(form.pending[key]?.count ?? "", form.pending[key]?.exact ?? "") : 0, [form.pending]);
  const counts = useMemo(() => ({
    ...received,
    w2: received.w2 + pendingCount("w2"), nec: received.nec + pendingCount("nec"),
    k: received.k + pendingCount("k"), misc: received.misc + pendingCount("misc"),
    interest: received.interest + pendingCount("interest"), dividends: received.dividends + pendingCount("dividends"),
    retirement: received.retirement + pendingCount("retirement"), social: received.social + pendingCount("socialSecurity"),
    unemployment: received.unemployment + pendingCount("unemployment"), investments: received.investments + pendingCount("investments"),
  }), [received, pendingCount]);

  const reviewReasons = useMemo(() => {
    const reasons: string[] = [];
    if (isBusiness) reasons.push("corporate");
    if (form.needsStateReturn === "yes") reasons.push("state-return");
    if (form.llc === "yes" && (form.llcOwner === "no" || form.llcElection === "yes" || form.llcActivity === "no")) reasons.push("llc");
    if (form.incomes.includes("Rental income") || counts.properties > 0) reasons.push("rental");
    if (form.otherIncomeTypes.length > 0 || form.incomes.includes("Other")) reasons.push("other-income");
    if (form.workTypes.includes("Other")) reasons.push("other-work");
    if (form.moreBusinesses === "yes") reasons.push("multiple-businesses");
    return reasons;
  }, [counts.properties, form, isBusiness]);

  const estimatedTotal = useMemo(() => {
    const base = isSelfEmployed || form.service === "self-employed-freelance" ? 300 : 250;
    const extra1099 = isSelfEmployed ? Math.max(0, counts.nec + counts.k + counts.misc - 1) * 10 : 0;
    return base + counts.dependents * 25 + Math.max(0, counts.w2 - 1) * 10
      + counts.nec * 0 + extra1099 + counts.interest * 10 + counts.dividends * 10
      + counts.retirement * 15 + counts.social * 10 + counts.unemployment * 10 + counts.investments * 35;
  }, [counts, form.service, isSelfEmployed]);

  const needsExtraCount = (choice: CountValue, exact: string) => choice === "6+" && (!/^\d+$/.test(exact) || Number(exact) < 6);
  const validate = (formElement: HTMLFormElement) => {
    if (!formElement.reportValidity()) return false;
    if (!isBusiness && form.states.length === 0) {
      setNotice(m.formIncomplete);
      return false;
    }
    const countPairs: [CountValue, string][] = [
      [form.dependents, form.dependentExact], [form.w2, form.w2Exact], [form.nec, form.necExact], [form.k, form.kExact], [form.misc, form.miscExact],
      [form.interest, form.interestExact], [form.dividends, form.dividendsExact], [form.retirement, form.retirementExact],
      [form.socialSecurity, form.socialSecurityExact], [form.unemployment, form.unemploymentExact], [form.investments, form.investmentsExact],
      [form.properties, form.propertiesExact],
    ];
    if (countPairs.some(([choice, exact]) => needsExtraCount(choice, exact))) {
      setNotice(m.formIncomplete);
      return false;
    }
    const pendingDocuments = Object.values(form.pending);
    if (pendingDocuments.some((entry) => entry?.waiting === "yes" && (!entry.count || countValue(entry.count, entry.exact) < 1 || needsExtraCount(entry.count, entry.exact)))) {
      setNotice(m.formIncomplete);
      return false;
    }
    if (!isBusiness && (!form.filingStatus || form.dependents === "" || !form.freelance || form.incomes.length === 0)) {
      setNotice(m.formIncomplete);
      return false;
    }
    if (isSelfEmployed && (form.workTypes.length === 0 || (form.workTypes.includes("Other") && !form.workOther.trim()))) {
      setNotice(m.formIncomplete);
      return false;
    }
    if (form.incomes.includes("Other") && (!form.otherIncomeTypes.length || (form.otherIncomeTypes.includes("Other") && !form.otherIncome.trim()))) {
      setNotice(m.formIncomplete);
      return false;
    }
    if (form.llc === "yes" && (!form.llcOwner || (form.llcOwner === "yes" && (!form.llcElection || !form.llcActivity)))) {
      setNotice(m.formIncomplete);
      return false;
    }
    return true;
  };

  const prepareRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const website = String(new FormData(event.currentTarget).get("website") ?? "");
    setNotice("");
    if (!validate(event.currentTarget)) return;
    if (!policyLoaded || (policyVersion && !policyAccepted)) { setNotice(m.formIncomplete); return; }
    if (!reviewReasons.length && !estimateShown) {
      setEstimateShown(true);
      return;
    }
    if (!reviewReasons.length && !estimateAccepted) {
      setNotice(m.formIncomplete);
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch("/api/tax-intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ form, website, policy: { version: policyVersion, language, accepted: policyAccepted } }),
      });
      const result = await response.json() as { status?: string; checkoutUrl?: string; paymentSetupNeeded?: boolean };
      if (!response.ok) throw new Error("submission_failed");
      if (result.checkoutUrl) {
        window.location.assign(result.checkoutUrl);
        return;
      }
      setNotice(result.paymentSetupNeeded ? m.paymentUnavailable : m.reviewRequestReady);
    } catch {
      setNotice(m.submissionFailed);
    } finally {
      setSubmitting(false);
    }
  };

  const clear = () => {
    window.sessionStorage.removeItem(storageKey);
    setForm({ ...blankIntake, service: initialService });
    setEstimateShown(false);
    setEstimateAccepted(false);
    setAcceptedLanguage(null);
    setNotice("");
  };

  const money = (value: number) => new Intl.NumberFormat(language === "fr" ? "fr-FR" : language === "es" ? "es-US" : language === "ht" ? "ht-HT" : "en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
  const numberOptions: CountValue[] = ["0", "1", "2", "3", "4", "5", "6+"];
  const countControl = (label: string, id: string, value: CountValue, onChange: (next: CountValue) => void, exact: string, onExactChange: (next: string) => void) => (
    <div>
      <label className={labelClass} htmlFor={id}>{label}</label>
      <select id={id} className={fieldClass} value={value} onChange={(event) => onChange(event.target.value as CountValue)} required>
        <option value="">{m.select}</option>
        {numberOptions.map((value) => <option key={value} value={value}>{value === "6+" ? m.sixPlus : value}</option>)}
      </select>
      {value === "6+" && <label className="mt-2 block text-xs font-semibold text-slate-600">{m.exactCount}<input className={fieldClass} type="number" min={6} step={1} inputMode="numeric" value={exact} onChange={(event) => onExactChange(event.target.value)} required /></label>}
    </div>
  );
  const countField = (label: string, key: keyof Intake, exactKey: keyof Intake) => countControl(
    label, String(key), form[key] as CountValue, (value) => update(key, value as Intake[typeof key]), form[exactKey] as string,
    (value) => update(exactKey, value as Intake[typeof exactKey]),
  );
  const documentCountField = (label: string, key: DocumentKey, countKey: keyof Intake, exactKey: keyof Intake) => {
    const pending = form.pending[key] ?? { waiting: "", count: "" as CountValue, exact: "" };
    const updatePending = (field: keyof PendingDocument, value: string) => setForm((current) => {
      const next: PendingDocument = { ...(current.pending[key] ?? { waiting: "", count: "" as CountValue, exact: "" }) };
      if (field === "waiting") next.waiting = value;
      if (field === "count") next.count = value as CountValue;
      if (field === "exact") next.exact = value;
      return { ...current, pending: { ...current.pending, [key]: next } };
    });
    return <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3">
      {countField(label, countKey, exactKey)}
      {radio(m.waitingForms, pending.waiting, (value) => setForm((current) => ({ ...current, pending: { ...current.pending, [key]: { ...(current.pending[key] ?? { waiting: "", count: "" as CountValue, exact: "" }), waiting: value, ...(value === "no" ? { count: "" as CountValue, exact: "" } : {}) } } })), `waiting-${key}`)}
      {pending.waiting === "yes" && countControl(m.howManyMore, `pending-${key}`, pending.count, (value) => updatePending("count", value), pending.exact, (value) => updatePending("exact", value))}
    </div>;
  };

  const radio = (label: string, value: string, onChange: (next: string) => void, name: string, options: { value: string; label: string }[] = [{ value: "yes", label: m.yes }, { value: "no", label: m.no }]) => (
    <fieldset>
      <legend className={labelClass}>{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option.value} className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${value === option.value ? "border-[#101B35] bg-[#101B35] text-white" : "border-slate-200 bg-white text-slate-700 hover:border-[#145DFF]"}`}>
            <input className="sr-only" type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} required />{option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );

  const checkList = (items: string[], selected: string[], onToggle: (value: string) => void, disabled?: string[]) => (
    <div className="mt-2 grid gap-2 rounded-2xl border border-slate-200 bg-white p-3 sm:grid-cols-2">
      {items.map((item) => (
        <label key={item} className={`flex min-h-10 items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-700 ${disabled?.includes(item) ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:bg-slate-50"}`}>
          <input type="checkbox" checked={selected.includes(item)} disabled={disabled?.includes(item)} onChange={() => onToggle(item)} className="size-4 accent-[#145DFF]" />
          {t(item)}
        </label>
      ))}
    </div>
  );

  const feeRows: { label: string; amount: number }[] = [
    { label: m.taxPrep, amount: isSelfEmployed || form.service === "self-employed-freelance" ? 300 : 250 },
    ...(counts.dependents ? [{ label: `${m.dependentsLine} (${counts.dependents})`, amount: counts.dependents * 25 }] : []),
    ...(counts.w2 > 1 ? [{ label: `${m.additionalW2} (${counts.w2 - 1})`, amount: (counts.w2 - 1) * 10 }] : []),
    ...(isSelfEmployed && counts.nec + counts.k + counts.misc > 1 ? [{ label: `${m.extra1099} (${counts.nec + counts.k + counts.misc - 1})`, amount: (counts.nec + counts.k + counts.misc - 1) * 10 }] : []),
    ...(counts.interest + counts.dividends ? [{ label: m.interestDocs, amount: (counts.interest + counts.dividends) * 10 }] : []),
    ...(counts.retirement ? [{ label: `${m.retirementDocs} (${counts.retirement})`, amount: counts.retirement * 15 }] : []),
    ...(counts.social ? [{ label: `${m.socialDocs} (${counts.social})`, amount: counts.social * 10 }] : []),
    ...(counts.unemployment ? [{ label: `${m.unemploymentDocs} (${counts.unemployment})`, amount: counts.unemployment * 10 }] : []),
    ...(counts.investments ? [{ label: `${m.investmentsLine} (${counts.investments})`, amount: counts.investments * 35 }] : []),
  ];

  const renderInput = (label: string, key: keyof Intake, type = "text", placeholder = "") => (
    <label className={labelClass}>{label}<input className={fieldClass} type={type} value={form[key] as string} onChange={(event) => update(key, event.target.value as Intake[typeof key])} placeholder={placeholder} required /></label>
  );

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#F5F7FB] px-4 pb-16 pt-28 sm:px-6 sm:pb-20 lg:pt-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 bg-cover bg-center opacity-20" style={{ backgroundImage: "url('/Back image.jpg')" }} />
      <div className="relative z-10 mx-auto max-w-[1080px]">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#145DFF]">{t("2027 Tax Filing Season")}</p>
          <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-[-0.045em] text-[#101B35] sm:text-4xl">{t("Book Appointment")}</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">{m.intro}</p>
        </header>

        <div className="mx-auto mt-7 max-w-4xl rounded-[1.75rem] border border-slate-200 bg-white p-3 shadow-[0_18px_55px_rgba(16,27,53,0.09)] sm:mt-9 sm:p-7">
          <div className="flex items-center gap-3 rounded-2xl bg-[#F7F8FB] px-4 py-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#101B35] text-xs font-bold text-white">1</span>
            <div><p className="text-sm font-extrabold text-[#101B35]">{m.details}</p><p className="text-xs text-slate-500">{m.stepDescription}</p></div>
            <button type="button" onClick={clear} className="ml-auto text-xs font-semibold text-slate-500 underline underline-offset-2 hover:text-[#145DFF]">{m.clearAnswers}</button>
          </div>

          <form onSubmit={prepareRequest} className="mt-6 space-y-7">
            <label aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">Leave this field empty<input tabIndex={-1} autoComplete="off" name="website" /></label>
            <section className="space-y-4">
              <SectionTitle>{m.details}</SectionTitle>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>{m.service}<select className={fieldClass} value={form.service} onChange={(event) => { const value = event.target.value as Service | ""; update("service", value); if (value === "self-employed-freelance") setFreelance("yes"); setNotice(""); }} required>
                  <option value="">{m.select}</option><option value="personal-tax-return">{m.personal}</option><option value="self-employed-freelance">{m.selfService}</option><option value="business-tax-return">{m.business}</option>
                </select></label>
                <label className={labelClass}>{m.taxYear}<select className={fieldClass} value={form.taxYear} onChange={(event) => update("taxYear", event.target.value)}>{["2025", "2024", "2023"].map((year) => <option key={year} value={year}>{year}</option>)}</select></label>
                {renderInput(m.fullName, "fullName", "text", t("Enter your full name"))}
                {renderInput(m.email, "email", "email", t("Enter your email address"))}
                {renderInput(m.phone, "phone", "tel", t("Enter your phone number"))}
                <label className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600 sm:col-span-2"><input type="checkbox" checked={form.smsConsent} onChange={(event) => update("smsConsent", event.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[#145DFF]" /><span>{m.smsConsent}</span></label>
              </div>
              {!isBusiness && <>
                <fieldset><legend className={labelClass}>{m.statesQuestion}</legend><p className="mt-1 text-xs text-slate-500">{m.chooseStates}</p>
                  <div className="mt-2 grid max-h-56 gap-1 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 sm:grid-cols-3">
                    {[...states, ["OTHER", m.other] as const].map(([code, label]) => <label key={code} className="flex items-center gap-2 rounded px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-50"><input type="checkbox" checked={form.states.includes(code)} onChange={() => update("states", form.states.includes(code) ? form.states.filter((state) => state !== code) : [...form.states, code])} className="size-4 accent-[#145DFF]" />{label}</label>)}
                  </div>
                  {form.states.includes("OTHER") && renderInput(m.otherState, "otherState")}
                </fieldset>
                {radio(m.stateReturn, form.needsStateReturn, (value) => update("needsStateReturn", value), "needsStateReturn")}
              </>}
            </section>

            {isBusiness ? <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950">
              <p className="font-bold">{m.corporateUnavailable}</p><p className="mt-2">{m.reviewBeforePayment}</p>
            </section> : <>
              <section className="space-y-4 border-t border-slate-100 pt-6">
                <SectionTitle>{m.filingDetails}</SectionTitle>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className={labelClass}>{m.filingStatus}<select className={fieldClass} value={form.filingStatus} onChange={(event) => update("filingStatus", event.target.value)} required>
                    <option value="">{m.select}</option>{filingStatuses.map((status) => <option key={status} value={status}>{t(status)}</option>)}
                  </select><a href="mailto:services@speakwithjovany.com?subject=Filing%20status%20help" className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#145DFF] underline underline-offset-2"><CircleHelp size={13} />{m.reviewHelp}</a></label>
                  <div>{countField(m.dependents, "dependents", "dependentExact")}</div>
                </div>
                {radio(m.taxWork, form.freelance, setFreelance, "freelance")}
                {radio(m.ownLlc, form.llc, (value) => { update("llc", value); if (value === "no") { update("llcOwner", ""); update("llcElection", ""); update("llcActivity", ""); } }, "llc")}
                {form.llc === "yes" && <div className="space-y-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  {radio(m.onlyOwner, form.llcOwner, (value) => update("llcOwner", value), "llcOwner")}
                  {form.llcOwner === "yes" && <>{radio(m.elected, form.llcElection, (value) => update("llcElection", value), "llcElection")}{radio(m.llcActive, form.llcActivity, (value) => update("llcActivity", value), "llcActivity")}</>}
                </div>}
              </section>

              <section className="space-y-4 border-t border-slate-100 pt-6">
                <SectionTitle>{m.incomeType}</SectionTitle>
                <div><p className="text-xs text-slate-500">{m.chooseAll}</p>{checkList(incomeOptions, form.incomes, (value) => toggle("incomes", value), isSelfEmployed ? ["Self-employment / Freelance"] : undefined)}</div>
                {isSelfEmployed && <div className="space-y-4 rounded-2xl border border-blue-100 bg-blue-50/50 p-4">
                  <div><p className={labelClass}>{m.workType}</p>{checkList(workTypes, form.workTypes, (value) => toggle("workTypes", value))}</div>
                  {form.workTypes.includes("Other") && renderInput(m.describeOtherWork, "workOther")}
                  <div className="grid gap-4 sm:grid-cols-3">
                    {documentCountField(m.necCount, "nec", "nec", "necExact")}{documentCountField(m.kCount, "k", "k", "kExact")}{documentCountField(m.miscCount, "misc", "misc", "miscExact")}
                  </div>
                  <p className="text-xs leading-5 text-slate-600">{m.directCash}</p>
                  {radio(m.multipleBusinesses, form.moreBusinesses, (value) => update("moreBusinesses", value), "moreBusinesses")}
                </div>}
                {form.incomes.includes("Wages (W-2)") && documentCountField(m.w2Count, "w2", "w2", "w2Exact")}
                {form.incomes.includes("Interest / Dividends") && <div className="grid gap-4 sm:grid-cols-2">{documentCountField(m.interestCount, "interest", "interest", "interestExact")}{documentCountField(m.dividendCount, "dividends", "dividends", "dividendsExact")}</div>}
                {form.incomes.includes("Investments / Capital gains") && <div><div>{documentCountField(m.brokerageCount, "investments", "investments", "investmentsExact")}</div><p className="mt-2 text-xs leading-5 text-slate-500">{m.combinedNote}</p></div>}
                {form.incomes.includes("Retirement / Social Security") && <div className="grid gap-4 sm:grid-cols-2">{documentCountField(m.retirementCount, "retirement", "retirement", "retirementExact")}{documentCountField(m.socialCount, "socialSecurity", "socialSecurity", "socialSecurityExact")}</div>}
                {form.incomes.includes("Unemployment") && documentCountField(m.unemploymentCount, "unemployment", "unemployment", "unemploymentExact")}
                {form.incomes.includes("Rental income") && countField(m.rentalCount, "properties", "propertiesExact")}
                {form.incomes.includes("Other") && <div><p className={labelClass}>{m.otherIncomeType}</p>{checkList(otherIncomeOptions, form.otherIncomeTypes, (value) => toggle("otherIncomeTypes", value))}{form.otherIncomeTypes.length > 0 && renderInput(m.otherIncomeDescription, "otherIncome")}</div>}
                {form.incomes.length === 0 && <p className="text-xs text-slate-500">{m.chooseAll}</p>}
              </section>
            </>}

            <aside className="flex gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 px-4 py-4 text-xs leading-5 text-slate-700">
              <LockKeyhole size={17} className="mt-0.5 shrink-0 text-[#145DFF]" aria-hidden="true" />
              <div><p>{m.secureNotice}</p><p className="mt-2 text-slate-500">{m.sessionNotice}</p></div>
            </aside>

            {!isBusiness && reviewReasons.length === 0 && estimateShown && <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-live="polite">
              <h2 className="text-lg font-extrabold text-[#101B35]">{m.summaryTitle}</h2>
              <div className="mt-4 space-y-2.5">
                {feeRows.map((row) => <div key={row.label} className="flex justify-between gap-4 text-sm text-slate-600"><span>{row.label}</span><span className="font-semibold text-[#101B35]">{money(row.amount)}</span></div>)}
                <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-[#101B35]"><span>{m.total}</span><span>{money(estimatedTotal)}</span></div>
              </div>
              <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-700">{m.feeLine} <strong>{money(estimatedTotal)}</strong>. {m.feeDisclosure}</p>
              <p className="mt-3 text-xs leading-5 text-slate-500">{m.estimateDisclaimer}</p>
              {(() => {
                const documents = [
                  { key: "w2" as const, label: "W-2", selected: form.incomes.includes("Wages (W-2)"), received: received.w2 },
                  { key: "nec" as const, label: "1099-NEC", selected: isSelfEmployed, received: received.nec },
                  { key: "k" as const, label: "1099-K", selected: isSelfEmployed, received: received.k },
                  { key: "misc" as const, label: "1099-MISC", selected: isSelfEmployed, received: received.misc },
                  { key: "interest" as const, label: "1099-INT", selected: form.incomes.includes("Interest / Dividends"), received: received.interest },
                  { key: "dividends" as const, label: "1099-DIV", selected: form.incomes.includes("Interest / Dividends"), received: received.dividends },
                  { key: "retirement" as const, label: "1099-R", selected: form.incomes.includes("Retirement / Social Security"), received: received.retirement },
                  { key: "socialSecurity" as const, label: "SSA-1099", selected: form.incomes.includes("Retirement / Social Security"), received: received.social },
                  { key: "unemployment" as const, label: "1099-G", selected: form.incomes.includes("Unemployment"), received: received.unemployment },
                  { key: "investments" as const, label: "Brokerage statements", selected: form.incomes.includes("Investments / Capital gains"), received: received.investments },
                ].filter((document) => document.selected && (document.received > 0 || pendingCount(document.key) > 0));
                return documents.length > 0 && <div className="mt-5 rounded-xl border border-slate-200 p-4">
                  <h3 className="text-sm font-extrabold text-[#101B35]">{m.documentChecklist}</h3>
                  <ul className="mt-2 space-y-2 text-xs text-slate-600">{documents.map((document) => <li key={document.key} className="flex flex-wrap justify-between gap-x-3 gap-y-1"><span>{document.label}</span><span>{m.received}: {document.received} · {m.pending}: {pendingCount(document.key)}</span></li>)}</ul>
                </div>;
              })()}
              <p className="mt-3 text-xs font-semibold text-[#101B35]">{m.reviewBeforePayment}</p>
              <label className="mt-4 flex cursor-pointer items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-5 text-slate-700">
                <input type="checkbox" checked={estimateAccepted} onChange={(event) => setEstimateAccepted(event.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[#145DFF]" />
                <span>{m.acceptEstimate}</span>
              </label>
            </section>}
            {(reviewReasons.length > 0 || isBusiness) && <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950" aria-live="polite">
              <h2 className="font-extrabold">{m.reviewRequired}</h2><p className="mt-2">{m.reviewBeforePayment}</p>
            </section>}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-5 text-slate-700">
              <Link href="/policies#tax" className="font-bold text-[#145DFF] underline">{t("Policies")}</Link>
              {policyVersion && <label className="mt-2 flex items-start gap-2"><input type="checkbox" required checked={policyAccepted} onChange={(event) => setAcceptedLanguage(event.target.checked ? language : null)} className="mt-0.5 size-4 shrink-0 accent-[#145DFF]" /><span>{t("I have read and accept the applicable policies.")}</span></label>}
            </div>
            <button type="submit" disabled={submitting || !policyLoaded || Boolean(policyVersion && !policyAccepted)} className="group flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#101B35] px-5 py-3 text-sm font-extrabold text-white shadow-[0_8px_22px_rgba(16,27,53,0.18)] transition hover:bg-[#145DFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70">
              {submitting ? m.submitting : isBusiness || reviewReasons.length > 0 ? m.reviewRequiredButton : estimateShown ? m.continuePayment : m.feeEstimate}
              {isBusiness || reviewReasons.length > 0 ? <ArrowRight size={17} /> : <CalendarDays size={17} />}
            </button>
            {notice && <div role="status" aria-live="polite" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">{notice}{notice === m.paymentUnavailable || notice === m.reviewRequestReady || notice === m.submissionFailed ? <a className="ml-1 font-bold underline underline-offset-2" href="mailto:services@speakwithjovany.com?subject=Tax%20service%20request">{m.requestEmail}</a> : null}</div>}
          </form>
        </div>
      </div>
    </main>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-base font-extrabold tracking-tight text-[#101B35] sm:text-lg">{children}</h2>;
}
