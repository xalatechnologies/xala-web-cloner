/**
 * /tjenester hub body copy — shared by the React page and the static prerender.
 *
 * Inline links use markdown: [label](/path) or [label](https://…).
 */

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
    heading: "Portaler vi har bygget",
    paragraphs: [
      "To av portalene er levert i Nordre Follo, og de kan spre til neste kommune. Den tredje, Redusert foreldrebetaling, er et produkt vi har bygget. Xala kjører ikke SFO-portalen.",
      "[Bevillingsportal](/produkter/bevillingsportal). Søknad om skjenke- og salgsbevilling. Høringene går parallelt. Søkeren ser ærlig status. Noark fra start. Portalen fatter ikke vedtaket. Skjønnsvurderingen gjøres av kommunen.",
      "[Tilskuddsportal](/produkter/tilskuddsportal). Søkeren blir ferdig. Saksbehandleren får et komplett grunnlag. Kø, ikke innboks. Portalen fatter ikke vedtaket.",
      "[Redusert foreldrebetaling](/produkter/redusert-foreldrebetaling). Henter oppgjør inn i saken når det finnes. Unntaket står. Varig nedgang er en vurdering. Xala kjører ikke SFO-portalen.",
      "Egne produkter i drift: [Digilist](https://digilist.no) for booking av lokaler, [Event Manager](https://eventmanager.no): Booking- og økonomisystem for lokaler, [Rentivu](https://rentivu.com) for utleie av bygg og kjøpesentre, og [Norchain](https://norchain.org) for blockchain-infrastruktur. Se alle på [produktsiden](/produkter).",
    ],
  },
  {
    heading: "Vanlige spørsmål",
    definitionList: [
      {
        question: "Hva gjør Xala?",
        answer:
          "Vi bygger, kobler og forvalter systemer for offentlig sektor og næringsliv: saksbehandling, SaaS-applikasjoner, integrasjon, modernisering av fagsystemer, automatisering og AI, og drift. Det samme teamet kan bygge og forvalte løsningen etter lansering.",
      },
      {
        question: "Hvem har dere jobbet for?",
        answer:
          "For Nordre Follo kommune og statlige etater, og for selskaper innen helse, transport, energi, finans og telecom, og internasjonale organisasjoner. Se [kundecaser](/caser).",
      },
      {
        question: "Hvilke portaler har Xala bygget?",
        answer:
          "Tre: [Bevillingsportal](/produkter/bevillingsportal) (søknad om skjenke- og salgsbevilling) og [Tilskuddsportal](/produkter/tilskuddsportal) (tilskuddssøknad til kommune), begge levert i Nordre Follo, og [Redusert foreldrebetaling](/produkter/redusert-foreldrebetaling) (søknad om moderasjon). Digilist er i drift som booking- og utleieløsning, og søknader som krever behandling går der gjennom en saksflyt med sporbare vedtak og Noark-arkivering.",
      },
      {
        question: "Hvilke egne produkter har dere?",
        answer:
          "Digilist, Event Manager, Rentivu og Norchain er i drift, og Digiskjema kommer. Se alle på [produktsiden](/produkter).",
      },
      {
        question: "Forvalter dere det dere bygger?",
        answer:
          "Ja. Driftbarhet, universell utforming og sikkerhet er designvalg fra start, ikke noe som kommer etterpå. Les mer om [forvaltning og drift](/tjenester/forvaltning-og-drift).",
      },
    ],
  },
];

export const TJENESTER_HUB_CTA = {
  title: "Se det i en sak dere kjenner",
  descriptionBefore: "Book en demo på ",
  bookLabel: "Book en demo",
  contactPath: "/kontakt",
};

export const TJENESTER_HUB_NEXT_STEPS = [
  {
    to: "/slik-vi-jobber",
    titleKey: "servicesPage.next.process.title",
    blurbKey: "servicesPage.next.process.blurb",
    fallbackTitle: "Slik vi jobber",
    fallbackBlurb: "Seks etapper, og hva hver av dem gir dere.",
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
export const TJENESTER_HUB_SECTIONS_EN: HubSection[] = [
  {
    heading: "Portals we have built",
    paragraphs: [
      "Two of the portals are delivered in Nordre Follo, and they can spread to the next municipality. The third, Redusert foreldrebetaling, is a product we have built. Xala does not run the SFO portal.",
      "[Bevillingsportal](/produkter/bevillingsportal). Applications for alcohol serving and sales licences. Consultations run in parallel. The applicant sees an honest status. Noark from the start. The portal does not make the decision; the municipality exercises the judgement.",
      "[Tilskuddsportal](/produkter/tilskuddsportal). The applicant can finish. The caseworker gets a complete basis for the decision. A queue, not an inbox. The portal does not make the decision.",
      "[Redusert foreldrebetaling](/produkter/redusert-foreldrebetaling). Fetches the settlement into the case when it exists. The exception stays. A lasting drop is an assessment. Xala does not run the SFO portal.",
      "Our own products in production: [Digilist](https://digilist.no) for venue booking, [Event Manager](https://eventmanager.no): Booking and finance system for venues, [Rentivu](https://rentivu.com) for rental of buildings and malls, and [Norchain](https://norchain.org) for blockchain infrastructure. See them all on the [products page](/produkter).",
    ],
  },
  {
    heading: "Frequently asked questions",
    definitionList: [
      {
        question: "What does Xala do?",
        answer:
          "We build, connect and run systems for the public sector and business: case management, SaaS applications, integration, modernisation of line-of-business systems, automation and AI, and operations. The same team can build the solution and run it after launch.",
      },
      {
        question: "Who have you worked for?",
        answer:
          "Nordre Follo municipality and state agencies, companies in healthcare, transport, energy, finance and telecom, and international organisations. See the [client cases](/caser).",
      },
      {
        question: "Which portals has Xala built?",
        answer:
          "Three: [Bevillingsportal](/produkter/bevillingsportal) (applications for alcohol serving and sales licences) and [Tilskuddsportal](/produkter/tilskuddsportal) (grant applications to a municipality), both delivered in Nordre Follo, and [Redusert foreldrebetaling](/produkter/redusert-foreldrebetaling) (applications for fee reductions). Digilist is in production as a booking and venue-hire solution, and applications that need processing go through a case flow there, with traceable decisions and Noark archiving.",
      },
      {
        question: "Which products of your own do you have?",
        answer:
          "Digilist, Event Manager, Rentivu and Norchain are in production, and Digiskjema is coming. See them all on the [products page](/produkter).",
      },
      {
        question: "Do you run what you build?",
        answer:
          "Yes. Operability, universal design and security are design choices from the start, not something added afterwards. Read more about [operations and security](/tjenester/forvaltning-og-drift).",
      },
    ],
  },
];

export const TJENESTER_HUB_CTA_EN = {
  title: "See it in a case you know",
  descriptionBefore: "Book a demo at ",
  bookLabel: "Book a demo",
  contactPath: "/kontakt",
};

/** The edition for a language: Norwegian is the default. */
export function tjenesterHub(language: "no" | "en") {
  return language === "en"
    ? { sections: TJENESTER_HUB_SECTIONS_EN, cta: TJENESTER_HUB_CTA_EN }
    : { sections: TJENESTER_HUB_SECTIONS, cta: TJENESTER_HUB_CTA };
}
