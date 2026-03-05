import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err?.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-2">
        <div className="space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ink-700">Township Service Desk</p>
          <h1 className="text-4xl font-semibold text-ink-900 lg:text-5xl">A civic command center for residents and staff.</h1>
          <p className="text-lg text-ink-700">
            Report issues, track progress, and keep the township running smoothly with real-time updates.
          </p>
          <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl border border-ink-900/10 bg-paper-50 px-4 py-2 text-sm text-ink-700">
              Complaints + Service Requests
            </div>
            <div className="rounded-2xl border border-ink-900/10 bg-paper-50 px-4 py-2 text-sm text-ink-700">
              Staff assignment workflow
            </div>
            <div className="rounded-2xl border border-ink-900/10 bg-paper-50 px-4 py-2 text-sm text-ink-700">
              Live status notifications
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Welcome back</CardTitle>
            <CardDescription>Sign in to continue managing township requests.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Password</Label>
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              {error && <p className="text-sm text-clay-600">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign in'}
              </Button>
              <div className="flex items-center justify-between text-sm text-ink-700">
                <Link to="/forgot-password" className="hover:text-ink-900">Forgot password?</Link>
                <Link to="/register" className="font-semibold text-ink-900">Create account</Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
