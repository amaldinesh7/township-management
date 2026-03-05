import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, PlusCircle, ShieldCheck } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

const STATUS_ORDER = ['Submitted', 'Assigned', 'In Progress', 'Resolved', 'Closed'];

export default function DashboardPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    api.get('/requests')
      .then((res) => setRequests(res.data))
      .catch(() => setRequests([]));
  }, []);

  const statusCounts = useMemo(() => {
    return STATUS_ORDER.reduce((acc, status) => {
      acc[status] = requests.filter((req) => req.status === status).length;
      return acc;
    }, {});
  }, [requests]);

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card className="relative overflow-hidden">
          <CardHeader>
            <CardTitle>Welcome, {user?.name}</CardTitle>
            <CardDescription>
              Track every complaint and service request with clarity and accountability.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <Badge variant="accent">Role: {user?.role}</Badge>
              <Badge variant="outline">Requests tracked: {requests.length}</Badge>
            </div>
            <div className="flex flex-wrap gap-3">
              {user?.role === 'user' && (
                <Button asChild variant="accent">
                  <Link to="/requests/new">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Submit new request
                  </Link>
                </Button>
              )}
              <Button asChild variant="outline">
                <Link to="/requests">
                  <ClipboardList className="mr-2 h-4 w-4" />
                  View requests
                </Link>
              </Button>
              {user?.role === 'admin' && (
                <Button asChild variant="ghost">
                  <Link to="/admin/staff-approvals">
                    <ShieldCheck className="mr-2 h-4 w-4" />
                    Review staff approvals
                  </Link>
                </Button>
              )}
            </div>
          </CardContent>
          <div className="absolute right-0 top-0 h-full w-32 bg-gradient-to-b from-civic-600/20 to-transparent" />
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Service pulse</CardTitle>
            <CardDescription>Current distribution of ticket status.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {STATUS_ORDER.map((status) => (
              <div key={status} className="flex items-center justify-between text-sm">
                <span className="text-ink-700">{status}</span>
                <span className="text-ink-900 font-semibold">{statusCounts[status]}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Latest requests</CardTitle>
          <CardDescription>Most recent requests in your queue.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {requests.slice(0, 5).map((req) => (
            <Link
              key={req.id}
              to={`/requests/${req.id}`}
              className="flex flex-col gap-2 rounded-3xl border border-ink-900/10 bg-paper-50 p-4 transition hover:bg-paper-100"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-ink-900">{req.title}</p>
                <Badge variant="outline">{req.status}</Badge>
              </div>
              <p className="text-sm text-ink-700">{req.description?.slice(0, 120)}...</p>
            </Link>
          ))}
          {requests.length === 0 && (
            <p className="text-sm text-ink-700">No requests yet. Create your first ticket.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
