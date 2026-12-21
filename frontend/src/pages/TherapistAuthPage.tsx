import type { ReactNode, FormEvent } from 'react';
import { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { UserCheck, Mail, Phone, Lock, KeyRound, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Card, Button, Input, Select, Alert, Badge } from '../components/ui';
import {
  registerTherapist,
  verifyTherapistOtp,
  resendTherapistOtp,
  loginTherapist,
} from '../api/therapists';

interface TherapistAuthPageProps {
  initialMode?: 'login' | 'register';
}

export default function TherapistAuthPage({ initialMode = 'register' }: TherapistAuthPageProps): ReactNode {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const refParam = searchParams.get('ref')?.trim() || '';
  const [referralCode, setReferralCode] = useState<string>(
    () => refParam || localStorage.getItem('theralink_referral_code') || ''
  );
  const [mode, setMode] = useState<'login' | 'register' | 'verify'>(initialMode);

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpChannel, setOtpChannel] = useState<'email' | 'phone'>('email');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);

  // UI status
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (refParam) {
      localStorage.setItem('theralink_referral_code', refParam);
      setReferralCode(refParam);
    }
  }, [refParam]);

  useEffect(() => {
    const state = location.state as { needsVerification?: boolean; email?: string } | null;
    if (state?.needsVerification) {
      setMode('verify');
      if (state.email) setEmail(state.email);
      setInfoMessage('Please enter your verification OTP to unlock your Therapist Dashboard.');
    } else {
      setMode(initialMode);
    }
    setFieldErrors({});
    setErrorMessage(null);
  }, [initialMode, location.state]);

  const extractErrorMessage = (err: any, fallback: string): string => {
    if (!err || typeof err !== 'object') return fallback;
    if (typeof err.message === 'string') return err.message;
    if (typeof err.detail === 'string') return err.detail;
    if (Array.isArray(err.non_field_errors)) return err.non_field_errors.join(' ');
    if (Array.isArray(err.email)) return err.email.join(' ');
    if (Array.isArray(err.password)) return err.password.join(' ');
    if (Array.isArray(err.confirm_password)) return err.confirm_password.join(' ');
    return fallback;
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Full name is required.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!phoneNumber.trim()) errs.phoneNumber = 'Phone number is required.';
    if (!password || password.length < 6) errs.password = 'Password must be at least 6 characters.';
    if (password !== confirmPassword) errs.confirmPassword = 'Passwords do not match.';

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const res = await registerTherapist({
        name: name.trim(),
        email: email.trim(),
        phone_number: phoneNumber.trim(),
        password,
        confirm_password: confirmPassword,
        otp_channel: otpChannel,
        referral_code: referralCode || undefined,
      });
      localStorage.setItem('theralink_therapist_email', res.user.email);
      setDevOtpHint(res.debug_otp || null);
      setInfoMessage(res.message);
      setMode('verify');
    } catch (err) {
      setErrorMessage(extractErrorMessage(err, 'Registration failed. Please review your details.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (!otpCode.trim()) {
      setFieldErrors({ otp: 'Please enter the verification code.' });
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const res = await verifyTherapistOtp({
        email: email.trim(),
        otp: otpCode.trim(),
      });
      localStorage.setItem('theralink_therapist_token', res.token);
      localStorage.setItem('theralink_therapist_email', res.user.email);
      navigate('/therapist/dashboard');
    } catch (err) {
      setErrorMessage(extractErrorMessage(err, 'Invalid or expired verification code.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!email.trim()) {
      setErrorMessage('Enter your registered email address first.');
      return;
    }
    setErrorMessage(null);
    setInfoMessage(null);
    setIsSubmitting(true);
    try {
      const res = await resendTherapistOtp({ email: email.trim(), channel: otpChannel });
      setDevOtpHint(res.debug_otp || null);
      setInfoMessage(res.message);
    } catch (err) {
      setErrorMessage(extractErrorMessage(err, 'Could not resend verification code.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    const errs: Record<string, string> = {};
    if (!email.trim()) errs.email = 'Email address is required.';
    if (!password) errs.password = 'Password is required.';
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const res = await loginTherapist({ email: email.trim(), password });
      localStorage.setItem('theralink_therapist_token', res.token);
      localStorage.setItem('theralink_therapist_email', res.user.email);
      navigate('/therapist/dashboard');
    } catch (err: any) {
      if (err && typeof err === 'object' && err.needs_verification) {
        setInfoMessage(err.message || 'Please verify your OTP before signing in.');
        setMode('verify');
      } else {
        setErrorMessage(extractErrorMessage(err, 'Invalid email or password. Please try again.'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchMode = (next: 'login' | 'register') => {
    setErrorMessage(null);
    setInfoMessage(null);
    setFieldErrors({});
    setMode(next);
    navigate(next === 'login' ? '/therapist/login' : '/therapist/register', { replace: true });
  };

  return (
    <div className="max-w-lg mx-auto py-4">
      <Card className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm">
        <div className="flex flex-col gap-2 mb-6">
          <Badge variant="purple" icon={<UserCheck size={12} />} className="w-fit">
            Therapist Portal
          </Badge>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-slate-900">
            {mode === 'login'
              ? 'Therapist Sign In'
              : mode === 'verify'
              ? 'Verify Your Account'
              : 'Create Therapist Account'}
          </h1>
          <p className="text-sm text-slate-600">
            {mode === 'login'
              ? 'Access your verified therapist dashboard and application status.'
              : mode === 'verify'
              ? `Enter the 6-digit verification OTP sent for ${email || 'your account'}.`
              : 'Register to verify your contact details and manage your therapist portal.'}
          </p>
        </div>

        {mode !== 'verify' && (
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl mb-6" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => switchMode('register')}
              className={`py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                mode === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Register
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => switchMode('login')}
              className={`py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                mode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="mb-5">
            <Alert
              variant="error"
              title="Authentication Error"
              icon={<AlertTriangle size={18} />}
              description={errorMessage}
            />
          </div>
        )}

        {infoMessage && (
          <div className="mb-5">
            <Alert
              variant="info"
              title="Verification Notice"
              icon={<CheckCircle2 size={18} />}
              description={infoMessage}
            />
          </div>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit} noValidate className="flex flex-col">
            <Input
              id="therapist-name"
              label="Full Name"
              placeholder="e.g. Dr. Kavya Menon"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={fieldErrors.name}
              required
            />
            <Input
              id="therapist-email"
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
              icon={<Mail size={16} />}
              required
            />
            <Input
              id="therapist-phone"
              label="Phone Number"
              type="tel"
              placeholder="+91 9876543210"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              error={fieldErrors.phoneNumber}
              icon={<Phone size={16} />}
              required
            />
            <Select
              id="therapist-otp-channel"
              label="Verify Via"
              value={otpChannel}
              onChange={(e) => setOtpChannel(e.target.value as 'email' | 'phone')}
              options={[
                { value: 'email', label: 'Email OTP' },
                { value: 'phone', label: 'Phone OTP' },
              ]}
            />
            <Input
              id="therapist-password"
              label="Password"
              type="password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
              icon={<Lock size={16} />}
              required
            />
            <Input
              id="therapist-confirm-password"
              label="Confirm Password"
              type="password"
              placeholder="Repeat password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={fieldErrors.confirmPassword}
              icon={<Lock size={16} />}
              required
            />

            <Button
              type="submit"
              variant="purple"
              size="lg"
              disabled={isSubmitting}
              className="w-full justify-center mt-2"
            >
              {isSubmitting ? 'Creating Account...' : 'Create Account & Send OTP'}
            </Button>
          </form>
        )}

        {mode === 'verify' && (
          <form onSubmit={handleVerifySubmit} noValidate className="flex flex-col gap-2">
            <Input
              id="therapist-verify-email"
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail size={16} />}
              required
            />
            <Input
              id="therapist-otp-input"
              label="Verification OTP"
              placeholder="Enter 6-digit OTP"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              error={fieldErrors.otp}
              icon={<KeyRound size={16} />}
              required
            />
            {devOtpHint && (
              <p className="text-xs text-slate-500 mb-2">
                Development OTP: <code className="font-semibold text-slate-800">{devOtpHint}</code>
              </p>
            )}

            <Button
              type="submit"
              variant="purple"
              size="lg"
              disabled={isSubmitting}
              className="w-full justify-center"
            >
              {isSubmitting ? 'Verifying...' : 'Verify OTP & Enter Dashboard'}
            </Button>

            <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResendOtp}
                disabled={isSubmitting}
                icon={<RefreshCw size={14} />}
              >
                Resend OTP
              </Button>
              <Button
                type="button"
                variant="text"
                size="sm"
                onClick={() => switchMode('login')}
              >
                Back to Sign In
              </Button>
            </div>
          </form>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} noValidate className="flex flex-col">
            <Input
              id="therapist-login-email"
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
              icon={<Mail size={16} />}
              required
            />
            <Input
              id="therapist-login-password"
              label="Password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
              icon={<Lock size={16} />}
              required
            />
            <Button
              type="submit"
              variant="purple"
              size="lg"
              disabled={isSubmitting}
              className="w-full justify-center mt-2"
            >
              {isSubmitting ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
