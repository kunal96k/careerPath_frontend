import { Briefcase, FileCheck2, LayoutDashboard, LayoutGrid, User, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

export interface MobileBottomNavSlot {
  id: string;
  label: string;
  icon: typeof LayoutDashboard;
  active: boolean;
  onClick: () => void;
}

interface MobileBottomNavProps {
  drawerOpen: boolean;
  unreadNotificationCount: number;
  onToggleDrawer: () => void;
  /** Optional 4 slots (2 left of Menu, 2 right of Menu) for role-based reuse without altering Student defaults */
  customSlots?: [
    MobileBottomNavSlot,
    MobileBottomNavSlot,
    MobileBottomNavSlot,
    MobileBottomNavSlot,
  ];
}

export function MobileBottomNav({
  drawerOpen,
  unreadNotificationCount,
  onToggleDrawer,
  customSlots,
}: MobileBottomNavProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => location.pathname.startsWith(path);

  const navBtnClass = (active: boolean) =>
    `flex flex-col items-center justify-center gap-1 min-h-[52px] rounded-xl px-1 py-1.5 text-[11px] transition-colors cursor-pointer ${
      active
        ? 'text-indigo-600 font-semibold'
        : 'text-slate-500 hover:text-slate-800 font-medium'
    }`;

  const defaultSlots: [
    MobileBottomNavSlot,
    MobileBottomNavSlot,
    MobileBottomNavSlot,
    MobileBottomNavSlot,
  ] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      active: isActive('/dashboard'),
      onClick: () => navigate('/dashboard'),
    },
    {
      id: 'jobs',
      label: 'Jobs',
      icon: Briefcase,
      active: isActive('/jobs'),
      onClick: () => navigate('/jobs'),
    },
    {
      id: 'applications',
      label: 'Applied',
      icon: FileCheck2,
      active: isActive('/applications'),
      onClick: () => navigate('/applications'),
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      active: isActive('/profile'),
      onClick: () => navigate('/profile'),
    },
  ];

  const [slot1, slot2, slot3, slot4] = customSlots ?? defaultSlots;

  const renderSlot = (slot: MobileBottomNavSlot) => {
    const Icon = slot.icon;
    return (
      <button
        key={slot.id}
        type="button"
        onClick={slot.onClick}
        aria-current={slot.active ? 'page' : undefined}
        className={navBtnClass(slot.active)}
      >
        <Icon
          className={`h-5 w-5 ${slot.active ? 'text-indigo-600' : 'text-slate-500'}`}
          aria-hidden="true"
        />
        <span className="truncate max-w-full">{slot.label}</span>
      </button>
    );
  };

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200/90 bg-white/95 backdrop-blur-md shadow-[0_-6px_24px_rgba(15,23,42,0.06)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="max-w-xl mx-auto grid grid-cols-5 items-end px-2 pt-1.5 pb-1.5">
        {renderSlot(slot1)}
        {renderSlot(slot2)}

        {/* 3. Center Main Elevated App Drawer Button */}
        <div className="flex flex-col items-center justify-end pb-1.5">
          <button
            type="button"
            onClick={onToggleDrawer}
            aria-label={drawerOpen ? 'Close app menu drawer' : 'Open app menu drawer'}
            aria-expanded={drawerOpen}
            aria-controls="mobile-app-drawer"
            className={`relative -mt-7 inline-flex h-[52px] w-[52px] items-center justify-center rounded-2xl text-white ring-4 ring-white transition-all duration-150 active:scale-95 cursor-pointer ${
              drawerOpen
                ? 'bg-slate-900 shadow-[0_10px_24px_rgba(15,23,42,0.28)]'
                : 'bg-indigo-600 hover:bg-indigo-700 shadow-[0_10px_24px_rgba(79,70,229,0.36)]'
            }`}
          >
            {drawerOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <LayoutGrid className="h-5 w-5" aria-hidden="true" />
            )}
            {!drawerOpen && unreadNotificationCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-rose-500 ring-2 ring-white"
              />
            )}
          </button>
          <span
            className={`mt-2.5 text-[11px] font-semibold leading-none ${
              drawerOpen ? 'text-slate-900' : 'text-indigo-600'
            }`}
          >
            {drawerOpen ? 'Close' : 'Menu'}
          </span>
        </div>

        {renderSlot(slot3)}
        {renderSlot(slot4)}
      </div>
    </nav>
  );
}
