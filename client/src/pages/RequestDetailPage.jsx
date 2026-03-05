
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { serverBaseUrl } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';

const STATUS_OPTIONS = ['Submitted', 'Assigned', 'In Progress', 'Resolved', 'Closed'];

export default function RequestDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [request, setRequest] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [status, setStatus] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [assignStaffId, setAssignStaffId] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadRequest = async () => {
    const { data } = await api.get(`/requests/${id}`);
    setRequest(data);
    setStatus(data.status);
    setResolutionNotes(data.resolution_notes || '');
    setAssignStaffId(data.assigned_to ? String(data.assigned_to) : '');
  };

  useEffect(() => {
    loadRequest();
  }, [id]);

  useEffect(() => {
    if (user?.role === 'admin') {
      api.get('/admin/staff')
        .then((res) => setStaffList(res.data))
        .catch(() => setStaffList([]));
    }
  }, [user]);

  const handleStatusUpdate = async () => {
    setError('');
    try {
      await api.put(`/requests/${id}/status`, { status, resolution_notes: resolutionNotes });
      setMessage('Status updated.');
      loadRequest();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleAssign = async () => {
    setError('');
    try {
      await api.put(`/requests/${id}/assign`, { staffId: assignStaffId });
      setMessage('Staff assigned.');
      loadRequest();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to assign staff.');
    }
  };

  if (!request) {
    return <div className="text-ink-700">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-ink-900">{request.title}</h1>
          <p className="text-sm text-ink-700">{request.category_name} · {request.type}</p>
        </div>
        <Badge variant="outline">{request.status}</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Request summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-ink-700">{request.description}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-ink-900/10 bg-paper-50 p-3 text-sm text-ink-700">
              Priority: <span className="font-semibold text-ink-900">{request.priority}</span>
            </div>
            <div className="rounded-2xl border border-ink-900/10 bg-paper-50 p-3 text-sm text-ink-700">
              Location: <span className="font-semibold text-ink-900">{request.location || 'Not provided'}</span>
            </div>
            <div className="rounded-2xl border border-ink-900/10 bg-paper-50 p-3 text-sm text-ink-700">
              Requester: <span className="font-semibold text-ink-900">{request.requester_name || 'Resident'}</span>
            </div>
            <div className="rounded-2xl border border-ink-900/10 bg-paper-50 p-3 text-sm text-ink-700">
              Assigned staff: <span className="font-semibold text-ink-900">{request.staff_name || 'Unassigned'}</span>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-ink-900">Attachments</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {(request.attachments || []).length === 0 && (
                <p className="text-sm text-ink-700">No photos uploaded.</p>
              )}
              {request.attachments?.map((file) => (
                <img
                  key={file.id}
                  className="h-32 w-full rounded-2xl object-cover"
                  src={`${serverBaseUrl}/uploads/${file.file_path}`}
                  alt={file.original_name}
                />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {(user?.role === 'admin' || user?.role === 'staff') && (
        <Card>
          <CardHeader>
            <CardTitle>Update workflow</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {user?.role === 'admin' && (
              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <div className="space-y-2">
                  <Label>Assign to staff</Label>
                  <Select value={assignStaffId} onValueChange={setAssignStaffId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose staff" />
                    </SelectTrigger>
                    <SelectContent>
                      {staffList.map((staff) => (
                        <SelectItem key={staff.id} value={String(staff.id)}>
                          {staff.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button variant="outline" onClick={handleAssign} disabled={!assignStaffId}>
                  Assign
                </Button>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((value) => (
                      <SelectItem key={value} value={value}>
                        {value}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Resolution notes</Label>
                <Textarea value={resolutionNotes} onChange={(e) => setResolutionNotes(e.target.value)} />
              </div>
            </div>
            <Button onClick={handleStatusUpdate}>Update status</Button>
            {message && <p className="text-sm text-civic-600">{message}</p>}
            {error && <p className="text-sm text-clay-600">{error}</p>}
          </CardContent>
        </Card>
      )}

      {user?.role === 'user' && request.resolution_notes && (
        <Card>
          <CardHeader>
            <CardTitle>Resolution notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-ink-700">{request.resolution_notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
