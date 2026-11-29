import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  BarChart3,
  Compass,
  FolderGit2,
  GitCompareArrows,
  LayoutDashboard,
  Map,
  Menu,
  PanelLeftClose,
  Sparkles,
  Target,
  X,
} from 'lucide-react'
import { isSupabaseConfigured } from '../../services/supabaseClient'
import { cn } from '../../utils/cn'
import { Badge } from '../ui/Badge'
import { GrowviaLogo } from './GrowviaLogo'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, matchPaths: ['/', '/dashboard'] },
  { to: '/careers', label: 'Career Explorer', icon: Compass },
  { to: '/assessments', label: 'Skill Assessment', icon: Target },
  { to: '/skill-gaps', label: 'Skill Gap Analysis', icon: GitCompareArrows },
  { to: '/roadmap', label: 'Learning Roadmap', icon: Map },
  { to: '/projects', label: 'Projects', icon: FolderGit2 },
  { to: '/progress', label: 'Progress', icon: BarChart3 },
]

/**
 * Responsive SaaS application shell with ChatGPT-style collapsible deep-navy sidebar.
 * Desktop: pushes/resizes main content smoothly.
 * Mobile: slide-in overlay drawer with backdrop dismissal.
 */
export function AppShell({ title = 'Workspace', subtitle, children }) {
  const [desktopOpen, setDesktopOpen] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    if (!mobileOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileOpen])

  const handleToggleSidebar = () => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      setDesktopOpen((prev) => !prev)
    } else {
      setMobileOpen((prev) => !prev)
    }
  }

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full w-68 bg-navy-900 text-slate-200 select-none">
      <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <GrowviaLogo theme="dark" />
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setDesktopOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
          >
            <PanelLeftClose className="h-4.5 w-4.5" />
          </button>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isRouteActive = item.matchPaths
            ? item.matchPaths.includes(location.pathname)
            : location.pathname === item.to

          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={() =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  isRouteActive
                    ? 'bg-teal-600/20 text-teal-300 border border-teal-500/30'
                    : 'text-slate-300 hover:bg-white/6 hover:text-white border border-transparent',
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="p-4 m-3 rounded-xl bg-navy-800/90 border border-white/10 space-y-1.5 shrink-0">
        <div className="flex items-center gap-2 text-xs font-semibold text-teal-300">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Evidence-Based Engine
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Skill readiness is computed from assessments, completed tasks, and project proof.
        </p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Collapsible Sidebar (pushes/resizes content smoothly) */}
      <aside
        id="growvia-desktop-sidebar"
        aria-hidden={!desktopOpen}
        inert={!desktopOpen}
        className={cn(
          'hidden lg:block shrink-0 bg-navy-900 overflow-hidden transition-[width] duration-200 ease-in-out',
          desktopOpen ? 'w-68 border-r border-slate-200' : 'w-0 border-r-0',
        )}
      >
        <div
          className={cn(
            'sticky top-0 h-screen w-68 transition-opacity duration-200',
            desktopOpen ? 'opacity-100' : 'opacity-0 pointer-events-none',
          )}
        >
          {renderSidebarContent(false)}
        </div>
      </aside>

      {/* Mobile Slide-In Overlay Drawer */}
      <div
        className={cn(
          'fixed inset-0 z-40 lg:hidden flex transition-opacity duration-200',
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        )}
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
      >
        <div
          className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
        <aside
          className={cn(
            'relative z-10 w-68 max-w-[85vw] h-full shadow-2xl transition-transform duration-200 ease-in-out',
            mobileOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          {renderSidebarContent(true)}
        </aside>
      </div>

      {/* Main Content Area (expands cleanly when sidebar collapses) */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={handleToggleSidebar}
              aria-label="Toggle navigation sidebar"
              title="Toggle sidebar"
              className="p-2 -ml-2 rounded-lg text-slate-600 hover:text-navy-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-navy-900 truncate">{title}</h1>
              {subtitle && <p className="text-xs text-slate-500 truncate hidden sm:block">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Badge variant={isSupabaseConfigured ? 'teal' : 'amber'}>
              {isSupabaseConfigured ? 'AI Ready · Demo' : 'Demo Mode'}
            </Badge>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  )
}
