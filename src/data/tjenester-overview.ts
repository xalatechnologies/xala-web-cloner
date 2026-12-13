/**
 * The "what we do" block at the top of /tjenester: the six services and the
 * kinds of organisation they were delivered to. Shared by the React page and
 * the static prerender, so both say the same thing.
 *
 * Service titles and descriptions come from services.json (the same file the
 * detail pages use); only the framing text lives here. Client names are the
 * ones already published on /caser.
 */
import servicesData from "@/data/services.json";

export interface OverviewService {
  slug: string;
  title: string;
  description: string;
  icon: string;
}

const COPY = {
  no: {
    eyebrow: "Hva vi gjør",
    heading: "Seks tjenester, ett team fra idé til drift",
    lead: "Vi bygger systemene, kobler dem til resten av landskapet, bytter ut de gamle delene mens driften går, og forvalter alt etter lansering.",
    open: "Les mer",
    clientsHeading: "Oppdrag for offentlig sektor og næringsliv",
    clientsLead: "Fra Nordre Follo kommune og statlige etater til helse, transport, energi, finans, telecom og internasjonale organisasjoner.",
    clientsAll: "Se alle caser",
    sectors: [
      ["Offentlig sektor", "Digdir (Altinn), SSB, Nordre Follo kommune"],
      ["Helse", "Sykehuspartner, Norsk Helsenett, Fürst Medisinsk Laboratorium"],
      ["Transport og energi", "Ruter, Norwegian, NOV"],
      ["Finans og telecom", "SpareBank 1, Telia, GlobalConnect"],
      ["Internasjonalt", "UNICEF, UNOCHA, USAID"],
    ],
  },
  en: {
    eyebrow: "What we do",
    heading: "Six services, one team from idea to operations",
    lead: "We build the systems, connect them to the rest of the landscape, replace the old parts while operations carry on, and run everything after launch.",
    open: "Read more",
    clientsHeading: "Work for the public sector and business",
    clientsLead: "From Nordre Follo municipality and state agencies to healthcare, transport, energy, finance, telecom and international organisations.",
    clientsAll: "See all cases",
    sectors: [
      ["Public sector", "Digdir (Altinn), SSB, Nordre Follo municipality"],
      ["Healthcare", "Sykehuspartner, Norsk Helsenett, Fürst Medisinsk Laboratorium"],
      ["Transport and energy", "Ruter, Norwegian, NOV"],
      ["Finance and telecom", "SpareBank 1, Telia, GlobalConnect"],
      ["International", "UNICEF, UNOCHA, USAID"],
    ],
  },
} as const;

export function tjenesterOverview(language: "no" | "en") {
  const services = (servicesData[language] as OverviewService[]).map(
    ({ slug, title, description, icon }) => ({ slug, title, description, icon }),
  );
  return { ...COPY[language], services };
}
