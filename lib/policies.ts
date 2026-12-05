import type { Language } from "@/lib/i18n";

export type PolicyId = "privacy" | "terms" | "cancellation";
export type PolicySection = { heading: string; body: string };
export type PolicyCopy = { title: string; sections: PolicySection[] };

export const policyCopy: Record<PolicyId, Record<Language, PolicyCopy>> = {
  cancellation: {
    fr: {
      title: "Annulation et remboursement",
      sections: [
        { heading: "Annuler ou déplacer un rendez-vous", body: "Utilisez le lien prévu dans votre confirmation, s’il y en a un, ou écrivez à Jovany G. Estinvil à services@speakwithjovany.com. Indiquez votre nom et la date du rendez-vous. Si vous l’avez manqué, contactez Jovany pour choisir un autre créneau disponible." },
        { heading: "Avant le début du travail", body: "Si vous annulez avant que Jovany ait commencé la prestation payée, vous recevrez un remboursement intégral de la somme versée pour cette prestation." },
        { heading: "Une fois le travail commencé", body: "Si vous annulez en cours de prestation, Jovany vous expliquera le travail déjà effectué et le calcul des honoraires selon les conditions tarifaires que vous avez acceptées. Toute avance supérieure au montant dû pour le travail effectué vous sera remboursée. Si la prestation convenue est terminée et vous a été remise, les honoraires convenus restent dus." },
        { heading: "Si Jovany annule", body: "Si Jovany annule votre rendez-vous, vous pourrez choisir un autre créneau disponible. S’il ne peut pas assurer la prestation convenue, il vous remboursera la somme versée pour le travail non fourni." },
        { heading: "Demander un remboursement", body: "Écrivez à services@speakwithjovany.com en indiquant votre nom, la date du paiement et le numéro de facture ou de reçu. Jovany vous communiquera sa décision par écrit et expliquera toute retenue. Cette politique concerne les frais de service. Les remboursements d’impôt relèvent de l’IRS ou de l’administration fiscale de l’État concerné." },
      ],
    },
    ht: {
      title: "Règ pou anile ak pou jwenn lajan w tounen",
      sections: [
        { heading: "Si w bezwen anile oswa deplase randevou w", body: "Sèvi ak lyen ki nan mesaj konfimasyon an, si gen youn, oswa ekri Jovany G. Estinvil nan services@speakwithjovany.com. Bay non w ak dat randevou a. Si w rate randevou a, kontakte Jovany pou w chwazi yon lòt lè ki disponib." },
        { heading: "Si travay la poko kòmanse", body: "Si w anile anvan Jovany kòmanse travay ou te peye pou li a, l ap remèt ou tout lajan ou te peye pou sèvis sa a." },
        { heading: "Si travay la deja kòmanse", body: "Si w anile apre Jovany kòmanse, l ap esplike w ki pati nan travay la li fè deja ak kijan li kalkile pri pati sa a dapre kondisyon ou te aksepte yo. Si w te peye plis pase sa travay ki deja fèt la koute, l ap remèt ou diferans lan. Si l fin fè travay nou te dakò sou li a epi li remèt ou li, ou dwe peye tout pri nou te dakò a." },
        { heading: "Si se Jovany ki anile", body: "Si Jovany anile randevou w, ou ka chwazi yon lòt lè ki disponib. Si l pa ka ba w sèvis nou te dakò sou li a, l ap remèt ou lajan ou te peye pou pati li pa t fè a." },
        { heading: "Kijan pou w mande lajan w tounen", body: "Ekri services@speakwithjovany.com. Bay non w, dat ou te peye a ak nimewo fakti a oswa resi a. Jovany ap reponn ou alekri. Si l kenbe yon pati nan lajan an, l ap di w poukisa. Règ sa yo konsène lajan ou peye pou sèvis la. Pou lajan taks ou ka gen pou resevwa apre deklarasyon w lan, se IRS oswa sèvis taks eta a ki jere sa." },
      ],
    },
    en: {
      title: "Cancellation & Refund Policy",
      sections: [
        { heading: "Canceling or rescheduling", body: "Use the link in your confirmation, if available, or email Jovany G. Estinvil at services@speakwithjovany.com. Include your name and appointment date. If you miss your appointment, contact Jovany to choose another available time." },
        { heading: "Before work begins", body: "If you cancel before Jovany begins the paid service, you will receive a full refund of the amount paid for that service." },
        { heading: "After work begins", body: "If you cancel after work begins, Jovany will explain what has been completed and how the charge was calculated under the fee terms you accepted. Any prepayment above the charge for completed work will be refunded. If the agreed service has been completed and delivered to you, the agreed fee remains due." },
        { heading: "If Jovany cancels", body: "If Jovany cancels your appointment, you may choose another available time. If Jovany cannot provide the agreed service, you will receive a refund of the amount paid for work that was not delivered." },
        { heading: "Requesting a refund", body: "Email services@speakwithjovany.com with your name, payment date, and invoice or receipt number. Jovany will confirm the decision in writing and explain any amount retained. This policy covers service fees. The IRS or the relevant state tax agency handles any tax refund arising from your return." },
      ],
    },
    es: {
      title: "Cancelaciones y reembolsos",
      sections: [
        { heading: "Cancelar o cambiar una cita", body: "Use el enlace de su confirmación, si está disponible, o escriba a Jovany G. Estinvil a services@speakwithjovany.com. Incluya su nombre y la fecha de la cita. Si faltó a su cita, contacte a Jovany para elegir otro horario disponible." },
        { heading: "Antes de que comience el trabajo", body: "Si cancela antes de que Jovany comience el servicio pagado, recibirá el reembolso íntegro de lo que pagó por ese servicio." },
        { heading: "Una vez iniciado el trabajo", body: "Si cancela después de que comience el trabajo, Jovany le explicará qué parte se completó y cómo se calculó el cargo según las condiciones de pago que usted aceptó. Se le devolverá la parte de su anticipo que supere el cargo por el trabajo realizado. Si el servicio acordado se completó y se le entregó, deberá cubrir los honorarios convenidos." },
        { heading: "Si Jovany cancela", body: "Si Jovany cancela su cita, podrá elegir otro horario disponible. Si no puede prestar el servicio acordado, le devolverá el importe pagado por el trabajo que no se le entregó." },
        { heading: "Cómo solicitar un reembolso", body: "Escriba a services@speakwithjovany.com con su nombre, la fecha del pago y el número de factura o recibo. Jovany le comunicará la decisión por escrito y le explicará cualquier importe retenido. Esta política se aplica a los honorarios del servicio. El IRS o la agencia tributaria estatal correspondiente se encarga de cualquier reembolso de impuestos que resulte de su declaración." },
      ],
    },
  },
  privacy: {
    fr: {
      title: "Politique de confidentialité",
      sections: [
        { heading: "Les renseignements que vous fournissez", body: "Lorsque vous créez un compte, demandez un devis ou prenez rendez-vous, Jovany G. Estinvil recueille les renseignements que vous saisissez. Il peut s’agir de vos coordonnées, du service souhaité, de l’année d’imposition et de précisions sur votre situation fiscale. Ils servent à vous répondre, à établir votre devis et à organiser votre rendez-vous." },
        { heading: "Rendez-vous et pièces fiscales", body: "Google Calendar sert à fixer les rendez-vous. Indiquez-y seulement les renseignements demandés pour la réservation. Déposez vos déclarations, formulaires W-2 et 1099, pièces d’identité, coordonnées bancaires et renseignements sur les personnes à charge dans votre portail client privé. Évitez de les envoyer, ainsi que votre numéro de sécurité sociale américain (SSN), par courriel ordinaire, par WhatsApp, dans un formulaire public ou dans les notes du rendez-vous." },
        { heading: "Utilisation et transmission", body: "Jovany utilise vos renseignements pour fournir le service demandé, traiter les paiements, délivrer des reçus, vous aider à déposer votre déclaration avec votre autorisation et conserver les documents exigés. Les prestataires qui interviennent peuvent recevoir les renseignements nécessaires à leur tâche, dans les limites prévues par la loi." },
        { heading: "Vos renseignements fiscaux et LIMBIZ™", body: "Vous pouvez découvrir les services aux entreprises de LIMBIZ™ sur limbiz.us. Cette visite ne nous autorise ni à transmettre vos documents fiscaux à LIMBIZ™ ni à utiliser votre déclaration pour vous proposer d’autres services. Lorsque votre consentement est requis, Jovany vous le demandera séparément, avant l’utilisation ou la transmission concernée." },
        { heading: "Questions et corrections", body: "Écrivez à services@speakwithjovany.com pour poser une question, corriger vos coordonnées ou signaler un document envoyé au mauvais endroit. Décrivez brièvement la situation, sans joindre de pièce sensible. Jovany pourra vous demander de confirmer votre identité avant de discuter de votre dossier." },
      ],
    },
    ht: {
      title: "Règ sou enfòmasyon pèsonèl ou",
      sections: [
        { heading: "Enfòmasyon ou bay", body: "Lè w kreye yon kont, mande konbyen yon sèvis ap koute oswa pran yon randevou, Jovany G. Estinvil resevwa enfòmasyon ou antre yo. Sa ka gen ladan l non w, imel ou, nimewo telefòn ou, sèvis ou chwazi a, ane w ap fè taks pou li a ak kèk detay sou deklarasyon ou bezwen fè a. Jovany sèvi ak yo pou l reponn ou, ba w pri sèvis la epi òganize randevou w." },
        { heading: "Randevou ak dokiman taks", body: "Se sou Google Calendar ou chwazi jou ak lè randevou w. Mete sèlman sa yo mande pou rezève plas la. Pou deklarasyon taks ou, fòm W-2 ak 1099, pyès idantite w, enfòmasyon sou kont labank ou oswa sou moun ki sou kont ou nan deklarasyon an, sèvi ak espas prive yo ba w pou dokiman w yo. Pa mete dokiman sa yo ni nimewo Sekirite Sosyal ou (SSN) nan nòt randevou a, nan fòm piblik, nan imel òdinè oswa sou WhatsApp." },
        { heading: "Ki jan Jovany sèvi ak enfòmasyon w yo", body: "Jovany sèvi ak yo pou l ba w sèvis ou mande a, trete peman w, ba w resi, ede w voye deklarasyon an lè w bay otorizasyon w epi konsève dokiman lalwa mande yo. Founisè ki ede l bay sèvis sa yo ka resevwa enfòmasyon yo bezwen pou travay pa yo, jan lalwa pèmèt sa." },
        { heading: "Enfòmasyon taks ou ak LIMBIZ™", body: "Ou ka vizite limbiz.us pou w wè sèvis LIMBIZ™ ofri pou biznis. Lè w vizite sit la, sa pa bay Jovany pèmisyon pou l voye dokiman taks ou bay LIMBIZ™ ni pou l sèvi ak enfòmasyon nan deklarasyon w pou l vann ou lòt sèvis. Chak fwa li bezwen pèmisyon w dapre lalwa, l ap mande w li apa, anvan li sèvi ak enfòmasyon yo pou rezon sa a oswa li voye yo bay lòt moun." },
        { heading: "Kesyon oswa koreksyon", body: "Ekri services@speakwithjovany.com si w gen yon kesyon, si w vle korije enfòmasyon kontak ou oswa si w voye yon dokiman move kote. Esplike sa k pase a an kèk mo. Pa tache dokiman ki gen enfòmasyon sansib. Jovany ka mande w konfime idantite w anvan li pale avè w sou dosye w." },
      ],
    },
    en: {
      title: "Privacy Policy",
      sections: [
        { heading: "Information you provide", body: "When you create an account, request a quote, or book an appointment, Jovany G. Estinvil collects the details you enter. These may include your name, email, phone number, requested service, tax year, and information about your filing needs. Jovany uses them to respond to you, prepare your quote, and arrange your appointment." },
        { heading: "Appointments and tax documents", body: "Google Calendar is used for scheduling. Enter only the information requested for booking. Use your private client portal for tax returns, W-2s, 1099s, identification documents, bank details, and information about dependents. Keep these items and your Social Security number (SSN) out of appointment notes, public forms, regular email, and WhatsApp messages." },
        { heading: "How information is used and shared", body: "Jovany uses information to provide the service you request, process payments, issue receipts, assist with filing when authorized, and meet recordkeeping obligations. Providers who support these services may receive the information they need for their role, as permitted by law." },
        { heading: "Your tax information and LIMBIZ™", body: "You can explore LIMBIZ™ business services at limbiz.us. Visiting that site does not authorize Jovany to send your tax documents to LIMBIZ™ or use information from your return to market other services. When your consent is required, Jovany will ask for it separately before that particular use or disclosure." },
        { heading: "Questions or corrections", body: "Email services@speakwithjovany.com to ask about your information, correct your contact details, or report a document sent to the wrong place. Describe the issue briefly and leave sensitive documents out of the email. Jovany may ask you to verify your identity before discussing your file." },
      ],
    },
    es: {
      title: "Política de privacidad",
      sections: [
        { heading: "Datos que usted proporciona", body: "Al crear una cuenta, solicitar una cotización o programar una cita, Jovany G. Estinvil recopila los datos que usted ingresa. Pueden incluir su nombre, correo electrónico, teléfono, servicio solicitado, año tributario y detalles sobre la declaración que necesita presentar. Jovany los utiliza para responderle, preparar su cotización y coordinar su cita." },
        { heading: "Citas y documentos tributarios", body: "Las citas se programan en Google Calendar. Ingrese allí solo los datos necesarios para reservar. Use su portal privado para enviar declaraciones de impuestos, formularios W-2 y 1099, documentos de identidad, datos bancarios e información sobre sus dependientes. Evite incluir esos datos o su número de Seguro Social (SSN) en notas de la cita, formularios públicos, correos electrónicos ordinarios o mensajes de WhatsApp." },
        { heading: "Uso y comunicación de sus datos", body: "Jovany usa sus datos para prestar el servicio solicitado, procesar pagos, emitir recibos, ayudarle a presentar su declaración cuando usted lo autorice y cumplir con las obligaciones de conservación de documentos. Los proveedores que intervengan podrán recibir los datos necesarios para su función, en la medida permitida por la ley." },
        { heading: "Sus datos tributarios y LIMBIZ™", body: "Puede consultar los servicios empresariales de LIMBIZ™ en limbiz.us. Visitar ese sitio no autoriza a Jovany a enviar sus documentos tributarios a LIMBIZ™ ni a usar datos de su declaración para ofrecerle otros servicios. Cuando se requiera su consentimiento, Jovany se lo solicitará por separado antes de usar o comunicar la información con ese fin específico." },
        { heading: "Consultas y correcciones", body: "Escriba a services@speakwithjovany.com para consultar sobre el uso de sus datos, corregir sus datos de contacto o informar que envió un documento al lugar equivocado. Describa brevemente lo ocurrido, sin adjuntar documentos confidenciales. Jovany podrá pedirle que confirme su identidad antes de hablar sobre su expediente." },
      ],
    },
  },
  terms: {
    fr: {
      title: "Conditions de service",
      sections: [
        { heading: "Votre prestataire", body: "Pour la saison fiscale 2027, vous confiez la préparation de votre déclaration à Jovany G. Estinvil. Avant tout paiement, votre devis ou votre contrat précisera les travaux convenus et leur prix. Jovany est aussi le fondateur de LIMBIZ™, une marque de Limitless Biz Hub, LLC. Pour les services de développement d’entreprise de LIMBIZ™, consultez les conditions de l’offre choisie sur limbiz.us." },
        { heading: "Prestations et honoraires", body: "Le service aux particuliers couvre la déclaration fédérale individuelle ou conjointe convenue. Pour les travailleurs indépendants, la déclaration fédérale personnelle comprend les revenus et dépenses de leur activité. Pour une entreprise qui dépose sa propre déclaration, le devis écrit précisera la déclaration à préparer. Les déclarations d’État, la tenue de livres, les déclarations rectificatives et les réponses aux courriers de l’administration fiscale sont incluses uniquement si votre contrat les prévoit. Jovany vous demandera votre accord avant tout travail qui augmente les honoraires." },
        { heading: "Vérification et autorisation de dépôt", body: "Fournissez des pièces exactes et complètes et signalez les documents manquants. Jovany discutera avec vous des questions qui se présentent. Vous pourrez relire la déclaration et demander des corrections avant de signer. Une réservation ou un paiement ne vaut pas autorisation de dépôt électronique. Cette autorisation vous sera demandée séparément." },
        { heading: "Échéances et résultats", body: "Prendre rendez-vous ne dépose pas votre déclaration et ne prolonge pas votre délai. Signalez toute échéance proche dès la réservation pour que Jovany puisse confirmer si le travail peut être terminé à temps. Il ne peut garantir ni le montant d’un remboursement d’impôt, ni le délai de traitement, ni la décision de l’administration. Il prépare des déclarations fiscales et n’exerce pas la profession d’avocat. Le service ne comprend pas la représentation juridique." },
        { heading: "Une erreur dans votre dossier ?", body: "Écrivez à services@speakwithjovany.com pour que Jovany puisse examiner la question avec vous. Transmettez les pièces fiscales justificatives par votre portail privé." },
      ],
    },
    ht: {
      title: "Kondisyon sèvis yo",
      sections: [
        { heading: "Ak kiyès w ap fè sèvis la?", body: "Pou sezon taks 2027 la, se Jovany G. Estinvil ou anboche pou prepare deklarasyon taks ou. Anvan w peye, w ap resevwa yon devis oswa yon akò ki di ki travay l ap fè pou ou ak konbyen l ap koute. Jovany se fondatè LIMBIZ™ tou. LIMBIZ™ se yon mak Limitless Biz Hub, LLC. Pou sèvis LIMBIZ™ ofri pou devlope biznis, ale sou limbiz.us epi li kondisyon sèvis ou chwazi a." },
        { heading: "Sa pri a kouvri", body: "Pou taks pèsonèl, Jovany prepare deklarasyon federal ki nan akò a, kit ou fè l poukont ou oswa ansanm ak mari w oswa madanm ou. Si w travay pou tèt ou, sèvis la kouvri revni ak depans aktivite w nan deklarasyon federal pèsonèl ou. Si biznis ou fè yon deklarasyon apa, devis ekri a ap di ki deklarasyon Jovany ap prepare. Sèvis la kouvri deklarasyon pou yon eta, kontablite, koreksyon yon deklarasyon ki deja depoze oswa repons pou lèt sèvis taks sèlman si akò a di sa. Jovany ap mande w si w dakò anvan l ajoute travay ki fè pri a monte." },
        { heading: "Anvan yo voye deklarasyon an", body: "Bay enfòmasyon ki kòrèk ak tout dokiman ou genyen. Fè Jovany konnen si gen dokiman ki manke. L ap pale avè w sou kesyon ki parèt pandan preparasyon an. W ap ka reli deklarasyon an epi mande koreksyon anvan w siyen. Menm si w pran randevou oswa ou peye, Jovany ap mande w yon otorizasyon apa anvan yo voye deklarasyon an elektwonikman." },
        { heading: "Dat limit ak rezilta", body: "Pran randevou pa vle di deklarasyon an gentan ale, epi sa pa ba w plis tan pou w depoze l. Si dat limit ou pre, di Jovany sa lè w ap pran randevou a pou l ka konfime si l ap gen tan fini. Li pa ka garanti konbyen lajan sèvis taks ap remèt ou, konbyen tan dosye a ap pran oswa ki desizyon sèvis taks ap pran. Jovany prepare deklarasyon taks. Li pa avoka, epi sèvis la pa gen ladan l reprezantasyon legal." },
        { heading: "Si w remake yon erè", body: "Ekri services@speakwithjovany.com pou Jovany ka gade pwoblèm nan avè w. Si w gen dokiman taks pou montre sa, voye yo nan espas prive w la." },
      ],
    },
    en: {
      title: "Terms of Service",
      sections: [
        { heading: "Your service provider", body: "For the 2027 tax season, you are hiring Jovany G. Estinvil to prepare your tax return. Before you pay, your quote or service agreement will identify the work included and the price. Jovany also founded LIMBIZ™, a brand of Limitless Biz Hub, LLC. For LIMBIZ™ business development services, review the terms of your selected service at limbiz.us." },
        { heading: "Services and fees", body: "Personal Tax Return covers the agreed federal individual or joint return. Self-Employed & Freelance covers your agreed personal federal return, including self-employment income and expenses. If your business files a separate return, your written quote will identify the return to be prepared. State returns, bookkeeping, amended returns, and responses to tax notices are included only if listed in your agreement. Jovany will ask for your approval before adding work that increases your fee." },
        { heading: "Review and authorization to file", body: "Provide complete, accurate records and identify any missing documents. Jovany will discuss questions that arise. You can review the completed return and request corrections before signing. Booking or paying does not authorize electronic filing. Your filing authorization will be requested separately." },
        { heading: "Deadlines and results", body: "Booking an appointment does not file your return or extend a deadline. Mention any approaching deadline when booking so Jovany can confirm whether the work can be completed in time. Jovany cannot guarantee a tax refund amount, processing time, or decision by a tax authority. Jovany is a tax preparer and is not an attorney. Legal representation is outside the scope of this service." },
        { heading: "If you notice an error", body: "Email services@speakwithjovany.com so Jovany can review the issue with you. Send supporting tax documents through your private portal." },
      ],
    },
    es: {
      title: "Condiciones del servicio",
      sections: [
        { heading: "Quién presta el servicio", body: "Para la temporada de impuestos de 2027, usted contrata a Jovany G. Estinvil para preparar su declaración. Antes de pagar, recibirá una cotización o un acuerdo que especificará el trabajo y su precio. Jovany también es fundador de LIMBIZ™, una marca de Limitless Biz Hub, LLC. Para los servicios de desarrollo empresarial de LIMBIZ™, consulte las condiciones del servicio elegido en limbiz.us." },
        { heading: "Servicios y honorarios", body: "El servicio para personas físicas cubre la declaración federal individual o conjunta acordada. Para quienes trabajan por cuenta propia, la declaración federal personal incluye los ingresos y gastos de esa actividad. Si su empresa presenta una declaración por separado, la cotización escrita identificará la declaración que se preparará. Las declaraciones estatales, la teneduría de libros, las declaraciones enmendadas y las respuestas a avisos tributarios se incluyen solo si figuran en su acuerdo. Jovany le pedirá su aprobación antes de añadir trabajo que aumente sus honorarios." },
        { heading: "Revisión y autorización para presentar", body: "Entregue información completa y correcta e indique si falta algún documento. Jovany le consultará las dudas que surjan. Podrá revisar la declaración terminada y pedir correcciones antes de firmarla. Reservar o pagar no autoriza la presentación electrónica. Se le pedirá esa autorización por separado." },
        { heading: "Plazos y resultados", body: "Reservar una cita no equivale a presentar su declaración ni amplía el plazo. Si se acerca la fecha límite, indíquelo al reservar para que Jovany confirme si podrá terminar a tiempo. Jovany no puede garantizar el monto de un reembolso de impuestos, el tiempo de tramitación ni una decisión de la autoridad tributaria. Jovany es preparador de impuestos y no es abogado. El servicio no incluye representación legal." },
        { heading: "Si encuentra un error", body: "Escriba a services@speakwithjovany.com para que Jovany revise el asunto con usted. Envíe los documentos tributarios de respaldo por su portal privado." },
      ],
    },
  },
};

export const policyRoutes: Record<PolicyId, string> = {
  privacy: "/policies/privacy",
  terms: "/policies/terms-of-service",
  cancellation: "/policies/cancellation-refund",
};
