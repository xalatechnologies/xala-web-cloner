/**
 * /tjenester hub body copy — shared by the React page and the static prerender.
 *
 * Inline links use markdown: [label](/path) or [label](https://…).
 */

export const TJENESTER_HUB_LEAD =
  "Innbyggeren sender. Saksbehandleren åpner saken. Loggen er der. Vedtaket er et menneske.";

export interface HubDefinitionItem {
  question: string;
  answer: string;
}

export interface HubSection {
  heading: string;
  paragraphs?: string[];
  definitionList?: HubDefinitionItem[];
}

export const TJENESTER_HUB_SECTIONS: HubSection[] = [
  {
    heading: "Haugen er ikke mottak",
    paragraphs: [
      "Dokumentsenteret åpner innboksen. Ti e-poster. Tre vedlegg som heter «søknad.pdf». Noen spør: hva gjelder dette?",
      "E-post er ikke mottak. Haugen er ikke saken.",
      "SvarInn, eDialog og skjemaet i portalen skal lande på saken. Med metadata. Hva det gjelder. Hvem som sendte. Når. Da slutter dokumentsenteret å gjette.",
      "SvarUt er når svaret går ut. Det er ikke døra inn.",
      "Innbyggeren sender inn. Saksbehandleren har kontroll og revisjonslogg. Saken ligger i fagsystemet og i Noark.",
    ],
  },
  {
    heading: "Portaler som er i drift",
    paragraphs: [
      "Tre portaler. De er levert. De kan spre til neste kommune.",
      "[Bevillingsportal](/produkter/bevillingsportal). Søknad om skjenke- og salgsbevilling. Høringene går parallelt. Søkeren ser ærlig status. Noark fra start. Portalen fatter ikke vedtaket. Skjønnsvurderingen gjøres av kommunen.",
      "[Tilskuddsportal](/produkter/tilskuddsportal). Søkeren blir ferdig. Saksbehandleren får et komplett grunnlag. Kø, ikke innboks. Portalen fatter ikke vedtaket.",
      "[Redusert foreldrebetaling](/produkter/redusert-foreldrebetaling). Henter oppgjør inn i saken når det finnes. Unntaket står. Varig nedgang er en vurdering. Xala kjører ikke SFO-portalen.",
      "Egne produkter i drift, en annen jobb enn sak og vedtak: [Digilist](https://digilist.no) for booking av lokaler, [Event Manager](https://eventmanager.no) for lokaler og arrangement, [Rentivu](https://rentivu.com) for utleie av bygg og kjøpesentre, og [Norchain](https://norchain.org) for blockchain-infrastruktur. Se alle på [produktsiden](/produkter).",
    ],
  },
  {
    heading: "Levert i Nordre Follo",
    paragraphs: [
      "Hen står ikke i døra med perm. Hen sender tilskuddssøknaden hjemmefra. På bevillingen går høringene mens hen venter. Statusen er ærlig. Ingen «vi sjekker og ringer tilbake».",
      "Saksbehandleren åpner én sak. Ikke tre e-poster. Køen viser hva som venter. Loggen viser hvem som så hva.",
      "Nordre Follo kommune har tilskuddsportal og bevillingsportal. Det er leveransen vi kan stå inne for. Ikke flere kommuner. Ikke et kronerbeløp.",
      "Les [casen](/caser/nordre-follo-tilskuddsportal-bevillingsportal). Flere oppdrag ligger under [kundecaser](/caser).",
    ],
  },
  {
    heading: "Integrasjoner vi faktisk kobler",
    paragraphs: [
      "Saken kan kobles til ID-porten, Maskinporten, Altinn, Folkeregisteret og Noark 5.",
      "Det er de fem. Ikke en lang liste over alt som finnes.",
      "Kommunen eier saken. Xala eier ikke Altinn. Vi har bidratt der.",
      "Digdir har prinsipper for hvordan det offentlige skal bygge digitale tjenester. To av dem er særlig viktige for saksbehandlingssystemer: [prinsipp 4](https://www.digdir.no/digital-samhandling/prinsipp-4-del-og-gjenbruk-data/1061) (del og gjenbruk data) og [prinsipp 5](https://www.digdir.no/digital-samhandling/prinsipp-5-del-og-gjenbruk-losninger/1062) (del og gjenbruk løsninger). Vi følger dem. Automatisering, brukeropplevelse, universell utforming, Digdirs veiledere, NSM sine grunnprinsipper og EUs direktiv om cybersikkerhet er standarder vi bygger inn fra start. Les mer på [/transparens](/transparens).",
    ],
  },
  {
    heading: "Når KI er med i saksbehandlingen",
    paragraphs: [
      "KI kan skrive et utkast. Den fatter ikke vedtaket. Data blir i fagsystemet.",
      "Hvis kunstig intelligens er med i løsningen, skal dere kunne svare på tre ting:",
    ],
    definitionList: [
      { question: "Ble KI brukt her?", answer: "Ja eller nei." },
      {
        question: "Hvordan?",
        answer:
          "Klassifisering, oppsummering, søk, oversettelse, generering av utkast. Eksempel: «KI foreslår kategori. Saksbehandleren bestemmer.»",
      },
      {
        question: "Hvilke logger ligger i saken?",
        answer: "Hvem spurte. Hva KI svarte. Hva saksbehandleren valgte. Det er ikke valgfritt å logge.",
      },
    ],
  },
  {
    heading: "Vanlige spørsmål",
    definitionList: [
      {
        question: "Hva er et saksbehandlingssystem?",
        answer:
          "Fagsystemet inneholder faglogikken for det vedtaket handler om — skjenkelovens krav, tilskuddets vilkår, opptaksreglene for barnehagen. Saksbehandlingssystemet er flyten rundt vedtaket: hvem som så hva, når hen gjorde det, hva som ligger i historikken. Ofte er de to delene i samme løsning.",
      },
      {
        question: "Er e-post det samme som mottak?",
        answer:
          "Nei. E-post er en haug. Mottak er strukturert. SvarInn og eDialog er innkommende meldinger med metadata. SvarUt er når svaret går ut fra kommunen til innbyggeren.",
      },
      {
        question: "Hvilke portaler har Xala i drift?",
        answer:
          "Tre portaler: [Bevillingsportal](/produkter/bevillingsportal) (søknad om skjenke- og salgsbevilling), [Tilskuddsportal](/produkter/tilskuddsportal) (tilskuddssøknad til kommune), og [Redusert foreldrebetaling](/produkter/redusert-foreldrebetaling) (søknad om moderasjon). Digilist er også i drift, men det er et bestillingssystem, ikke en saksbehandlingsløsning.",
      },
      {
        question: "Hva har dere levert i Nordre Follo?",
        answer:
          "Nordre Follo kommune har tilskuddsportal og bevillingsportal i drift. Innbyggeren søker hjemmefra. Saksbehandleren åpner én sak med alt inne. Køen viser hva som venter. Les mer om leveransen i [casen](/caser/nordre-follo-tilskuddsportal-bevillingsportal).",
      },
      {
        question: "Hvilke integrasjoner bygger dere?",
        answer:
          "Vi kobler til ID-porten, Maskinporten, Altinn, Folkeregisteret og Noark 5. Det er de fem. Vi eier ikke Altinn, men vi har bidratt der. Vi følger Digdirs [prinsipp 4](https://www.digdir.no/digital-samhandling/prinsipp-4-del-og-gjenbruk-data/1061) (del og gjenbruk data) og [prinsipp 5](https://www.digdir.no/digital-samhandling/prinsipp-5-del-og-gjenbruk-losninger/1062) (del og gjenbruk løsninger).",
      },
      {
        question: "Hva gjør dere med KI i saksbehandling?",
        answer:
          "KI kan skrive et utkast. Den fatter ikke vedtaket. Data blir i fagsystemet. Dere skal alltid kunne svare på tre ting: Ble KI brukt her? Hvordan? Hvilke logger ligger i saken? Det er ikke valgfritt å logge.",
      },
    ],
  },
];

export const TJENESTER_HUB_CTA = {
  title: "Se det i en sak dere kjenner",
  descriptionBefore: "Book en demo på ",
  contactPath: "/kontakt",
};

export const TJENESTER_HUB_NEXT_STEPS = [
  {
    to: "/slik-vi-jobber",
    titleKey: "servicesPage.next.process.title",
    blurbKey: "servicesPage.next.process.blurb",
    fallbackTitle: "Slik vi jobber",
    fallbackBlurb: "Fem etapper, og hva hver av dem gir dere.",
  },
  {
    to: "/caser",
    titleKey: "servicesPage.next.cases.title",
    blurbKey: "servicesPage.next.cases.blurb",
    fallbackTitle: "Kundecaser",
    fallbackBlurb: "Hva vi har levert til stat, helse og kommune.",
  },
  {
    to: "/teknologi",
    titleKey: "servicesPage.next.tech.title",
    blurbKey: "servicesPage.next.tech.blurb",
    fallbackTitle: "Teknologien vi bygger på",
    fallbackBlurb: "Plattformene løsningene står på, og hvorfor.",
  },
] as const;

/** English edition of the hub. Same shape, same links (localised at render). */
export const TJENESTER_HUB_LEAD_EN =
  "The citizen submits. The caseworker opens the case. The log is there. The decision is made by a person.";

export const TJENESTER_HUB_SECTIONS_EN: HubSection[] = [
  {
    heading: "A pile of email is not intake",
    paragraphs: [
      "The document centre opens the inbox. Ten emails. Three attachments all called “application.pdf”. Someone asks: what is this about?",
      "Email is not intake. A pile is not a case.",
      "SvarInn, eDialog and the form in the portal should land on the case, with metadata: what it concerns, who sent it, when. Then the document centre stops guessing.",
      "SvarUt is for when the reply goes out. It is not the door in.",
      "The citizen submits. The caseworker has control and an audit log. The case lives in the case system and in Noark.",
    ],
  },
  {
    heading: "Portals in production",
    paragraphs: [
      "Three portals. They are delivered, and they can spread to the next municipality.",
      "[Bevillingsportal](/produkter/bevillingsportal). Applications for alcohol serving and sales licences. Consultations run in parallel. The applicant sees an honest status. Noark from the start. The portal does not make the decision; the municipality exercises the judgement.",
      "[Tilskuddsportal](/produkter/tilskuddsportal). The applicant can finish. The caseworker gets a complete basis for the decision. A queue, not an inbox. The portal does not make the decision.",
      "[Redusert foreldrebetaling](/produkter/redusert-foreldrebetaling). Fetches the settlement into the case when it exists. The exception stays. A lasting drop is an assessment. Xala does not run the SFO portal.",
      "Our own products in production, a different job from cases and decisions: [Digilist](https://digilist.no) for venue booking, [Event Manager](https://eventmanager.no) for venues and events, [Rentivu](https://rentivu.com) for rental of buildings and malls, and [Norchain](https://norchain.org) for blockchain infrastructure. See them all on the [products page](/produkter).",
    ],
  },
  {
    heading: "Delivered in Nordre Follo",
    paragraphs: [
      "They do not stand at the counter with a folder. They send the grant application from home. On the licence, consultations run while they wait. The status is honest. No “we'll check and call you back”.",
      "The caseworker opens one case, not three emails. The queue shows what is waiting. The log shows who saw what.",
      "Nordre Follo municipality has a grant portal and a licensing portal. That is the delivery we can stand behind. Not more municipalities. Not a figure in kroner.",
      "Read the [case](/caser/nordre-follo-tilskuddsportal-bevillingsportal). More engagements are under [client cases](/caser).",
    ],
  },
  {
    heading: "Integrations we actually connect",
    paragraphs: [
      "A case can be connected to ID-porten, Maskinporten, Altinn, the National Population Register and Noark 5.",
      "Those are the five. Not a long list of everything that exists.",
      "The municipality owns the case. Xala does not own Altinn; we have contributed there.",
      "Digdir has principles for how the public sector should build digital services. Two matter most for case systems: [principle 4](https://www.digdir.no/digital-samhandling/prinsipp-4-del-og-gjenbruk-data/1061) (share and reuse data) and [principle 5](https://www.digdir.no/digital-samhandling/prinsipp-5-del-og-gjenbruk-losninger/1062) (share and reuse solutions). We follow them. Automation, user experience, universal design, Digdir's guidance, NSM's basic principles and the EU cybersecurity directive are standards we build in from the start. Read more at [/transparens](/transparens).",
    ],
  },
  {
    heading: "When AI is part of case handling",
    paragraphs: [
      "AI can write a draft. It does not make the decision. Data stays in the case system.",
      "If artificial intelligence is part of the solution, you should be able to answer three things:",
    ],
    definitionList: [
      { question: "Was AI used here?", answer: "Yes or no." },
      {
        question: "How?",
        answer:
          "Classification, summarisation, search, translation, drafting. Example: “AI suggests a category. The caseworker decides.”",
      },
      {
        question: "Which logs are in the case?",
        answer: "Who asked. What the AI answered. What the caseworker chose. Logging is not optional.",
      },
    ],
  },
  {
    heading: "Frequently asked questions",
    definitionList: [
      {
        question: "What is a case management system?",
        answer:
          "The line-of-business system holds the domain logic of the decision: the licensing act's requirements, the grant's conditions, the nursery admission rules. The case management system is the flow around the decision: who saw what, when they did it, what is in the history. Often the two are the same solution.",
      },
      {
        question: "Is email the same as intake?",
        answer:
          "No. Email is a pile. Intake is structured. SvarInn and eDialog are incoming messages with metadata. SvarUt is when the reply goes from the municipality to the citizen.",
      },
      {
        question: "Which portals does Xala run in production?",
        answer:
          "Three portals: [Bevillingsportal](/produkter/bevillingsportal) (applications for alcohol serving and sales licences), [Tilskuddsportal](/produkter/tilskuddsportal) (grant applications to a municipality) and [Redusert foreldrebetaling](/produkter/redusert-foreldrebetaling) (applications for fee reductions). Digilist is also in production, but it is a booking system, not a case management solution.",
      },
      {
        question: "What have you delivered in Nordre Follo?",
        answer:
          "Nordre Follo municipality runs a grant portal and a licensing portal. The citizen applies from home. The caseworker opens one case with everything in it. The queue shows what is waiting. Read more about the delivery in the [case](/caser/nordre-follo-tilskuddsportal-bevillingsportal).",
      },
      {
        question: "Which integrations do you build?",
        answer:
          "We connect to ID-porten, Maskinporten, Altinn, the National Population Register and Noark 5. Those are the five. We do not own Altinn, but we have contributed there. We follow Digdir's [principle 4](https://www.digdir.no/digital-samhandling/prinsipp-4-del-og-gjenbruk-data/1061) (share and reuse data) and [principle 5](https://www.digdir.no/digital-samhandling/prinsipp-5-del-og-gjenbruk-losninger/1062) (share and reuse solutions).",
      },
      {
        question: "What do you do with AI in case handling?",
        answer:
          "AI can write a draft. It does not make the decision. Data stays in the case system. You should always be able to answer three things: Was AI used here? How? Which logs are in the case? Logging is not optional.",
      },
    ],
  },
];

export const TJENESTER_HUB_CTA_EN = {
  title: "See it in a case you know",
  descriptionBefore: "Book a demo at ",
  contactPath: "/kontakt",
};

/** The edition for a language: Norwegian is the default. */
export function tjenesterHub(language: "no" | "en") {
  return language === "en"
    ? { lead: TJENESTER_HUB_LEAD_EN, sections: TJENESTER_HUB_SECTIONS_EN, cta: TJENESTER_HUB_CTA_EN }
    : { lead: TJENESTER_HUB_LEAD, sections: TJENESTER_HUB_SECTIONS, cta: TJENESTER_HUB_CTA };
}
