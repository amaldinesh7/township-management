import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

const STATUS_OPTIONS = ['All', 'Submitted', 'Assigned', 'In Progress', 'Resolved', 'Closed'];

export default function RequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    api.get('/requests')
      .then((res) => setRequests(res.data))
      .catch(() => setRequests([]));
  }, []);

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return requests;
    return requests.filter((req) => req.status === statusFilter);
  }, [requests, statusFilter]);

  const title = user?.role === 'admin' ? 'All Requests' : user?.role === 'staff' ? 'Assigned Requests' : 'My Requests';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-ink-900">{title}</h1>
          <p className="text-sm text-ink-700">View the status of ongoing township tasks.</p>
        </div>
        <div className="w-56">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4">
        {filtered.map((req) => (
          <Card key={req.id} className="transition hover:shadow-soft">
            <CardHeader className="flex-row items-start justify-between gap-4">
              <div>
                <CardTitle className="text-lg">{req.title}</CardTitle>
                <p className="text-sm text-ink-700">{req.category_name} · {req.type}</p>
              </div>
              <Badge variant="outline">{req.status}</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-ink-700">{req.description}</p>
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-ink-700">
                <span>Priority: {req.priority}</span>
                {req.staff_name && <span>Assigned: {req.staff_name}</span>}
                <Link className="font-semibold text-ink-900" to={`/requests/${req.id}`}>
                  View details →
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <Card>
            <CardContent className="py-10 text-center text-sm text-ink-700">
              No requests found for this status.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
