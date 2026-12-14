import type { FormEvent, ReactNode } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, LogIn, UserPlus, ArrowLeft } from 'lucide-react';
import { Card, Button, Input, Badge, Alert } from '../components/ui';
import { registerCentre, loginCentre } from '../api/centres';

interface CentreAuthPageProps {
  initialMode?: 'register' | 'login';
}

function extractAuthError(err: unknown, fallback: string): string {
  if (err && typeof err === 'object') {
    const anyErr = err as Record<string, unknown>;
    if (Array.isArray(anyErr.non_field_errors) && typeof anyErr.non_field_errors[0] === 'string') {
      return anyErr.non_field_errors[0];
    }
    for (const value of Object.values(anyErr)) {
      if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
      if (typeof value === 'string') return value;
    }
  }
  return fallback;
}

export default function CentreAuthPage({ initialMode = 'login' }: CentreAuthPageProps): ReactNode {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'register' | 'login'>(initialMode);

  // Register fields
  const [centreName, setCentreName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [location, setLocation] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'register') {
      if (!centreName.trim() || !email.trim() || !phoneNumber.trim() || !location.trim() || !password) {
        setError('Please complete all required centre registration fields.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }

      setSubmitting(true);
      try {
        const res = await registerCentre({
          centre_name: centreName.trim(),
          contact_person: contactPerson.trim(),
          email: email.trim().toLowerCase(),
          phone_number: phoneNumber.trim(),
          location: location.trim(),
          password,
          confirm_password: confirmPassword,
        });
        localStorage.setItem('theralink_centre_token', res.token);
        localStorage.setItem('theralink_centre_email', res.centre.email);
        navigate('/centre/dashboard');
      } catch (err) {
        setError(extractAuthError(err, 'Unable to register your centre account.'));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await loginCentre({
        email: email.trim().toLowerCase(),
        password,
      });
      localStorage.setItem('theralink_centre_token', res.token);
      localStorage.setItem('theralink_centre_email', res.centre.email);
      navigate('/centre/dashboard');
    } catch (err) {
      setError(extractAuthError(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-12 flex flex-col gap-6">
      <button
        type="button"
        onClick={() => navigate('/for-organizations')}
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 self-start cursor-pointer"
      >
        <ArrowLeft size={15} />
        <span>Back to For Organizations</span>
      </button>

      <Card className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Badge variant="teal" icon={<Building2 size={13} />}>
            Child Development Centre Portal
          </Badge>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {mode === 'register' ? 'Register Your Centre' : 'Centre Sign In'}
          </h1>
          <p className="text-sm text-slate-600">
            {mode === 'register'
              ? 'Create your Child Development Centre account to set up your profile, get verified, and manage hiring.'
              : 'Sign in to manage your centre profile, verification status, and hiring workflows.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
          <Button
            type="button"
            variant={mode === 'login' ? 'teal' : 'outline'}
            size="sm"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            icon={<LogIn size={15} />}
          >
            Sign In
          </Button>
          <Button
            type="button"
            variant={mode === 'register' ? 'teal' : 'outline'}
            size="sm"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            icon={<UserPlus size={15} />}
          >
            Register Centre
          </Button>
        </div>

        {error && <Alert variant="error" title="Authentication Error" description={error} />}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode === 'register' && (
            <>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="centre-name" className="text-sm font-semibold text-slate-800">
                  Centre / Organisation Name
                </label>
                <Input
                  id="centre-name"
                  placeholder="e.g. BrightSteps Child Development Centre"
                  value={centreName}
                  onChange={(e) => setCentreName(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="centre-contact-person" className="text-sm font-semibold text-slate-800">
                    Contact Person
                  </label>
                  <Input
                    id="centre-contact-person"
                    placeholder="e.g. Dr. Kavya Menon"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="centre-phone" className="text-sm font-semibold text-slate-800">
                    Phone Number
                  </label>
                  <Input
                    id="centre-phone"
                    placeholder="+91 9845011223"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="centre-location" className="text-sm font-semibold text-slate-800">
                  City / Location
                </label>
                <Input
                  id="centre-location"
                  placeholder="e.g. Bengaluru"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="centre-email" className="text-sm font-semibold text-slate-800">
              Work Email
            </label>
            <Input
              id="centre-email"
              type="email"
              placeholder="admin@yourcentre.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="centre-password" className="text-sm font-semibold text-slate-800">
              Password
            </label>
            <Input
              id="centre-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {mode === 'register' && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="centre-confirm-password" className="text-sm font-semibold text-slate-800">
                Confirm Password
              </label>
              <Input
                id="centre-confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          )}

          <Button type="submit" variant="teal" disabled={submitting} className="mt-2">
            {submitting
              ? mode === 'register'
                ? 'Creating Centre Account...'
                : 'Signing In...'
              : mode === 'register'
                ? 'Create Centre Account'
                : 'Sign In to Centre Portal'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
