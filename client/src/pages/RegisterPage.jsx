import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    unit: '',
    requestedRole: 'user',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await register(form);
      setSuccess(
        form.requestedRole === 'staff'
          ? 'Staff request submitted. Wait for admin approval.'
          : 'Account created. You can log in now.'
      );
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setError(err?.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Create your township account</CardTitle>
            <CardDescription>Register as a resident or request staff access.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input value={form.name} onChange={(e) => updateField('name', e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} required />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Password</Label>
                  <Input type="password" value={form.password} onChange={(e) => updateField('password', e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input value={form.phone} onChange={(e) => updateField('phone', e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Input value={form.address} onChange={(e) => updateField('address', e.target.value)} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Apartment/Unit</Label>
                  <Input value={form.unit} onChange={(e) => updateField('unit', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select value={form.requestedRole} onValueChange={(value) => updateField('requestedRole', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">General User</SelectItem>
                      <SelectItem value="staff">Service Staff (approval required)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {error && <p className="text-sm text-clay-600">{error}</p>}
              {success && <p className="text-sm text-civic-600">{success}</p>}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Creating account...' : 'Create account'}
              </Button>
              <p className="text-sm text-ink-700">
                Already registered?{' '}
                <Link to="/login" className="font-semibold text-ink-900">
                  Sign in
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
        <div className="space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ink-700">Community first</p>
          <h2 className="text-3xl font-semibold text-ink-900">A transparent pipeline for civic requests.</h2>
          <p className="text-lg text-ink-700">
            Residents can file complaints and service requests, while staff teams coordinate assignments and resolutions.
          </p>
          <div className="space-y-3">
            <div className="rounded-3xl border border-ink-900/10 bg-paper-50 p-4">
              <p className="text-sm font-semibold text-ink-900">Instant acknowledgment</p>
              <p className="text-sm text-ink-700">Every request generates a notification and tracking timeline.</p>
            </div>
            <div className="rounded-3xl border border-ink-900/10 bg-paper-50 p-4">
              <p className="text-sm font-semibold text-ink-900">Staff coordination</p>
              <p className="text-sm text-ink-700">Admins can assign the right worker and monitor progress.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
