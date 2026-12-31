import { useEffect, useRef } from 'react';
import {
  BarChart3,
  Building2,
  Download,
  FileText,
  History,
  LayoutDashboard,
  Leaf,
  Lightbulb,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { NavSectionId } from '../types/filing';
import { ReWearLogo } from './ReWearLogo';

interface SidebarProps {
  activeSection: NavSectionId;
  onSelectSection: (id: NavSectionId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  alertCount: number;
}

const NAV_ITEMS: Array<{
  id: NavSectionId;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Company Profile', icon: Building2 },
  { id: 'story', label: 'Our Story', icon: History },
  { id: 'financials', label: 'Financial Analysis', icon: BarChart3 },
  { id: 'sustainability', label: 'Sustainability Impact', icon: Leaf },
  { id: 'risks', label: 'Risk & Alerts', icon: ShieldAlert },
  { id: 'filings', label: 'Filing Records', icon: FileText },
  { id: 'insights', label: 'Business Insights', icon: Lightbulb },
  { id: 'downloads', label: 'Downloads', icon: Download },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  alertCount,
}: SidebarProps) {
  const asideRef = useRef<HTMLElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  const handleClick = (id: NavSectionId) => {
    onSelectSection(id);
    onCloseMobile();
  };

  // Prevent background page scrolling while mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  // Keep wheel scrolling strictly inside the sidebar (never chain to the main content)
  useEffect(() => {
    const aside = asideRef.current;
    if (!aside) return;

    const handleWheel = (e: WheelEvent) => {
      const nav = navRef.current;
      if (!nav) {
        e.preventDefault();
        return;
      }

      const maxScroll = nav.scrollHeight - nav.clientHeight;
      if (maxScroll <= 0) {
        // Nothing scrollable inside sidebar — block page scroll behind it
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      const targetInsideNav = nav.contains(e.target as Node);
      if (!targetInsideNav) {
        // Scrolling over sidebar header/footer moves only the nav list
        e.preventDefault();
        nav.scrollTop += e.deltaY;
        return;
      }

      // Stop scroll chaining at top or bottom edges of the sidebar nav
      const atTop = nav.scrollTop <= 0 && e.deltaY < 0;
      const atBottom = nav.scrollTop >= maxScroll - 1 && e.deltaY > 0;
      if (atTop || atBottom) {
        e.preventDefault();
      }
      e.stopPropagation();
    };

    aside.addEventListener('wheel', handleWheel, { passive: false });
    return () => aside.removeEventListener('wheel', handleWheel);
  }, []);

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#10261D]/50 backdrop-blur-[1px] touch-none lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Fixed Sidebar (Desktop + Slide-over Mobile Drawer) */}
      <aside
        ref={asideRef}
        aria-label="Primary navigation"
        className={`fixed inset-y-0 left-0 z-50 h-dvh overflow-hidden overscroll-contain flex flex-col bg-[#FFFFFF] dark:bg-[#161C18] border-r border-[#DFE6DF] dark:border-[#26312A] transition-[width,transform] duration-200 ease-out ${
          collapsed ? 'lg:w-[76px]' : 'lg:w-64'
        } w-64 ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div
          className={`h-20 border-b border-[#E7F0E7] dark:border-[#26312A] flex items-center shrink-0 ${
            collapsed ? 'lg:justify-center lg:px-2 px-4 justify-between' : 'justify-between px-4'
          }`}
        >
          <button
            type="button"
            onClick={() => handleClick('overview')}
            aria-label="Go to Overview"
            className={`flex items-center overflow-hidden cursor-pointer ${
              collapsed ? 'lg:justify-center' : ''
            }`}
          >
            {collapsed ? (
              <span className="hidden lg:inline-flex items-center justify-center">
                <ReWearLogo variant="compact" className="h-10 w-10 object-cover rounded-lg bg-[#F8F6EF]" />
              </span>
            ) : null}
            <span className={collapsed ? 'lg:hidden inline-flex' : 'inline-flex'}>
              <ReWearLogo variant="full" className="h-14 w-auto" />
            </span>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-lg text-[#505B53] dark:text-[#A9B5AC] hover:bg-[#E7F0E7] dark:hover:bg-[#232D27] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav ref={navRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const showCount = item.id === 'risks' && alertCount > 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleClick(item.id)}
                title={collapsed ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  collapsed ? 'lg:justify-center lg:px-0 px-3 py-2.5 gap-3' : 'px-3 py-2.5 gap-3'
                } ${
                  isActive
                    ? 'bg-[#174D35] text-[#FFFFFF] dark:bg-[#3B8B5A] dark:text-[#FFFFFF]'
                    : 'text-[#39423B] dark:text-[#C5CFC7] hover:bg-[#E7F0E7] dark:hover:bg-[#212B25] hover:text-[#174D35] dark:hover:text-[#FFFFFF]'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                <span
                  className={`truncate whitespace-nowrap flex-1 text-left ${
                    collapsed ? 'lg:hidden' : ''
                  }`}
                >
                  {item.label}
                </span>
                {showCount && (
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      collapsed ? 'lg:hidden' : ''
                    } ${
                      isActive ? 'text-[#E7F0E7]' : 'text-[#92400E] dark:text-[#FBBF24]'
                    }`}
                  >
                    {alertCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Collapse Toggle (Desktop) */}
        <div className="p-3 border-t border-[#E7F0E7] dark:border-[#26312A] hidden lg:block shrink-0">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`w-full flex items-center rounded-xl px-3 py-2 text-xs font-medium text-[#4A554D] dark:text-[#A9B5AC] hover:bg-[#E7F0E7] dark:hover:bg-[#212B25] hover:text-[#174D35] dark:hover:text-[#FFFFFF] transition-colors cursor-pointer ${
              collapsed ? 'justify-center px-0' : 'gap-2.5'
            }`}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">Collapse Sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
