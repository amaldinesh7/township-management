import { Link, Outlet, useLocation } from 'react-router-dom';
import { Building2, LayoutDashboard, ClipboardList, PlusCircle, Users, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Button } from './ui/button';

function NavItem({ to, label, icon: Icon }) {
  const location = useLocation();
  const isActive = location.pathname === to || location.pathname.startsWith(`${to}/`);

  return (
    <Link
      to={to}
      className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
        isActive
          ? 'bg-ink-900 text-paper-50'
          : 'text-ink-700 hover:bg-ink-900/10 hover:text-ink-900'
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </Link>
  );
}

export default function AppShell() {
  const { user, logout } = useAuth();

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['user', 'staff', 'admin'] },
    { to: '/requests', label: user?.role === 'admin' ? 'All Requests' : 'My Requests', icon: ClipboardList, roles: ['user', 'staff', 'admin'] },
    { to: '/requests/new', label: 'New Request', icon: PlusCircle, roles: ['user'] },
    { to: '/admin/staff-approvals', label: 'Staff Approvals', icon: Users, roles: ['admin'] },
    { to: '/profile', label: 'Profile', icon: User, roles: ['user', 'staff', 'admin'] },
  ].filter((item) => item.roles.includes(user?.role));

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-ink-900/10 bg-paper-50/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-ink-900 text-paper-50">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-semibold text-ink-900">Township Desk</p>
              <p className="text-xs uppercase tracking-[0.2em] text-ink-700">Civic service hub</p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-2">
            {navItems.map((item) => (
              <NavItem key={item.to} {...item} />
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="flex items-center gap-2 rounded-full border border-ink-900/10 bg-paper-100 px-3 py-1.5">
              <Avatar>
                <AvatarFallback>
                  {(user?.name ? user.name.slice(0, 2) : 'TS').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-ink-900">{user?.name}</p>
                <p className="text-xs text-ink-700">{user?.role}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={logout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <Outlet />
      </main>
    </div>
  );
}
