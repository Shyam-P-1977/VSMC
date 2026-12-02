import { lazy, Suspense, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, MapPin, Menu, PanelLeftClose, PanelLeftOpen, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Brand } from './Brand';
import { Notifications } from './Notifications';
import { dashboardPath, linkIsActive, roleLabel, roleLinks } from '../navigation';
import { Avatar, Breadcrumbs, CommandPalette, Drawer, Dropdown, IconButton, PageHeader, ThemeToggle } from '../../shared/ui';

const LocationModal = lazy(() => import('../../features/customer/LocationModal').then(module => ({ default: module.LocationModal })));

function WorkspaceNav({ links, current, collapsed, onNavigate }) {
  return <nav aria-label="Workspace" className={`grid gap-0.5 ${collapsed ? 'px-2' : 'px-2.5'}`}>
    {links.map(({ label, path, icon: Icon, ...rest }) => {
      const active = linkIsActive({ path, ...rest }, current);
      return <Link key={path} to={path} onClick={onNavigate} aria-current={active ? 'page' : undefined} aria-label={collapsed ? label : undefined}
        title={collapsed ? label : undefined}
        className={`group relative flex min-h-11 items-center gap-2.5 rounded-control text-sm ${collapsed ? 'justify-center px-0' : 'px-3'} ${active ? 'bg-status-accepted-surface font-semibold text-status-accepted' : 'font-medium text-muted hover:bg-surface-muted hover:text-content'}`}>
        <Icon className="size-[1.05rem] shrink-0" aria-hidden />
        {!collapsed && <span className="truncate">{label}</span>}
        {active && <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-accent" aria-hidden />}
      </Link>;
    })}
  </nav>;
}

export function DashboardLayout({ children, title = 'Dashboard', subtitle }) {
  const { user, logout, isCustomer, userLocation } = useAuth();
  const { pathname } = useLocation();
  const links = roleLinks(user?.Role);
  const workspace = roleLabel(user?.Role);
  const profile = links.find(link => link.path.endsWith('/profile'));
  const current = links.find(link => linkIsActive(link, pathname))?.label || title;
  const centerCode = user?.Center_Code || user?.center_code;
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('vscms_sidebar') === 'collapsed');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandsOpen, setCommandsOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);

  function toggleSidebar() {
    localStorage.setItem('vscms_sidebar', collapsed ? 'expanded' : 'collapsed');
    setCollapsed(!collapsed);
  }

  return (
    <div data-testid="dashboard-shell" className="min-h-screen min-w-0 bg-surface-base text-content lg:flex">
      <a href="#workspace-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-toast focus:rounded-control focus:bg-surface-overlay focus:p-3">Skip to content</a>
      <CommandPalette open={commandsOpen} onOpenChange={setCommandsOpen} links={links} onLogout={logout} />
      {locationOpen && <Suspense fallback={<span className="sr-only" role="status">Loading location settings</span>}><LocationModal isOpen onClose={() => setLocationOpen(false)} /></Suspense>}

      <aside data-testid="workspace-sidebar" className={`sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-edge bg-surface-raised lg:flex ${collapsed ? 'w-[4.5rem]' : 'w-[15rem]'}`}>
        <div className={`flex h-16 shrink-0 items-center border-b border-edge ${collapsed ? 'justify-center' : 'px-4'}`}><Brand condensed={collapsed} /></div>
        {!collapsed && <div className="px-4 pb-2 pt-5"><p className="text-xs font-semibold uppercase tracking-wider text-subtle">{workspace}</p>{centerCode && <p className="mt-1 truncate font-mono text-xs text-muted" title="Workshop code">{centerCode}</p>}</div>}
        <div className="min-h-0 flex-1 overflow-y-auto py-2"><WorkspaceNav links={links} current={pathname} collapsed={collapsed} /></div>
        <div className={`border-t border-edge py-2 ${collapsed ? 'text-center' : 'px-2.5'}`}>
          {collapsed ? <IconButton icon={PanelLeftOpen} label="Expand sidebar" onClick={toggleSidebar} aria-expanded={false} /> :
            <button type="button" data-testid="sidebar-collapse" onClick={toggleSidebar} aria-expanded className="flex min-h-11 w-full items-center gap-2 rounded-control px-3 text-sm text-muted hover:bg-surface-muted"><PanelLeftClose aria-hidden className="size-4" />Collapse sidebar</button>}
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-sticky flex min-h-16 min-w-0 items-center justify-between gap-1.5 border-b border-edge bg-surface-raised/95 px-2 backdrop-blur-md sm:gap-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-1 sm:gap-2">
            <IconButton icon={Menu} label="Open sidebar" className="lg:hidden" onClick={() => setMobileOpen(true)} aria-expanded={mobileOpen} />
            <Breadcrumbs items={[{ label: workspace, to: dashboardPath(user?.Role) }, { label: current }]} className="hidden sm:block" />
            <span className="truncate text-sm font-semibold sm:hidden">{current}</span>
          </div>
          <div className="flex shrink-0 items-center gap-0 sm:gap-0.5">
            {isCustomer && <IconButton icon={MapPin} label={userLocation?.area ? `Change location, ${userLocation.area}` : 'Change location'} onClick={() => setLocationOpen(true)} />}
            <button type="button" aria-label="Search workspace" data-testid="workspace-search" onClick={() => setCommandsOpen(true)} className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-control text-sm text-muted hover:bg-surface-muted xl:border xl:border-edge xl:px-3">
              <Search aria-hidden className="size-[1.125rem]" /><span className="hidden xl:inline">Search</span><kbd className="hidden rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs xl:inline">Ctrl K</kbd>
            </button>
            <ThemeToggle className="hidden min-[410px]:inline-flex" />
            <Notifications />
            <Dropdown label="Account menu" triggerContent={<><Avatar name={user?.Name} size="sm" /><ChevronDown aria-hidden className="hidden size-3.5 text-muted sm:block" /></>} items={[
              ...(profile ? [{ label: profile.label, to: profile.path }] : []),
              { label: 'Public site', to: '/' },
              { label: 'Sign out', onSelect: logout },
            ]} />
          </div>
        </header>

        <main id="workspace-content" tabIndex={-1} className="mx-auto min-w-0 max-w-[96rem] px-page-gutter py-5 sm:py-7">
          <PageHeader title={title} description={subtitle} testId="workspace-page-header" />
          {children}
        </main>
      </div>

      <Drawer isOpen={mobileOpen} onClose={() => setMobileOpen(false)} title={workspace} subtitle={centerCode ? `Workshop code ${centerCode}` : user?.Name} testId="mobile-navigation" width="max-w-xs">
        <WorkspaceNav links={links} current={pathname} onNavigate={() => setMobileOpen(false)} />
        <div className="mt-3 flex items-center justify-between border-t border-edge pt-3"><ThemeToggle /><button type="button" onClick={logout} className="min-h-11 rounded-control px-3 text-sm font-semibold text-danger">Sign out</button></div>
      </Drawer>
      <div id="ai-assistant-root" data-testid="assistant-mount" className="pointer-events-none fixed bottom-4 right-4 z-assistant empty:hidden" />
    </div>
  );
}
