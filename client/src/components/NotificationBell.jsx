import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import api from '../lib/api';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);

  const loadNotifications = async () => {
    const { data } = await api.get('/notifications');
    setNotifications(data);
  };

  useEffect(() => {
    if (open) {
      loadNotifications();
    }
  }, [open]);

  const unreadCount = notifications.filter((n) => !n.read_at).length;

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    await loadNotifications();
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 rounded-full bg-clay-600 px-1.5 py-0.5 text-[10px] font-semibold text-paper-50">
              {unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80">
        <div className="flex items-center justify-between px-3 py-2">
          <div>
            <p className="text-sm font-semibold text-ink-900">Notifications</p>
            <p className="text-xs text-ink-700">Latest updates on your requests</p>
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllRead}>
              Mark all read
            </Button>
          )}
        </div>
        <DropdownMenuSeparator />
        {notifications.length === 0 && (
          <div className="px-4 py-6 text-sm text-ink-700">No notifications yet.</div>
        )}
        {notifications.slice(0, 6).map((notification) => (
          <DropdownMenuItem key={notification.id} className="flex flex-col items-start gap-1">
            <div className="flex w-full items-center justify-between">
              <span className="text-xs font-semibold text-ink-700">{notification.type}</span>
              {!notification.read_at && <Badge variant="accent">New</Badge>}
            </div>
            <p className="text-sm text-ink-900">{notification.message}</p>
            <span className="text-[11px] text-ink-700">
              {new Date(notification.created_at).toLocaleString()}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
