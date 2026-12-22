import { useState } from 'react';
import { Link } from 'react-router-dom';
import { loginWithMfa } from '@/lib/authMfa';
import { signInWithProvider } from '@/lib/authMfaFlow';
import MfaFlow from '@/components/MfaFlow';
import { MfaScreen } from '@/components/MfaParts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LogIn, Mail, Lock, Loader2 } from 'lucide-react';
import GoogleIcon from '@/components/GoogleIcon';
import { safeReturnTo } from '@/lib/authReturnTo';
import { useLanguage } from '@/lib/i18n';

export default function Landing() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mfaChallenge, setMfaChallenge] = useState(null);
  const { t } = useLanguage();
  const returnTo = safeReturnTo();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await loginWithMfa(email, password);
      if (result.mfa_required) {
        setMfaChallenge(result);
        return;
      }
      window.location.href = returnTo;
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    try { await signInWithProvider('google', returnTo); }
    catch (err) { setError(err.message || 'Unable to sign in with Google'); }
  };

  if (mfaChallenge) return <MfaScreen><MfaFlow challenge={mfaChallenge} returnTo={returnTo} /></MfaScreen>;

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left: Video */}
      <div className="relative hidden lg:block bg-primary">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
          src="/abiworkers-intro.mp4"
        />
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute bottom-8 left-8 right-8 text-white">
          <p className="font-heading text-3xl font-light">Abiworkers</p>
          <p className="mt-2 text-sm opacity-90">Always Building Inspired Workers Of Reliable, Kind, Excellent, Ready Service</p>
        </div>
      </div>

      {/* Right: Login form */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center lg:text-left">
            <h1 className="font-heading text-3xl font-light">{t('Welcome back')}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{t('Log in to your account')}</p>
          </div>

          <Button variant="outline" className="w-full h-12 text-sm font-medium mb-6" onClick={handleGoogle}>
            <GoogleIcon className="w-5 h-5 me-2" />
            {t('Continue with Google')}
          </Button>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-3 text-muted-foreground">{t('or')}</span></div>
          </div>

          {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{t(error)}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t('Email')}</Label>
              <div className="relative">
                <Mail className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input id="email" type="email" autoComplete="email" autoFocus placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="ps-10 h-12" required />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">{t('Password')}</Label>
                <Link to="/forgot-password" className="text-xs text-primary hover:underline">{t('Forgot password?')}</Link>
              </div>
              <div className="relative">
                <Lock className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input id="password" type="password" autoComplete="current-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="ps-10 h-12" required />
              </div>
            </div>
            <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>
              {loading ? <><Loader2 className="w-4 h-4 me-2 animate-spin" />{t('Logging in...')}</> : t('Log in')}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t("Don't have an account?")}{' '}
            <Link to="/register" className="text-primary font-medium hover:underline">{t('Create one')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
