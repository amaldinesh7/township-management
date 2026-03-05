import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { useAuth } from '../context/AuthContext';

export default function StaffApprovalsPage() {
  const { user } = useAuth();
  const [pending, setPending] = useState([]);

  const loadPending = async () => {
    const { data } = await api.get('/admin/staff-pending');
    setPending(data);
  };

  useEffect(() => {
    loadPending();
  }, []);

  const approve = async (id) => {
    await api.put(`/admin/staff/${id}/approve`);
    loadPending();
  };

  if (user?.role !== 'admin') {
    return (
      <div className="rounded-3xl border border-ink-900/10 bg-paper-50 p-6 text-sm text-ink-700">
        Only admins can approve staff accounts.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-ink-900">Staff approvals</h1>
        <p className="text-sm text-ink-700">Approve service staff before they can access assignments.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pending approvals</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {pending.length === 0 && <p className="text-sm text-ink-700">No pending staff requests.</p>}
          {pending.map((staff) => (
            <div key={staff.id} className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-ink-900/10 bg-paper-50 p-4">
              <div>
                <p className="text-sm font-semibold text-ink-900">{staff.name}</p>
                <p className="text-sm text-ink-700">{staff.email}</p>
              </div>
              <Button onClick={() => approve(staff.id)}>Approve</Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
