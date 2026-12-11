import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronRight,
  Globe,
  GraduationCap,
  HeartHandshake,
  Home,
  Landmark,
  LogOut,
  Menu,
  MessageSquare,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  PenSquare,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
  UsersRound,
  X,
} from 'lucide-react';
import {
  getParentCategoryForScreen,
  NAV_CATEGORIES,
  NavCategoryConfig,
  NavIconName,
  resolveActiveNavScreen,
} from '../../config/navigation';
import { NavGroupId, useLanguage } from '../../i18n/translations';
import { AppScreen, Member, NotificationItem } from '../../types';
import { toBengaliNumber } from '../../utils/formatters';
import { Avatar, BrandMark } from '../ui/MediaElements';

interface NavigationShellProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen, targetId?: string) => void;
  currentUser: Member;
  notifications: NotificationItem[];
  unreadMessagesCount: number;
  pendingConnectionsCount: number;
  onMarkAllRead: () => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

const SIDEBAR_STORAGE_KEY = 'hello_bd_sidebar_collapsed';

function renderNavIcon(name: NavIconName, className = 'w-4 h-4') {
  switch (name) {
    case 'home':
      return <Home className={className} />;
    case 'alert':
      return <AlertTriangle className={className} />;
    case 'building':
      return <Building2 className={className} />;
    case 'landmark':
      return <Landmark className={className} />;
    case 'pen':
      return <PenSquare className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'groups':
      return <UsersRound className={className} />;
    case 'megaphone':
      return <Globe className={className} />;
    case 'messages':
      return <MessageSquare className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'graduation':
      return <GraduationCap className={className} />;
    case 'heart':
      return <HeartHandshake className={className} />;
    case 'barChart':
      return <BarChart3 className={className} />;
    case 'network':
      return <Network className={className} />;
    case 'shieldAlert':
      return <ShieldAlert className={className} />;
    case 'bot':
      return <Bot className={className} />;
    case 'trending':
      return <TrendingUp className={className} />;
    case 'shieldCheck':
      return <ShieldCheck className={className} />;
    case 'book':
      return <BookOpen className={className} />;
  }
}

export const NavigationShell: React.FC<NavigationShellProps> = ({
  currentScreen,
  onNavigate,
  currentUser,
  notifications,
  unreadMessagesCount,
  pendingConnectionsCount,
  onMarkAllRead,
  onSignOut,
  children,
}) => {
  const { lang, toggleLang, t } = useLanguage();

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const activeParentCategory = getParentCategoryForScreen(currentScreen);
  const [expandedSidebarGroups, setExpandedSidebarGroups] = useState<Record<NavGroupId, boolean>>(() => {
    const initialId = activeParentCategory?.id || 'civic';
    return {
      civic: initialId === 'civic',
      community: initialId === 'community',
      opportunities: initialId === 'opportunities',
      intelligence: initialId === 'intelligence',
      governance: initialId === 'governance',
    };
  });

  const [openDropdown, setOpenDropdown] = useState<NavGroupId | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const headerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const commBadgeCount = unreadMessagesCount + pendingConnectionsCount;
  const canonicalScreen = resolveActiveNavScreen(currentScreen);
  const formatNum = (val: number) => (lang === 'bn' ? toBengaliNumber(val) : String(val));

  // Auto-expand the active sidebar group when navigating between sections
  useEffect(() => {
    const parent = getParentCategoryForScreen(currentScreen);
    if (parent) {
      setExpandedSidebarGroups((prev) => ({
        ...prev,
        [parent.id]: true,
      }));
    }
  }, [currentScreen]);

  // Persist sidebar collapsed state
  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(sidebarCollapsed));
    } catch {
      // Ignore storage errors
    }
  }, [sidebarCollapsed]);

  // Outside click and Escape key handling for popovers/dropdowns
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
        setNotifOpen(false);
        setAccountMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setNotifOpen(false);
        setAccountMenuOpen(false);
        setMobileDrawerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const toggleSidebarGroup = (groupId: NavGroupId) => {
    setExpandedSidebarGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const handleCollapsedCategoryClick = (groupId: NavGroupId) => {
    setSidebarCollapsed(false);
    setExpandedSidebarGroups((prev) => ({
      ...prev,
      [groupId]: true,
    }));
  };

  const navigateAndClose = (targetScreen: AppScreen, targetId?: string) => {
    setOpenDropdown(null);
    setNotifOpen(false);
    setAccountMenuOpen(false);
    setMobileDrawerOpen(false);
    onNavigate(targetScreen, targetId);
  };

  const handleOpenNotif = (notif: NotificationItem) => {
    setNotifOpen(false);
    if (notif.targetScreen) {
      onNavigate(notif.targetScreen, notif.targetId);
    }
  };

  const mobileBottomItems: Array<{ id: AppScreen; label: string; icon: React.ReactNode }> = [
    { id: 'feed', label: t.sections.feed.shortLabel, icon: <Home className="w-5 h-5" /> },
    { id: 'civic_issues', label: t.sections.civic_issues.shortLabel, icon: <AlertTriangle className="w-5 h-5" /> },
    { id: 'directory', label: t.sections.directory.shortLabel, icon: <Users className="w-5 h-5" /> },
    { id: 'ai_assistant', label: t.sections.ai_assistant.shortLabel, icon: <Bot className="w-5 h-5" /> },
    { id: 'admin', label: t.sections.admin.shortLabel, icon: <ShieldCheck className="w-5 h-5" /> },
  ];

  const currentSectionMeta = t.sections[currentScreen];

  return (
    <div className="min-h-screen bg-[#f7f9fb] text-[#0f172a] flex flex-col overflow-x-clip">
      {/* Top Sticky Bar Wrapper */}
      <div ref={headerRef} className="sticky top-0 z-40">
        {/* Desktop & Tablet TopNavBar (Strict 3-Zone Contract, Zero Duplicates, Typographic Active Bars) */}
        <header className="hidden md:block bg-white/95 backdrop-blur-md border-b border-slate-200">
          <div className="max-w-[1600px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-3">
            {/* Zone 1: Sidebar Toggle + Brand */}
            <div className="flex items-center gap-2.5 min-w-0 shrink-0">
              <button
                type="button"
                onClick={() => setSidebarCollapsed((prev) => !prev)}
                aria-label={sidebarCollapsed ? t.common.expandSidebar : t.common.collapseSidebar}
                title={sidebarCollapsed ? t.common.expandSidebar : t.common.collapseSidebar}
                className="hidden lg:inline-flex w-9 h-9 rounded-xl border border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6] items-center justify-center text-slate-700 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d9488]"
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="w-4 h-4" />
                ) : (
                  <PanelLeftClose className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => navigateAndClose('feed')}
                className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d9488] rounded-lg"
              >
                <BrandMark size={28} />
                <span className="text-sm font-bold tracking-tight text-[#0f172a] xl:hidden">
                  {t.shortBrandName}
                </span>
                <span className="hidden xl:inline text-base font-bold tracking-tight text-[#0f172a]">
                  {t.brandName}
                </span>
              </button>
            </div>

            {/* Zone 2: Clean Grouped Dropdown Triggers (Home + 5 Non-Overlapping Categories) */}
            <nav
              aria-label={lang === 'bn' ? 'প্রধান নেভিগেশন' : 'Main Navigation'}
              className="flex items-center gap-0.5 lg:gap-1 xl:gap-2 h-full"
            >
              <button
                type="button"
                onClick={() => navigateAndClose('feed')}
                className={`relative h-full px-2.5 lg:px-3 text-xs xl:text-sm inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0d9488] rounded-md ${
                  canonicalScreen === 'feed'
                    ? 'text-[#0f172a] font-bold'
                    : 'text-slate-600 font-medium hover:text-[#0f172a]'
                }`}
              >
                <Home className={`w-3.5 h-3.5 ${canonicalScreen === 'feed' ? 'text-[#0d9488]' : 'text-slate-400'}`} />
                <span>{t.common.home}</span>
                {canonicalScreen === 'feed' && (
                  <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#0d9488] rounded-t-full" />
                )}
              </button>

              {NAV_CATEGORIES.map((category) => {
                const isGroupActive = activeParentCategory?.id === category.id;
                const isOpen = openDropdown === category.id;
                const groupInfo = t.navGroups[category.id];
                const hasBadge =
                  category.id === 'community' && commBadgeCount > 0;

                return (
                  <div key={category.id} className="relative h-full flex items-center">
                    <button
                      type="button"
                      onClick={() => setOpenDropdown((prev) => (prev === category.id ? null : category.id))}
                      aria-expanded={isOpen}
                      className={`relative h-full px-2 lg:px-2.5 xl:px-3 text-xs xl:text-sm inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0d9488] rounded-md ${
                        isGroupActive || isOpen
                          ? 'text-[#0f172a] font-bold'
                          : 'text-slate-600 font-medium hover:text-[#0f172a]'
                      }`}
                    >
                      <span className="xl:hidden">{groupInfo.shortLabel}</span>
                      <span className="hidden xl:inline">{groupInfo.label}</span>
                      {hasBadge && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0d9488]" aria-hidden="true" />
                      )}
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-150 ${
                          isOpen ? 'rotate-180 text-[#0d9488]' : 'text-slate-400'
                        }`}
                      />
                      {isGroupActive && (
                        <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#0d9488] rounded-t-full" />
                      )}
                    </button>

                    {isOpen && (
                      <DesktopDropdownPanel
                        category={category}
                        groupLabel={groupInfo.label}
                        groupDesc={groupInfo.description}
                        currentScreen={canonicalScreen}
                        commBadgeCount={commBadgeCount}
                        onSelect={navigateAndClose}
                        formatNum={formatNum}
                      />
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Zone 3: Language Toggle + Notifications + Account Menu */}
            <div className="flex items-center gap-1.5 lg:gap-2 shrink-0 relative">
              <button
                type="button"
                onClick={toggleLang}
                aria-label={lang === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'}
                className="h-9 px-2.5 rounded-xl border border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6] text-xs font-bold text-[#0f172a] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Globe className="w-3.5 h-3.5 text-[#0d9488]" />
                <span>{t.common.languageLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setAccountMenuOpen(false);
                  setOpenDropdown(null);
                }}
                aria-label={t.common.notifications}
                className="relative w-9 h-9 rounded-xl border border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6] flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0d9488] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {formatNum(unreadCount)}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAccountMenuOpen((prev) => !prev);
                  setNotifOpen(false);
                  setOpenDropdown(null);
                }}
                aria-label={t.common.account}
                className={`flex items-center gap-2 p-1 pr-2 rounded-xl border transition-colors cursor-pointer ${
                  currentScreen === 'profile'
                    ? 'border-[#0d9488] bg-teal-50/40'
                    : 'border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6]'
                }`}
              >
                <Avatar src={currentUser.avatar} name={currentUser.name} initials={currentUser.initials} size="xs" />
                <span className="text-xs font-semibold text-[#0f172a] max-w-[88px] truncate hidden xl:inline">
                  {currentUser.name}
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400 hidden xl:inline" />
              </button>

              {notifOpen && (
                <NotificationPopover
                  notifications={notifications}
                  title={t.common.notifications}
                  emptyLabel={t.common.noNotifications}
                  markAllLabel={t.common.markAllRead}
                  closeLabel={t.common.close}
                  onClose={() => setNotifOpen(false)}
                  onMarkAllRead={onMarkAllRead}
                  onSelect={handleOpenNotif}
                />
              )}

              {accountMenuOpen && (
                <AccountMenuPopover
                  currentUser={currentUser}
                  commBadgeCount={commBadgeCount}
                  onNavigate={navigateAndClose}
                  onSignOut={() => {
                    setAccountMenuOpen(false);
                    onSignOut();
                  }}
                  formatNum={formatNum}
                />
              )}
            </div>
          </div>
        </header>

        {/* Mobile TopAppBar (52px compact sticky header + >=44px touch targets) */}
        <header className="md:hidden h-[52px] bg-white/95 backdrop-blur-md border-b border-slate-200 px-2 flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label={t.common.menu}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#0f172a] hover:bg-[#f2f4f6] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d9488]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => navigateAndClose('feed')}
              className="flex items-center gap-2 min-w-0 cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d9488]"
            >
              <BrandMark size={24} />
              <div className="min-w-0 text-left">
                <p className="text-xs font-bold text-[#0f172a] truncate leading-tight">
                  {currentScreen === 'feed' ? t.shortBrandName : currentSectionMeta.shortLabel}
                </p>
                {currentScreen !== 'feed' && (
                  <p className="text-[10px] text-slate-500 truncate leading-tight">
                    {activeParentCategory ? t.navGroups[activeParentCategory.id].shortLabel : t.shortBrandName}
                  </p>
                )}
              </div>
            </button>
          </div>

          <div className="flex items-center gap-0.5 shrink-0 relative">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={lang === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'}
              className="min-h-[36px] px-2 rounded-lg border border-slate-200 bg-[#f7f9fb] text-[11px] font-bold text-[#0f172a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d9488]"
            >
              {t.common.languageLabel}
            </button>

            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setAccountMenuOpen(false);
              }}
              aria-label={t.common.notifications}
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-700 rounded-xl"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#0d9488] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {formatNum(unreadCount)}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              aria-label={t.common.account}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center"
            >
              <Avatar src={currentUser.avatar} name={currentUser.name} initials={currentUser.initials} size="sm" />
            </button>

            {notifOpen && (
              <NotificationPopover
                notifications={notifications}
                title={t.common.notifications}
                emptyLabel={t.common.noNotifications}
                markAllLabel={t.common.markAllRead}
                closeLabel={t.common.close}
                onClose={() => setNotifOpen(false)}
                onMarkAllRead={onMarkAllRead}
                onSelect={handleOpenNotif}
              />
            )}

            {accountMenuOpen && (
              <AccountMenuPopover
                currentUser={currentUser}
                commBadgeCount={commBadgeCount}
                onNavigate={navigateAndClose}
                onSignOut={() => {
                  setAccountMenuOpen(false);
                  onSignOut();
                }}
                formatNum={formatNum}
              />
            )}
          </div>
        </header>
      </div>

      {/* Mobile Slide-Over Drawer with Expandable Accordion Submenus */}
      {mobileDrawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#0f172a]/50 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside
            aria-label={t.common.menu}
            className="relative w-80 max-w-[86vw] bg-white h-full overflow-y-auto border-r border-slate-200 flex flex-col"
          >
            {/* Drawer Header */}
            <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between bg-[#f7f9fb]">
              <div className="flex items-center gap-2.5 min-w-0">
                <BrandMark size={26} />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0f172a] truncate">{t.brandName}</p>
                  <p className="text-[11px] text-slate-500 truncate">{t.brandSubtitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label={t.common.close}
                className="w-10 h-10 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-600 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* User Quick Profile */}
            <button
              type="button"
              onClick={() => navigateAndClose('profile', currentUser.id)}
              className="mx-3 mt-3 p-3 rounded-xl border border-slate-200 bg-[#f7f9fb] flex items-center gap-3 text-left"
            >
              <Avatar src={currentUser.avatar} name={currentUser.name} initials={currentUser.initials} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#0f172a] truncate">{currentUser.name}</p>
                <p className="text-[11px] text-slate-500 truncate">{currentUser.profession}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            {/* Primary Home Link + 5 Expandable Category Accordions */}
            <div className="p-3 space-y-2 flex-1">
              <button
                type="button"
                onClick={() => navigateAndClose('feed')}
                className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-xs font-semibold transition-colors ${
                  canonicalScreen === 'feed'
                    ? 'bg-[#0f172a] text-white'
                    : 'text-[#0f172a] hover:bg-[#f2f4f6]'
                }`}
              >
                <Home className={`w-4 h-4 ${canonicalScreen === 'feed' ? 'text-[#5eead4]' : 'text-[#0d9488]'}`} />
                <span>{t.sections.feed.label}</span>
              </button>

              {NAV_CATEGORIES.map((category) => (
                <ExpandableCategoryGroup
                  key={category.id}
                  category={category}
                  groupLabel={t.navGroups[category.id].label}
                  isExpanded={expandedSidebarGroups[category.id]}
                  onToggle={() => toggleSidebarGroup(category.id)}
                  currentScreen={canonicalScreen}
                  commBadgeCount={commBadgeCount}
                  onSelect={navigateAndClose}
                  formatNum={formatNum}
                  sections={t.sections}
                />
              ))}
            </div>

            {/* Drawer Footer */}
            <div className="p-3 border-t border-slate-200 bg-[#f7f9fb]">
              <button
                type="button"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  onSignOut();
                }}
                className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 flex items-center gap-2.5"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.common.signOut}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Workspace Shell: Expandable Left Sidebar + Main Viewport with Breadcrumb Strip */}
      <div className="flex-1 flex max-w-[1600px] w-full mx-auto">
        {/* Expandable Desktop Sidebar (lg+) */}
        <aside
          aria-label={lang === 'bn' ? 'সাইডবার মেনু' : 'Sidebar Navigation'}
          className={`hidden lg:flex flex-col shrink-0 bg-white border-r border-slate-200 sticky top-16 h-[calc(100vh-4rem)] transition-[width] duration-200 ${
            sidebarCollapsed ? 'w-[68px]' : 'w-[256px]'
          }`}
        >
          <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
            {/* Home Link */}
            {sidebarCollapsed ? (
              <button
                type="button"
                onClick={() => navigateAndClose('feed')}
                title={t.sections.feed.label}
                aria-label={t.sections.feed.label}
                className={`w-full h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d9488] ${
                  canonicalScreen === 'feed'
                    ? 'bg-[#0f172a] text-[#5eead4]'
                    : 'text-slate-600 hover:bg-[#f2f4f6] hover:text-[#0f172a]'
                }`}
              >
                <Home className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigateAndClose('feed')}
                className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d9488] ${
                  canonicalScreen === 'feed'
                    ? 'bg-[#0f172a] text-white'
                    : 'text-[#0f172a] hover:bg-[#f2f4f6]'
                }`}
              >
                <Home
                  className={`w-4 h-4 shrink-0 ${
                    canonicalScreen === 'feed' ? 'text-[#5eead4]' : 'text-[#0d9488]'
                  }`}
                />
                <span className="truncate">{t.sections.feed.label}</span>
              </button>
            )}

            <div className="my-1.5 border-t border-slate-100" />

            {/* 5 Expandable Categories */}
            {NAV_CATEGORIES.map((category) => {
              const isGroupActive = activeParentCategory?.id === category.id;
              const groupLabel = t.navGroups[category.id].label;

              if (sidebarCollapsed) {
                const showCollapsedBadge = category.id === 'community' && commBadgeCount > 0;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => handleCollapsedCategoryClick(category.id)}
                    title={groupLabel}
                    aria-label={groupLabel}
                    className={`relative w-full h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d9488] ${
                      isGroupActive
                        ? 'bg-[#f2f4f6] text-[#0d9488]'
                        : 'text-slate-500 hover:bg-[#f7f9fb] hover:text-[#0f172a]'
                    }`}
                  >
                    {isGroupActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-0.5 bg-[#0d9488] rounded-r-full" />
                    )}
                    {renderNavIcon(category.iconName, 'w-4 h-4')}
                    {showCollapsedBadge && (
                      <span
                        className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#0d9488]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              }

              return (
                <ExpandableCategoryGroup
                  key={category.id}
                  category={category}
                  groupLabel={groupLabel}
                  isExpanded={expandedSidebarGroups[category.id]}
                  onToggle={() => toggleSidebarGroup(category.id)}
                  currentScreen={canonicalScreen}
                  commBadgeCount={commBadgeCount}
                  onSelect={navigateAndClose}
                  formatNum={formatNum}
                  sections={t.sections}
                />
              );
            })}
          </div>

          {/* Sidebar Footer: Quick Profile Access */}
          <div className="p-2.5 border-t border-slate-200 bg-[#f7f9fb]">
            {sidebarCollapsed ? (
              <button
                type="button"
                onClick={() => navigateAndClose('profile', currentUser.id)}
                title={t.common.profile}
                aria-label={t.common.profile}
                className={`w-full h-10 rounded-xl flex items-center justify-center cursor-pointer transition-colors ${
                  currentScreen === 'profile' ? 'ring-2 ring-[#0d9488]' : 'hover:bg-[#f2f4f6]'
                }`}
              >
                <Avatar src={currentUser.avatar} name={currentUser.name} initials={currentUser.initials} size="xs" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigateAndClose('profile', currentUser.id)}
                className={`w-full p-2 rounded-xl border text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                  currentScreen === 'profile'
                    ? 'border-[#0d9488] bg-white'
                    : 'border-slate-200 bg-white hover:bg-[#f2f4f6]'
                }`}
              >
                <Avatar src={currentUser.avatar} name={currentUser.name} initials={currentUser.initials} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#0f172a] truncate">{currentUser.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{t.common.profile}</p>
                </div>
              </button>
            )}
          </div>
        </aside>

        {/* Main Content Viewport */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Contextual Breadcrumb & Page Navigation Indicator Strip */}
          <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-2.5">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
              <nav
                aria-label={lang === 'bn' ? 'ব্রেডক্রাম্ব' : 'Breadcrumb'}
                className="flex items-center flex-wrap gap-1.5 text-xs min-w-0"
              >
                <button
                  type="button"
                  onClick={() => navigateAndClose('feed')}
                  className="text-slate-500 hover:text-[#0d9488] font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>{t.common.home}</span>
                </button>

                {currentScreen === 'profile' && (
                  <>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="text-slate-500 font-medium">{t.common.account}</span>
                  </>
                )}

                {activeParentCategory && (
                  <>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {activeParentCategory.items[0].id !== canonicalScreen ? (
                      <button
                        type="button"
                        onClick={() =>
                          navigateAndClose(activeParentCategory.items[0].id)
                        }
                        className="text-slate-500 hover:text-[#0d9488] font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d9488] rounded"
                      >
                        {t.navGroups[activeParentCategory.id].label}
                      </button>
                    ) : (
                      <span className="text-slate-500 font-medium">
                        {t.navGroups[activeParentCategory.id].label}
                      </span>
                    )}
                  </>
                )}

                {currentScreen === 'post_detail' && (
                  <>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <button
                      type="button"
                      onClick={() => navigateAndClose('feed')}
                      className="text-slate-500 hover:text-[#0d9488] font-medium cursor-pointer"
                    >
                      {t.sections.feed.label}
                    </button>
                  </>
                )}

                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="font-bold text-[#0f172a] truncate">
                  {currentSectionMeta.label}
                </span>
              </nav>

              <div className="flex items-center gap-3 shrink-0">
                <span className="hidden xl:inline text-xs text-slate-500 truncate max-w-md">
                  {currentSectionMeta.description}
                </span>

                {(currentScreen === 'post_detail' || currentScreen === 'profile') && (
                  <button
                    type="button"
                    onClick={() =>
                      navigateAndClose(currentScreen === 'profile' ? 'directory' : 'feed')
                    }
                    className="h-7 px-2.5 rounded-lg border border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6] text-[11px] font-semibold text-[#0f172a] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    <span>{t.common.back}</span>
                  </button>
                )}

                {currentScreen !== 'create_post' && (
                  <button
                    type="button"
                    onClick={() => navigateAndClose('create_post')}
                    className="hidden sm:inline-flex h-7 px-2.5 rounded-lg bg-[#0d9488] hover:bg-[#0f766e] text-white text-[11px] font-semibold items-center gap-1 transition-colors cursor-pointer"
                  >
                    <PenSquare className="w-3 h-3" />
                    <span>{t.common.quickWritePost}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <main className="flex-1 pb-[76px] md:pb-12">{children}</main>
        </div>
      </div>

      {/* Mobile Fixed 5-Item BottomNavBar (60px height) */}
      <nav
        aria-label={lang === 'bn' ? 'মোবাইল নেভিগেশন' : 'Mobile Navigation'}
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 items-center"
      >
        {mobileBottomItems.map((item) => {
          const active = canonicalScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateAndClose(item.id)}
              className={`relative h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0d9488] ${
                active ? 'text-[#0d9488]' : 'text-slate-500'
              }`}
            >
              {active && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-1 rounded-b-full bg-[#0d9488]" />
              )}
              <span className={`px-3 py-0.5 rounded-full transition-colors ${active ? 'bg-[#0d9488]/10' : ''}`}>
                {item.icon}
              </span>
              <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

/* --- Expandable Sidebar / Mobile Drawer Accordion Group --- */
interface ExpandableCategoryGroupProps {
  category: NavCategoryConfig;
  groupLabel: string;
  isExpanded: boolean;
  onToggle: () => void;
  currentScreen: AppScreen;
  commBadgeCount: number;
  onSelect: (id: AppScreen) => void;
  formatNum: (v: number) => string;
  sections: Record<AppScreen, { label: string; shortLabel: string; description: string }>;
}

const ExpandableCategoryGroup: React.FC<ExpandableCategoryGroupProps> = ({
  category,
  groupLabel,
  isExpanded,
  onToggle,
  currentScreen,
  commBadgeCount,
  onSelect,
  formatNum,
  sections,
}) => {
  const hasActiveChild = category.items.some((item) => item.id === currentScreen);

  return (
    <div className="space-y-0.5">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        className={`w-full px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-xs font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d9488] ${
          hasActiveChild
            ? 'text-[#0f172a] bg-[#f7f9fb]'
            : 'text-slate-600 hover:bg-[#f7f9fb] hover:text-[#0f172a]'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className={hasActiveChild ? 'text-[#0d9488]' : 'text-slate-400'}>
            {renderNavIcon(category.iconName, 'w-4 h-4')}
          </span>
          <span className="truncate">{groupLabel}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-150 ${
            isExpanded ? 'rotate-180 text-[#0d9488]' : ''
          }`}
        />
      </button>

      {isExpanded && (
        <div className="pl-3 ml-3 border-l border-slate-200 space-y-0.5 py-0.5">
          {category.items.map((item) => {
            const active = currentScreen === item.id;
            const info = sections[item.id];
            const badge = item.showCommBadge && commBadgeCount > 0 ? commBadgeCount : undefined;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d9488] ${
                  active
                    ? 'bg-[#0f172a] text-white font-semibold'
                    : 'text-slate-700 font-medium hover:bg-[#f2f4f6] hover:text-[#0f172a]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className={active ? 'text-[#5eead4]' : 'text-[#0d9488]'}>
                    {renderNavIcon(item.iconName, 'w-3.5 h-3.5')}
                  </span>
                  <span className="truncate">{info.label}</span>
                </span>
                {badge !== undefined && (
                  <span
                    className={`text-[10px] font-bold tabular-nums px-1.5 py-0.5 rounded-full ${
                      active ? 'bg-[#0d9488] text-white' : 'bg-teal-50 text-[#0d9488]'
                    }`}
                  >
                    {formatNum(badge)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* --- Desktop Top Bar Dropdown Panel --- */
const DesktopDropdownPanel: React.FC<{
  category: NavCategoryConfig;
  groupLabel: string;
  groupDesc: string;
  currentScreen: AppScreen;
  commBadgeCount: number;
  onSelect: (id: AppScreen) => void;
  formatNum: (v: number) => string;
}> = ({
  category,
  groupLabel,
  groupDesc,
  currentScreen,
  commBadgeCount,
  onSelect,
  formatNum,
}) => {
  const { t } = useLanguage();
  return (
    <div
      className={`absolute top-[calc(100%+4px)] w-80 max-h-[calc(100vh-5.5rem)] flex flex-col bg-white rounded-2xl border border-slate-200 shadow-xl z-50 overflow-hidden ${
        category.alignDropdownRight ? 'right-0' : 'left-0'
      }`}
    >
      <div className="px-3.5 py-2.5 bg-[#f7f9fb] border-b border-slate-200 shrink-0">
        <p className="text-xs font-bold text-[#0f172a]">{groupLabel}</p>
        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{groupDesc}</p>
      </div>
      <div className="p-1.5 space-y-0.5 overflow-y-auto">
        {category.items.map((item) => {
          const active = currentScreen === item.id;
          const info = t.sections[item.id];
          const badge = item.showCommBadge && commBadgeCount > 0 ? commBadgeCount : undefined;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded-xl flex items-start gap-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d9488] ${
                active ? 'bg-[#0f172a] text-white' : 'hover:bg-[#f7f9fb] text-[#0f172a]'
              }`}
            >
              <span className={`mt-0.5 shrink-0 ${active ? 'text-[#5eead4]' : 'text-[#0d9488]'}`}>
                {renderNavIcon(item.iconName, 'w-4 h-4')}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{info.label}</span>
                  {badge !== undefined && (
                    <span
                      className={`text-[11px] font-bold tabular-nums ${
                        active ? 'text-[#5eead4]' : 'text-[#0d9488]'
                      }`}
                    >
                      {formatNum(badge)}
                    </span>
                  )}
                </div>
                <p
                  className={`text-[11px] mt-0.5 leading-snug line-clamp-1 ${
                    active ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {info.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* --- Notification Popover --- */
interface NotificationPopoverProps {
  notifications: NotificationItem[];
  title: string;
  emptyLabel: string;
  markAllLabel: string;
  closeLabel: string;
  onClose: () => void;
  onMarkAllRead: () => void;
  onSelect: (notif: NotificationItem) => void;
}

const NotificationPopover: React.FC<NotificationPopoverProps> = ({
  notifications,
  title,
  emptyLabel,
  markAllLabel,
  closeLabel,
  onClose,
  onMarkAllRead,
  onSelect,
}) => (
  <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-lg z-50 overflow-hidden">
    <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-[#f7f9fb]">
      <h3 className="text-sm font-bold text-[#0f172a]">{title}</h3>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onMarkAllRead}
          className="text-xs font-medium text-[#0d9488] hover:underline cursor-pointer"
        >
          {markAllLabel}
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="w-7 h-7 rounded-lg hover:bg-slate-200/70 flex items-center justify-center text-slate-500 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
      {notifications.length === 0 ? (
        <p className="p-6 text-center text-xs text-slate-500">{emptyLabel}</p>
      ) : (
        notifications.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => onSelect(n)}
            className={`w-full text-left p-3.5 hover:bg-[#f7f9fb] transition-colors cursor-pointer ${
              !n.read ? 'bg-teal-50/40' : 'bg-white'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#0f172a]">{n.title}</p>
              <span className="text-[11px] text-slate-400 whitespace-nowrap">{n.time}</span>
            </div>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.description}</p>
          </button>
        ))
      )}
    </div>
  </div>
);

/* --- User Account Popover (Focused strictly on Personal Account Actions) --- */
interface AccountMenuPopoverProps {
  currentUser: Member;
  commBadgeCount: number;
  onNavigate: (screen: AppScreen, targetId?: string) => void;
  onSignOut: () => void;
  formatNum: (v: number) => string;
}

const AccountMenuPopover: React.FC<AccountMenuPopoverProps> = ({
  currentUser,
  commBadgeCount,
  onNavigate,
  onSignOut,
  formatNum,
}) => {
  const { t } = useLanguage();
  return (
    <div className="absolute right-0 top-12 w-64 bg-white rounded-2xl border border-slate-200 shadow-lg z-50 overflow-hidden">
      <div className="p-4 border-b border-slate-200 bg-[#f7f9fb]">
        <p className="text-sm font-bold text-[#0f172a] truncate">{currentUser.name}</p>
        <p className="text-xs text-slate-600 truncate mt-0.5">{currentUser.profession}</p>
        <p className="text-[11px] text-slate-500 mt-0.5">{currentUser.region}</p>
      </div>
      <div className="p-1.5 space-y-0.5">
        <button
          type="button"
          onClick={() => onNavigate('profile', currentUser.id)}
          className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-[#0f172a] hover:bg-[#f2f4f6] flex items-center gap-2.5 cursor-pointer"
        >
          <UserCheck className="w-4 h-4 text-[#0d9488]" />
          <span>{t.common.profile}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('messages')}
          className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-[#0f172a] hover:bg-[#f2f4f6] flex items-center justify-between gap-2.5 cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <MessageSquare className="w-4 h-4 text-[#0d9488]" />
            <span>{t.common.messagesAndRequests}</span>
          </span>
          {commBadgeCount > 0 && (
            <span className="text-xs font-bold text-[#0d9488] tabular-nums">
              {formatNum(commBadgeCount)}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('trust_identity')}
          className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-[#0f172a] hover:bg-[#f2f4f6] flex items-center gap-2.5 cursor-pointer"
        >
          <ShieldAlert className="w-4 h-4 text-[#0d9488]" />
          <span>{t.sections.trust_identity.label}</span>
        </button>
        <div className="my-1 border-t border-slate-100" />
        <button
          type="button"
          onClick={onSignOut}
          className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.common.signOut}</span>
        </button>
      </div>
    </div>
  );
};
