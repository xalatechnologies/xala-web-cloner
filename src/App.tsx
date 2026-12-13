import { BrowserRouter as Router, Routes, Route, useParams } from 'react-router-dom';
import { Navigate } from './lib/localized-router';
import LocaleSync from './components/LocaleSync';
import { Suspense } from 'react';
import { lazyRoute } from './lib/lazy-route';
import { HelmetProvider } from 'react-helmet-async';
import AppProviders from './components/providers/AppProviders';
import { GDPRNotification } from './components/gdpr/GDPRNotification';
import { ChatWidget } from './components/chat/ChatWidget';
import ScrollToTop from './components/ScrollToTop';
import PageLoader from './components/PageLoader';
import RouteErrorBoundary from './components/error/RouteErrorBoundary';
import RouteSEO from './components/seo/RouteSEO';
import ConsentedAnalytics from './components/seo/ConsentedAnalytics';
import { MICROSOFT_CLARITY_ID, PLAUSIBLE_DOMAIN } from './lib/analytics/ids';

const Home = lazyRoute(() => import('./pages/Index'));
const PrivacyPolicy = lazyRoute(() => import('./pages/PrivacyPolicy'));
const Terms = lazyRoute(() => import('./pages/Terms'));
const CookiesPolicy = lazyRoute(() => import('./pages/CookiesPolicy'));
const TjenesterPage = lazyRoute(() => import('./pages/TjenesterPage'));
const ProdukterPage = lazyRoute(() => import('./pages/ProdukterPage'));
const ProduktDetaljPage = lazyRoute(() => import('./pages/ProduktDetaljPage'));
const TjenesteDetaljPage = lazyRoute(() => import('./pages/TjenesteDetaljPage'));
const CaserPage = lazyRoute(() => import('./pages/CaserPage'));
const SlikViJobberPage = lazyRoute(() => import('./pages/SlikViJobberPage'));
const PriserPage = lazyRoute(() => import('./pages/PriserPage'));
const FaqPage = lazyRoute(() => import('./pages/FaqPage'));
const StatusPage = lazyRoute(() => import('./pages/StatusPage'));
const TransparensPage = lazyRoute(() => import('./pages/TransparensPage'));
const TeknologiPage = lazyRoute(() => import('./pages/TeknologiPage'));
const OmOssPage = lazyRoute(() => import('./pages/OmOssPage'));
const KontaktPage = lazyRoute(() => import('./pages/KontaktPage'));
const BookDemoPage = lazyRoute(() => import('./pages/BookDemoPage'));
const KarrierePage = lazyRoute(() => import('./pages/KarrierePage'));
const CaseStudyDetailPage = lazyRoute(() => import('./pages/CaseStudyDetailPage'));
const BloggPage = lazyRoute(() => import('./pages/BloggPage'));
const BloggPostPage = lazyRoute(() => import('./pages/BloggPostPage'));
const SearchPage = lazyRoute(() => import('./pages/SearchPage'));
const NotFound = lazyRoute(() => import('./pages/NotFound'));

// All trackers, including gtag, mount only after the visitor accepts cookies.
const analyticsConfig = {
  microsoftClarityId: MICROSOFT_CLARITY_ID,
  plausibleDomain: PLAUSIBLE_DOMAIN
};


const BlogPostRedirect = () => <Navigate to={`/blogg/${useParams().slug ?? ''}`} replace />;

// The same page tree twice: Norwegian at the root, English under /en.
// Routes are built by a function, not a component, because <Routes> only
// accepts <Route> children.
const pageRoutes = (prefix: '' | '/en') => (
  <>
                <Route path={`${prefix}/`} element={<Home />} />
                <Route path={`${prefix}/tjenester`} element={<TjenesterPage />} />
                <Route path={`${prefix}/tjenester/:slug`} element={<TjenesteDetaljPage />} />
                <Route path={`${prefix}/produkter`} element={<ProdukterPage />} />
                <Route path={`${prefix}/produkter/:slug`} element={<ProduktDetaljPage />} />
                <Route path={`${prefix}/caser`} element={<CaserPage />} />
                {/* Restored: the squash-merge of #7 dropped this route while
                    CaseStudyCard and CaserPage kept linking to /caser/:slug,
                    so all 18 case study cards led to the 404 page. */}
                <Route path={`${prefix}/caser/:slug`} element={<CaseStudyDetailPage />} />
                <Route path={`${prefix}/use-cases`} element={<Navigate to="/caser" replace />} />
                <Route path={`${prefix}/slik-vi-jobber`} element={<SlikViJobberPage />} />
                <Route path={`${prefix}/priser`} element={<PriserPage />} />
                <Route path={`${prefix}/pris`} element={<Navigate to="/priser" replace />} />
                <Route path={`${prefix}/faq`} element={<FaqPage />} />
                <Route path={`${prefix}/status`} element={<StatusPage />} />
                <Route path={`${prefix}/transparens`} element={<TransparensPage />} />
                <Route path={`${prefix}/transparency`} element={<Navigate to="/transparens" replace />} />
                <Route path={`${prefix}/teknologi`} element={<TeknologiPage />} />
                <Route path={`${prefix}/om-oss`} element={<OmOssPage />} />
                <Route path={`${prefix}/kontakt`} element={<KontaktPage />} />
                <Route path={`${prefix}/book-demo`} element={<BookDemoPage />} />
                {/* Restored likewise — Footer links to /karriere. */}
                <Route path={`${prefix}/karriere`} element={<KarrierePage />} />
                {/* The blog is Norwegian-only, so it has no /en twin: /en/blogg
                    sends visitors to the one real copy. */}
                {prefix === '' ? (
                  <>
                    <Route path="/blogg" element={<BloggPage />} />
                    <Route path="/blogg/:slug" element={<BloggPostPage />} />
                  </>
                ) : (
                  <>
                    <Route path="/en/blogg" element={<Navigate to="/blogg" replace />} />
                    <Route path="/en/blogg/:slug" element={<BlogPostRedirect />} />
                  </>
                )}
                <Route path={`${prefix}/privacy`} element={<PrivacyPolicy />} />
                <Route path={`${prefix}/personvern`} element={<Navigate to="/privacy" replace />} />
                <Route path={`${prefix}/terms`} element={<Terms />} />
                <Route path={`${prefix}/cookies`} element={<CookiesPolicy />} />
                {/* English-only: Norwegian searches at /blogg, which also covers the articles. */}
                {prefix === '/en' && <Route path="/en/search" element={<SearchPage />} />}
                <Route path={`${prefix}/*`} element={<NotFound />} />
              </>
);

const App = () => {
  return (
    <AppProviders>
      <HelmetProvider>
        <Router>
          <LocaleSync />
          <ScrollToTop />
          {/* Outside Suspense so head tags are present on first paint rather
              than only after the lazy page chunk resolves. */}
          <RouteSEO />
          {/* Site-wide and consent-gated, rather than only on /kontakt. */}
          <ConsentedAnalytics {...analyticsConfig} />
          {/* A code-split route whose chunk a deploy has replaced rejects
              during render; without a boundary React re-throws that as an
              uncaught exception and unmounts the whole tree. */}
          <RouteErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {pageRoutes('')}
                {pageRoutes('/en')}
              </Routes>
              <GDPRNotification />
              <ChatWidget />
            </Suspense>
          </RouteErrorBoundary>
        </Router>
      </HelmetProvider>
    </AppProviders>
  );
};

export { analyticsConfig };
export default App;