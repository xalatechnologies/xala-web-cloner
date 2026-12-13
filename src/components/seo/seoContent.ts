/**
 * Per-page SEO copy.
 *
 * There is one entry per real route, including the error page — anything
 * missing here ships without a title or description, which is what happened
 * while this file only covered five ids against fourteen routes.
 *
 * Copy is grounded in what the site actually contains: services and products
 * come from src/data/{services,products}.json, the named clients from
 * src/data/clients.json. Keep titles at roughly 60 characters and descriptions
 * at 150–160 so search results are not truncated.
 */

type Language = 'no' | 'en' | 'ar';

type PageId =
  | 'home'
  | 'services'
  | 'products'
  | 'cases'
  | 'caseStudy'
  | 'process'
  | 'pricing'
  | 'faq'
  | 'status'
  | 'transparens'
  | 'technology'
  | 'about'
  | 'contact'
  | 'bookDemo'
  | 'careers'
  | 'blog'
  | 'blogPost'
  | 'privacy'
  | 'terms'
  | 'cookies'
  | 'notFound';

interface SEOContent {
  title: string;
  description: string;
  keywords: string;
}

const seoContent: Record<Language, Record<PageId, SEOContent>> = {
  no: {
    home: {
      title: 'Systemutvikling for offentlig sektor | Xala Technologies',
      description:
        'Norsk systemutviklingshus i Asker. Vi bygger skreddersydd programvare, AI-løsninger, skytjenester og systemintegrasjon for offentlig sektor og næringsliv.',
      keywords:
        'systemutvikling, skreddersydd programvare, AI-utvikling, skyløsninger, systemintegrasjon, cybersikkerhet, Asker, Norge, offentlig sektor'
    },
    services: {
      title: 'Systemutvikling, integrasjon og drift | Xala',
      description:
        'Saksbehandling, SaaS-utvikling, integrasjon, modernisering, automatisering og drift. For offentlig sektor og næringsliv.',
      keywords:
        'saksbehandlingsplattform, SaaS-applikasjonsutvikling, systemintegrasjon, modernisering av fagsystemer, automatisering og AI, forvaltning drift og sikkerhet, offentlig sektor, næringsliv'
    },
    products: {
      title: 'Ni produkter for kommune og næringsliv | Xala',
      description:
        'Bevillingsportal, Tilskuddsportal, Redusert foreldrebetaling, Arkitekturprinsipper, Digilist, Event Manager, Rentivu, Norchain og Digiskjema. Produkter fra Xala.',
      keywords:
        'Bevillingsportal, Tilskuddsportal, Redusert foreldrebetaling, Arkitekturprinsipper, Digilist, Event Manager, Rentivu, Norchain, Digiskjema'
    },
    cases: {
      title: 'Kundecaser fra offentlig sektor | Xala',
      description:
        'Se hva vi har levert for SSB, Norsk helsenett, Altinn, Nordre Follo kommune, SpareBank 1, Telia, UNICEF og andre oppdragsgivere.',
      keywords: 'kundecaser, referanser, prosjekter, offentlig sektor, SSB, Altinn, Norsk helsenett, digitalisering'
    },
    caseStudy: {
      title: 'Kundecase fra offentlig sektor | Xala',
      description:
        'Gjennomgang av et kundeprosjekt: utfordringen, løsningen vi bygde, teknologivalgene bak den og de målbare resultatene.',
      keywords: 'kundecase, prosjekt, referanse, systemutvikling, resultater, teknologivalg'
    },
    process: {
      title: 'Slik jobber vi: fra behov til drift | Xala',
      description:
        'Fra idé til drift: hvordan vi kartlegger behov, utvikler i korte sykluser, tester og forvalter løsningen sammen med kunden.',
      keywords: 'arbeidsmetode, smidig utvikling, prosjektmetodikk, systemutvikling, forvaltning, samarbeid'
    },
    pricing: {
      title: 'Hva koster et saksbehandlingssystem? | Xala',
      description:
        'Ingen fast prisliste. Hva som driver kostnaden for et saksbehandlingssystem, hva som inngår, og hvordan vi estimerer etter kartlegging.',
      keywords:
        'hva koster et saksbehandlingssystem, pris saksbehandlingssystem, kostnad fagsystem, offentlig sektor, estimat, SSA-S, SSA-L'
    },
    faq: {
      title: 'Ofte stilte spørsmål | Xala',
      description:
        'Svar på det folk spør oss om oftest: hva et saksbehandlingssystem koster, hvor lang tid det tar, GDPR, og hvem som drifter løsningen etterpå.',
      keywords:
        'ofte stilte spørsmål, FAQ, saksbehandlingssystem, GDPR, pris, forvaltning, offentlig sektor'
    },
    status: {
      title: 'Driftsstatus | Xala Technologies',
      description:
        'Ingen offentlig statusside. Oppetid og hendelser rapporteres til kunden gjennom driftsavtalen, ikke som et sanntidsdashbord.',
      keywords: 'driftsstatus, statusside, oppetid, hendelser, drift, forvaltning'
    },
    transparens: {
      title: 'Åpenhet: oppetid, SLA og drift | Xala Technologies',
      description:
        'Hvordan Xala Technologies AS drifter det vi bygger: oppetids- og SLA-forpliktelser, sikkerhet og hvem du kontakter ved en hendelse.',
      keywords: 'transparens, oppetid, SLA, driftsavtale, ISO 27001, sikkerhet, status'
    },
    technology: {
      title: 'Teknologi: .NET, Azure, React og Kubernetes | Xala',
      description:
        'Teknologistakken vi bygger på: React og TypeScript, Node.js, Python, Go og Rust, Azure, AWS og Google Cloud, Docker og Kubernetes.',
      keywords: 'React, TypeScript, Node.js, Python, Go, Rust, Azure, AWS, Kubernetes, PostgreSQL, TensorFlow, teknologistack'
    },
    about: {
      title: 'Om oss: systemutviklere for offentlig sektor | Xala',
      description:
        'Xala Technologies AS er et systemutviklingshus i Asker. Møt teamet, og les om hvorfor kunder i offentlig sektor velger oss.',
      keywords: 'om Xala Technologies, systemutviklingshus, team, teknologieksperter, Asker, Billingstad, Norge'
    },
    contact: {
      title: 'Kontakt Xala Technologies',
      description:
        'Ta kontakt med Xala Technologies AS i Asker. Fortell oss om prosjektet, så svarer vi med hvordan vi kan hjelpe.',
      keywords: 'kontakt, teknologikonsultasjon, IT-rådgivning, tilbud, Asker, Billingstad, Norge'
    },
    bookDemo: {
      title: 'Book en demo | Xala Technologies',
      description:
        'Book en demo av løsningene til Xala Technologies. Fortell oss om behovet ditt, så viser vi hvordan vi kan hjelpe.',
      keywords: 'book demo, produktdemo, demo, Xala Technologies, Asker, Norge'
    },
    careers: {
      title: 'Ledige stillinger og karriere | Xala',
      description:
        'Vil du utvikle programvare hos oss? Se åpne stillinger i Xala Technologies og hvordan det er å jobbe i teamet vårt i Asker.',
      keywords: 'karriere, jobb, stillinger, utviklerjobb, systemutvikler, Asker, Norge, IT-jobb'
    },
    blog: {
      title: 'Fagartikler om offentlig digitalisering | Xala',
      description:
        'Fagartikler om systemutvikling, AI, skyarkitektur, systemintegrasjon og digitalisering av offentlig sektor.',
      keywords: 'fagartikler, blogg, systemutvikling, AI, skyarkitektur, digitalisering, offentlig sektor'
    },
    blogPost: {
      title: 'Fagartikkel | Xala',
      description:
        'Fagartikkel fra utviklerne i Xala Technologies om systemutvikling, arkitektur og digitalisering.',
      keywords: 'fagartikkel, systemutvikling, arkitektur, AI, digitalisering'
    },
    privacy: {
      title: 'Personvernerklæring | Xala',
      description:
        'Hvordan Xala Technologies AS behandler personopplysninger, hvilke rettigheter du har, og hvordan du kan bruke dem.',
      keywords: 'personvern, personvernerklæring, GDPR, personopplysninger, databehandling'
    },
    terms: {
      title: 'Vilkår for bruk | Xala',
      description: 'Vilkårene som gjelder for bruk av nettstedet og tjenestene til Xala Technologies AS.',
      keywords: 'vilkår, brukervilkår, betingelser, avtale'
    },
    cookies: {
      title: 'Informasjonskapsler | Xala',
      description:
        'Hvilke informasjonskapsler nettstedet vårt bruker, hva de brukes til, og hvordan du styrer dem selv.',
      keywords: 'informasjonskapsler, cookies, sporing, samtykke, personvern'
    },
    notFound: {
      title: 'Siden finnes ikke | Xala',
      description: 'Vi fant ikke siden du lette etter. Gå til forsiden, eller ta kontakt om du mener noe mangler.',
      keywords: 'siden finnes ikke, 404'
    }
  },

  en: {
    home: {
      title: 'Xala Technologies | Custom Software and AI',
      description:
        'Norwegian software house in Asker. We build custom software, AI solutions, cloud services and system integration for the public sector and private business.',
      keywords:
        'software development, custom software, AI development, cloud solutions, system integration, cybersecurity, Asker, Norway, public sector'
    },
    services: {
      title: 'Development, integration and operations | Xala',
      description:
        'Case management, SaaS development, system integration, modernisation, automation and operations. For the public sector and business.',
      keywords:
        'case management platform, SaaS application development, system integration, legacy modernisation, automation and AI, operations and security, public sector, business'
    },
    products: {
      title: 'Nine products for municipalities and business | Xala',
      description:
        'Bevillingsportal, Tilskuddsportal, Redusert foreldrebetaling, Arkitekturprinsipper, Digilist, Event Manager, Rentivu, Norchain and Digiskjema. Built by Xala.',
      keywords:
        'Bevillingsportal, Tilskuddsportal, Redusert foreldrebetaling, Arkitekturprinsipper, Digilist, Event Manager, Rentivu, Norchain, Digiskjema'
    },
    cases: {
      title: 'Case Studies | Xala Technologies',
      description:
        'What we have delivered for Statistics Norway, Norsk helsenett, Altinn, Nordre Follo, SpareBank 1, Telia, UNICEF and others.',
      keywords: 'case studies, references, projects, public sector, Statistics Norway, Altinn, digitalisation'
    },
    caseStudy: {
      title: 'Case Study | Xala Technologies',
      description:
        'A walk through one client project: the problem, the solution we built, the technology choices behind it and the measurable outcome.',
      keywords: 'case study, project, reference, software development, outcomes, technology choices'
    },
    process: {
      title: 'How We Work | Xala Technologies',
      description:
        'From idea to operations: how we map requirements, build in short cycles, test, and maintain the solution together with the client.',
      keywords: 'process, agile development, project methodology, software delivery, maintenance, collaboration'
    },
    pricing: {
      title: 'What does a case management system cost? | Xala',
      description:
        'There is no fixed price list. What drives the cost of a custom public-sector case system, what is included, and how we estimate after discovery.',
      keywords:
        'case management system cost, public sector software price, estimate, SSA-S, SSA-L, Norway'
    },
    faq: {
      title: 'Frequently asked questions | Xala',
      description:
        'Answers to what people ask us most: what a case management system costs, how long a project takes, GDPR, and who runs the solution afterwards.',
      keywords: 'FAQ, frequently asked questions, case management system, GDPR, price, operations, public sector'
    },
    status: {
      title: 'Status | Xala Technologies',
      description:
        'There is no public status page. Uptime and incidents are reported to the client through the operations agreement, not a real-time dashboard.',
      keywords: 'status, status page, uptime, incidents, operations, maintenance'
    },
    transparens: {
      title: 'Transparency: Uptime, SLA and Operations | Xala Technologies',
      description:
        'How Xala Technologies AS runs what we build: uptime and SLA commitments, security practices, and who to contact if something breaks.',
      keywords: 'transparency, uptime, SLA, operations agreement, ISO 27001, security, status'
    },
    technology: {
      title: 'Technology | Xala Technologies',
      description:
        'The stack we build on: React and TypeScript, Node.js, Python, Go and Rust, Azure, AWS and Google Cloud, Docker and Kubernetes.',
      keywords: 'React, TypeScript, Node.js, Python, Go, Rust, Azure, AWS, Kubernetes, PostgreSQL, TensorFlow, tech stack'
    },
    about: {
      title: 'About Us | Xala Technologies',
      description:
        'Xala Technologies AS is a software house in Asker, Norway. Meet the team and read why public sector clients choose us.',
      keywords: 'about Xala Technologies, software house, team, technology experts, Asker, Billingstad, Norway'
    },
    contact: {
      title: 'Contact | Xala Technologies',
      description:
        'Get in touch with Xala Technologies AS in Asker, Norway. Tell us about your project and we will reply with how we can help.',
      keywords: 'contact, technology consultation, IT consulting, request a quote, Asker, Billingstad, Norway'
    },
    bookDemo: {
      title: 'Book a demo | Xala Technologies',
      description:
        'Book a demo of Xala Technologies solutions. Tell us about your needs and we will show you how we can help.',
      keywords: 'book demo, product demo, request a demo, Xala Technologies, Asker, Norway'
    },
    careers: {
      title: 'Careers | Xala Technologies',
      description:
        'Want to build software with us? See open roles at Xala Technologies and what it is like to work in our team in Asker.',
      keywords: 'careers, jobs, open roles, developer job, software engineer, Asker, Norway, IT jobs'
    },
    blog: {
      title: 'Articles | Xala Technologies',
      description:
        'Articles on software development, AI, cloud architecture, system integration and digitalisation of the public sector.',
      keywords: 'articles, blog, software development, AI, cloud architecture, digitalisation, public sector'
    },
    blogPost: {
      title: 'Article | Xala Technologies',
      description: 'An article from the engineers at Xala Technologies on software development, architecture and digitalisation.',
      keywords: 'article, software development, architecture, AI, digitalisation'
    },
    privacy: {
      title: 'Privacy Policy | Xala Technologies',
      description:
        'How Xala Technologies AS processes personal data, what rights you have, and how to exercise them.',
      keywords: 'privacy, privacy policy, GDPR, personal data, data processing'
    },
    terms: {
      title: 'Terms of Use | Xala Technologies',
      description: 'The terms that apply to your use of the Xala Technologies AS website and services.',
      keywords: 'terms, terms of use, conditions, agreement'
    },
    cookies: {
      title: 'Cookies | Xala Technologies',
      description: 'Which cookies this site uses, what they are used for, and how you can control them yourself.',
      keywords: 'cookies, tracking, consent, privacy'
    },
    notFound: {
      title: 'Page Not Found | Xala Technologies',
      description: 'We could not find the page you were looking for. Head back to the front page, or get in touch.',
      keywords: 'page not found, 404'
    }
  },

  ar: {
    home: {
      title: 'زالا تكنولوجيز | برمجيات مخصصة وحلول ذكاء اصطناعي',
      description:
        'شركة نرويجية لتطوير البرمجيات في أسكر. نبني برمجيات مخصصة وحلول ذكاء اصطناعي وخدمات سحابية وتكامل أنظمة للقطاع العام والشركات.',
      keywords: 'تطوير البرمجيات, برمجيات مخصصة, الذكاء الاصطناعي, الحلول السحابية, تكامل الأنظمة, الأمن السيبراني, النرويج'
    },
    services: {
      title: 'خدماتنا | زالا تكنولوجيز',
      description:
        'أنظمة إدارة القضايا، بوابات المنح والتراخيص، التكامل مع المكوّنات الوطنية النرويجية، تحديث الأنظمة القائمة، الأتمتة والتشغيل طويل الأمد.',
      keywords: 'نظام إدارة القضايا, بوابة المنح, بوابة التراخيص, تكامل Altinn, Maskinporten, تحديث الأنظمة, أتمتة المعالجة, برمجيات القطاع العام'
    },
    products: {
      title: 'ستة منتجات للبلديات والأعمال | زالا',
      description:
        'Bevillingsportal وTilskuddsportal وRedusert foreldrebetaling وArkitekturprinsipper وDigilist وDigiskjema. من زالا.',
      keywords:
        'Bevillingsportal, Tilskuddsportal, Redusert foreldrebetaling, Arkitekturprinsipper, Digilist, Event Manager, Rentivu, Norchain, Digiskjema'
    },
    cases: {
      title: 'دراسات حالة | زالا تكنولوجيز',
      description:
        'ما أنجزناه لجهات مثل هيئة الإحصاء النرويجية، والشبكة الصحية النرويجية، وألتين، وسباريبانك 1، وتيليا، ويونيسف.',
      keywords: 'دراسات حالة, مشاريع, مراجع, القطاع العام, التحول الرقمي'
    },
    caseStudy: {
      title: 'دراسة حالة | زالا تكنولوجيز',
      description: 'عرض تفصيلي لمشروع واحد: التحدي، والحل الذي بنيناه، والخيارات التقنية وراءه، والنتائج القابلة للقياس.',
      keywords: 'دراسة حالة, مشروع, مرجع, تطوير البرمجيات, النتائج'
    },
    process: {
      title: 'كيف نعمل | زالا تكنولوجيز',
      description: 'من الفكرة إلى التشغيل: كيف نحدد الاحتياجات، ونطوّر بدورات قصيرة، ونختبر، وندير الحل مع العميل.',
      keywords: 'منهجية العمل, التطوير المرن, إدارة المشاريع, التشغيل, التعاون'
    },
    pricing: {
      title: 'كم تكلفة نظام إدارة القضايا؟ | زالا',
      description:
        'لا توجد قائمة أسعار ثابتة. ما الذي يحدد تكلفة نظام إدارة قضايا مخصص للقطاع العام، وما الذي يشمله التقدير، وكيف نقدّره بعد الاستكشاف.',
      keywords: 'تكلفة نظام إدارة القضايا, سعر البرمجيات للقطاع العام, تقدير, النرويج'
    },
    faq: {
      title: 'الأسئلة الشائعة | زالا',
      description:
        'أجوبة على أكثر ما يُسأل عنه: تكلفة نظام إدارة القضايا، ومدة المشروع، والخصوصية، ومن يشغّل الحل بعد التسليم.',
      keywords: 'الأسئلة الشائعة, نظام إدارة القضايا, الخصوصية, السعر, التشغيل, القطاع العام'
    },
    status: {
      title: 'حالة التشغيل | زالا تكنولوجيز',
      description:
        'لا توجد صفحة حالة عامة. يُبلَّغ العميل بوقت التشغيل والحوادث عبر اتفاقية التشغيل، لا عبر لوحة معلومات آنية.',
      keywords: 'حالة التشغيل, صفحة الحالة, معدل التشغيل, الحوادث, التشغيل'
    },
    transparens: {
      title: 'الشفافية: التشغيل واتفاقية مستوى الخدمة | زالا تكنولوجيز',
      description:
        'كيف تُشغّل زالا تكنولوجيز ما تبنيه: التزامات وقت التشغيل واتفاقية مستوى الخدمة، ممارسات الأمن، ومن تتواصل معه عند حدوث عطل.',
      keywords: 'الشفافية, وقت التشغيل, اتفاقية مستوى الخدمة, اتفاقية التشغيل, ISO 27001, الأمن, الحالة'
    },
    technology: {
      title: 'التقنيات | زالا تكنولوجيز',
      description:
        'التقنيات التي نبني عليها: React وTypeScript، وNode.js، وPython وGo وRust، وAzure وAWS وGoogle Cloud، وDocker وKubernetes.',
      keywords: 'React, TypeScript, Node.js, Python, Go, Rust, Azure, AWS, Kubernetes, PostgreSQL, TensorFlow'
    },
    about: {
      title: 'من نحن | زالا تكنولوجيز',
      description: 'زالا تكنولوجيز شركة لتطوير البرمجيات في أسكر بالنرويج. تعرّف على الفريق ولماذا يختارنا عملاء القطاع العام.',
      keywords: 'من نحن, شركة تطوير برمجيات, الفريق, خبراء التقنية, أسكر, النرويج'
    },
    contact: {
      title: 'اتصل بنا | زالا تكنولوجيز',
      description: 'تواصل مع زالا تكنولوجيز في أسكر بالنرويج. أخبرنا عن مشروعك وسنوضح لك كيف يمكننا المساعدة.',
      keywords: 'اتصل بنا, استشارة تقنية, استشارات تقنية معلومات, عرض سعر, النرويج'
    },
    bookDemo: {
      title: 'احجز عرضًا توضيحيًا | زالا تكنولوجيز',
      description: 'احجز عرضًا توضيحيًا لحلول زالا تكنولوجيز. أخبرنا عن احتياجاتك وسنوضح لك كيف يمكننا المساعدة.',
      keywords: 'حجز عرض توضيحي, عرض المنتج, زالا تكنولوجيز, النرويج'
    },
    careers: {
      title: 'الوظائف | زالا تكنولوجيز',
      description: 'هل ترغب في تطوير البرمجيات معنا؟ تعرّف على الوظائف المتاحة في زالا تكنولوجيز وطبيعة العمل في فريقنا.',
      keywords: 'وظائف, فرص عمل, مطور برمجيات, مهندس برمجيات, النرويج'
    },
    blog: {
      title: 'مقالات | زالا تكنولوجيز',
      description: 'مقالات في تطوير البرمجيات، والذكاء الاصطناعي، والهندسة السحابية، وتكامل الأنظمة، ورقمنة القطاع العام.',
      keywords: 'مقالات, مدونة, تطوير البرمجيات, ذكاء اصطناعي, هندسة سحابية, التحول الرقمي'
    },
    blogPost: {
      title: 'مقال | زالا تكنولوجيز',
      description: 'مقال من مهندسي زالا تكنولوجيز حول تطوير البرمجيات والهندسة المعمارية والتحول الرقمي.',
      keywords: 'مقال, تطوير البرمجيات, هندسة معمارية, ذكاء اصطناعي'
    },
    privacy: {
      title: 'سياسة الخصوصية | زالا تكنولوجيز',
      description: 'كيف تعالج زالا تكنولوجيز البيانات الشخصية، وما هي حقوقك، وكيف يمكنك استخدامها.',
      keywords: 'الخصوصية, سياسة الخصوصية, اللائحة العامة لحماية البيانات, البيانات الشخصية'
    },
    terms: {
      title: 'شروط الاستخدام | زالا تكنولوجيز',
      description:
        'الشروط والأحكام التي تحكم استخدامك لموقع زالا تكنولوجيز وخدماتها، بما في ذلك حقوق الملكية الفكرية وحدود المسؤولية.',
      keywords: 'الشروط, شروط الاستخدام, الأحكام, الاتفاقية'
    },
    cookies: {
      title: 'ملفات تعريف الارتباط | زالا تكنولوجيز',
      description: 'ملفات تعريف الارتباط التي يستخدمها الموقع، والغرض منها، وكيف يمكنك التحكم بها.',
      keywords: 'ملفات تعريف الارتباط, التتبع, الموافقة, الخصوصية'
    },
    notFound: {
      title: 'الصفحة غير موجودة | زالا تكنولوجيز',
      description: 'لم نتمكن من العثور على الصفحة المطلوبة. عد إلى الصفحة الرئيسية أو تواصل معنا.',
      keywords: 'الصفحة غير موجودة, 404'
    }
  }
};

/** Falls back to Norwegian, the site's default language, for unknown input. */
export const getPageSEO = (pageId: PageId, language: Language): SEOContent => {
  const byLanguage = seoContent[language] ?? seoContent.no;
  return byLanguage[pageId] ?? seoContent.no[pageId] ?? seoContent.no.home;
};

export const getAllPageIds = (): PageId[] => {
  return Object.keys(seoContent.no) as PageId[];
};

export type { Language, PageId, SEOContent };
