import React, { useState } from 'react';
import {
  Bell,
  Home,
  LogOut,
  PenSquare,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { AppScreen, Member, NotificationItem } from '../../types';
import { toBengaliNumber } from '../../utils/formatters';
import { Avatar, BrandMark } from '../ui/MediaElements';

interface NavigationShellProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen, targetId?: string) => void;
  currentUser: Member;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

export const NavigationShell: React.FC<NavigationShellProps> = ({
  currentScreen,
  onNavigate,
  currentUser,
  notifications,
  onMarkAllRead,
  onSignOut,
  children,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems: Array<{ id: AppScreen; label: string; mobileLabel: string; icon: React.ReactNode }> = [
    { id: 'feed', label: 'হোম', mobileLabel: 'হোম', icon: <Home className="w-5 h-5" /> },
    { id: 'directory', label: 'সদস্য ডিরেক্টরি', mobileLabel: 'ডিরেক্টরি', icon: <Users className="w-5 h-5" /> },
    { id: 'create_post', label: 'পোস্ট লিখুন', mobileLabel: 'লিখুন', icon: <PenSquare className="w-5 h-5" /> },
    { id: 'profile', label: 'আমার প্রোফাইল', mobileLabel: 'প্রোফাইল', icon: <UserCheck className="w-5 h-5" /> },
    {
      id: 'admin',
      label: 'প্রশাসনিক ড্যাশবোর্ড',
      mobileLabel: 'প্রশাসন',
      icon: <ShieldCheck className="w-5 h-5" />,
    },
  ];

  const handleOpenNotif = (notif: NotificationItem) => {
    setNotifOpen(false);
    if (notif.targetScreen) {
      onNavigate(notif.targetScreen, notif.targetId);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f9fb] text-[#0f172a] flex flex-col">
      {/* Desktop TopNavBar (3-zone Top Bar Contract) */}
      <header className="hidden md:block sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('feed')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d9488] rounded-lg"
          >
            <BrandMark size={28} />
            <span className="text-base font-bold tracking-tight text-[#0f172a]">
              হ্যালো! সবার আগে বাংলাদেশ
            </span>
          </button>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav aria-label="প্রধান নেভিগেশন" className="flex items-center gap-6 overflow-x-auto no-scrollbar">
            {navItems.map((item) => {
              const active =
                currentScreen === item.id ||
                (item.id === 'feed' && currentScreen === 'post_detail');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id, item.id === 'profile' ? currentUser.id : undefined)}
                  className={`relative py-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#0f172a] font-semibold' : 'text-slate-600 hover:text-[#0f172a]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0d9488] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Notification Bell & User Avatar */}
          <div className="flex items-center gap-3 shrink-0 relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setAccountMenuOpen(false);
              }}
              aria-label="নোটিফিকেশন দেখুন"
              className="relative w-10 h-10 rounded-xl border border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6] flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0d9488] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {toBengaliNumber(unreadCount)}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              aria-label="অ্যাকাউন্ট মেনু"
              className="flex items-center gap-2 p-1 pr-2.5 rounded-xl border border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6] transition-colors cursor-pointer"
            >
              <Avatar src={currentUser.avatar} name={currentUser.name} initials={currentUser.initials} size="xs" />
              <span className="text-xs font-semibold text-[#0f172a] max-w-[110px] truncate hidden lg:inline">
                {currentUser.name}
              </span>
            </button>

            {notifOpen && (
              <NotificationPopover
                notifications={notifications}
                onClose={() => setNotifOpen(false)}
                onMarkAllRead={onMarkAllRead}
                onSelect={handleOpenNotif}
              />
            )}

            {accountMenuOpen && (
              <AccountMenuPopover
                currentUser={currentUser}
                onClose={() => setAccountMenuOpen(false)}
                onOpenProfile={() => {
                  setAccountMenuOpen(false);
                  onNavigate('profile', currentUser.id);
                }}
                onOpenAdmin={() => {
                  setAccountMenuOpen(false);
                  onNavigate('admin');
                }}
                onSignOut={() => {
                  setAccountMenuOpen(false);
                  onSignOut();
                }}
              />
            )}
          </div>
        </div>
      </header>

      {/* Mobile TopAppBar (52px compact sticky header) */}
      <header className="md:hidden sticky top-0 z-30 h-[52px] bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onNavigate('feed')}
          className="flex items-center gap-2 min-w-0 cursor-pointer"
        >
          <BrandMark size={26} />
          <span className="text-sm font-bold text-[#0f172a] truncate">
            হ্যালো! সবার আগে বাংলাদেশ
          </span>
        </button>

        <div className="flex items-center gap-1 shrink-0 relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setAccountMenuOpen(false);
            }}
            aria-label="নোটিফিকেশন"
            className="relative min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-700 rounded-xl"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#0d9488] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {toBengaliNumber(unreadCount)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setAccountMenuOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-label="অ্যাকাউন্ট"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <Avatar src={currentUser.avatar} name={currentUser.name} initials={currentUser.initials} size="sm" />
          </button>

          {notifOpen && (
            <NotificationPopover
              notifications={notifications}
              onClose={() => setNotifOpen(false)}
              onMarkAllRead={onMarkAllRead}
              onSelect={handleOpenNotif}
            />
          )}

          {accountMenuOpen && (
            <AccountMenuPopover
              currentUser={currentUser}
              onClose={() => setAccountMenuOpen(false)}
              onOpenProfile={() => {
                setAccountMenuOpen(false);
                onNavigate('profile', currentUser.id);
              }}
              onOpenAdmin={() => {
                setAccountMenuOpen(false);
                onNavigate('admin');
              }}
              onSignOut={() => {
                setAccountMenuOpen(false);
                onSignOut();
              }}
            />
          )}
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 pb-[76px] md:pb-12">{children}</main>

      {/* Mobile Fixed 5-item BottomNavBar (60px height) */}
      <nav
        aria-label="মোবাইল নেভিগেশন"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 items-center"
      >
        {navItems.map((item) => {
          const active =
            currentScreen === item.id ||
            (item.id === 'feed' && currentScreen === 'post_detail');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id, item.id === 'profile' ? currentUser.id : undefined)}
              className={`relative h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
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
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

interface NotificationPopoverProps {
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onSelect: (notif: NotificationItem) => void;
}

const NotificationPopover: React.FC<NotificationPopoverProps> = ({
  notifications,
  onClose,
  onMarkAllRead,
  onSelect,
}) => (
  <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-lg z-50 overflow-hidden">
    <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-[#f7f9fb]">
      <h3 className="text-sm font-bold text-[#0f172a]">নোটিফিকেশন</h3>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onMarkAllRead}
          className="text-xs font-medium text-[#0d9488] hover:underline cursor-pointer"
        >
          সব পঠিত
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="বন্ধ করুন"
          className="w-7 h-7 rounded-lg hover:bg-slate-200/70 flex items-center justify-center text-slate-500 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
      {notifications.map((n) => (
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
      ))}
    </div>
  </div>
);

interface AccountMenuPopoverProps {
  currentUser: Member;
  onClose: () => void;
  onOpenProfile: () => void;
  onOpenAdmin: () => void;
  onSignOut: () => void;
}

const AccountMenuPopover: React.FC<AccountMenuPopoverProps> = ({
  currentUser,
  onOpenProfile,
  onOpenAdmin,
  onSignOut,
}) => (
  <div className="absolute right-0 top-12 w-64 bg-white rounded-2xl border border-slate-200 shadow-lg z-50 overflow-hidden">
    <div className="p-4 border-b border-slate-200 bg-[#f7f9fb]">
      <p className="text-sm font-bold text-[#0f172a] truncate">{currentUser.name}</p>
      <p className="text-xs text-slate-600 truncate mt-0.5">{currentUser.profession}</p>
      <p className="text-[11px] text-slate-500 mt-0.5">{currentUser.region}</p>
    </div>
    <div className="p-1.5">
      <button
        type="button"
        onClick={onOpenProfile}
        className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-[#0f172a] hover:bg-[#f2f4f6] flex items-center gap-2.5 cursor-pointer"
      >
        <UserCheck className="w-4 h-4 text-[#0d9488]" />
        আমার প্রোফাইল
      </button>
      <button
        type="button"
        onClick={onOpenAdmin}
        className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-[#0f172a] hover:bg-[#f2f4f6] flex items-center gap-2.5 cursor-pointer"
      >
        <ShieldCheck className="w-4 h-4 text-[#0d9488]" />
        প্রশাসনিক ড্যাশবোর্ড
      </button>
      <button
        type="button"
        onClick={onSignOut}
        className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-rose-700 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        লগআউট ও প্রবেশ পাতা
      </button>
    </div>
  </div>
);
