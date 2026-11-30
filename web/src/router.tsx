import {
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
  useRouterState,
} from '@tanstack/react-router';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { NetworkBanner } from '@/components/layout/NetworkBanner';
import { SupportFloatingWidget } from '@/components/support/SupportFloatingWidget';
import { BlogPage } from '@/pages/BlogPage';
import { BlogDetailPage } from '@/pages/BlogDetailPage';
import { AboutPage } from '@/pages/AboutPage';
import { CreateInvoicePage } from '@/pages/CreateInvoicePage';
import { CreateProjectPage } from '@/pages/CreateProjectPage';
import { CreateWizardPage } from '@/pages/CreateWizardPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { InvoiceDetailPage } from '@/pages/InvoiceDetailPage';
import { LandingPage } from '@/pages/LandingPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ProjectRoomPage } from '@/pages/ProjectRoomPage';

const rootRoute = createRootRoute({
  component: function RootLayout() {
    const { location } = useRouterState();
    const isAppShell =
      location.pathname.startsWith('/projects') ||
      location.pathname.startsWith('/project') ||
      location.pathname.startsWith('/invoices') ||
      location.pathname.startsWith('/wallet') ||
      location.pathname.startsWith('/transactions') ||
      location.pathname.startsWith('/disputes') ||
      location.pathname.startsWith('/notifications');

    if (isAppShell) {
      return (
        <div className="min-h-screen bg-[#050609] text-white font-sans antialiased selection:bg-cyan-500 selection:text-black relative">
          <div className="bg-ambient" />
          <div className="noise-overlay" />
          <div className="relative z-10">
            <Outlet />
          </div>
          <SupportFloatingWidget />
        </div>
      );
    }

    return (
      <>
        <div className="bg-ambient" />
        <div className="noise-overlay" />
        <NetworkBanner />
        <Navbar />
        <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 min-h-[calc(100vh-8rem)]">
          <Outlet />
        </main>
        <Footer />
        <SupportFloatingWidget />
      </>
    );
  },
  notFoundComponent: () => <NotFoundPage />,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LandingPage,
});

const projectsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/projects',
  component: DashboardPage,
});

const invoicesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/invoices',
  component: DashboardPage,
});

const invoicesNewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/invoices/new',
  component: CreateInvoicePage,
});

const invoiceDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/invoices/$id',
  component: InvoiceDetailPage,
});

const walletRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/wallet',
  component: DashboardPage,
});

const transactionsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/transactions',
  component: DashboardPage,
});

const disputesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/disputes',
  component: DashboardPage,
});

const notificationsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/notifications',
  component: DashboardPage,
});

const projectCreateRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/project/create',
  component: CreateProjectPage,
});

const projectsCreateAliasRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/projects/create',
  component: CreateProjectPage,
});

const createRouteDef = createRoute({
  getParentRoute: () => rootRoute,
  path: '/create',
  component: CreateWizardPage,
});

const escrowRoomRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/escrow/$hash',
  component: ProjectRoomPage,
});

const blogRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/blog',
  component: BlogPage,
});

const blogDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/blog/$slug',
  component: BlogDetailPage,
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about',
  component: AboutPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  projectsRoute,
  invoicesRoute,
  invoicesNewRoute,
  invoiceDetailRoute,
  walletRoute,
  transactionsRoute,
  disputesRoute,
  notificationsRoute,
  projectCreateRoute,
  projectsCreateAliasRoute,
  createRouteDef,
  escrowRoomRoute,
  blogRoute,
  blogDetailRoute,
  aboutRoute,
]);

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  defaultNotFoundComponent: () => <NotFoundPage />,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
