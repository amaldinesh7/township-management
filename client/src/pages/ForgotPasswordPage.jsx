import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [token, setToken] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setToken('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setMessage(data.message);
      if (data.token) {
        setToken(data.token);
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to generate token');
    }
  };

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="mx-auto max-w-xl">
        <Card>
          <CardHeader>
            <CardTitle>Reset your password</CardTitle>
            <CardDescription>We will generate a dev-only reset token for you.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              {error && <p className="text-sm text-clay-600">{error}</p>}
              {message && <p className="text-sm text-civic-600">{message}</p>}
              {token && (
                <div className="rounded-2xl border border-ink-900/10 bg-paper-100 px-4 py-3 text-xs text-ink-900">
                  Token: <span className="font-semibold">{token}</span>
                </div>
              )}
              <Button type="submit" className="w-full">Generate token</Button>
              <p className="text-sm text-ink-700">
                Remembered your password?{' '}
                <Link to="/login" className="font-semibold text-ink-900">Sign in</Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
