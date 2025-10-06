import { useState } from 'react';
import useAppStore from '../stores/useAppStore';
// Switched to hardcoded client config to avoid env API key issues
import { auth, googleProvider } from '../lib/firebase-client-config';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, sendEmailVerification, onAuthStateChanged, signInWithPopup } from 'firebase/auth';

const LoginPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [error, setError] = useState<string | null>(null);
  const setUser = useAppStore((state) => state.setUser);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (mode === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (auth.currentUser && name.trim()) {
          // displayName could be updated here if needed
        }
        await sendEmailVerification(cred.user);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication error');
    }
  };

  const handleGoogle = async () => {
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      setError(err.message || 'Google sign-in failed');
    }
  };

  const handleReset = async () => {
    if (!email.trim()) {
      setError('Enter your email to reset password');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err: any) {
      setError(err.message || 'Password reset failed');
    }
  };

  // Sync auth state into app store
  useState(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser({
          name: user.displayName || name || user.email || 'User',
          email: user.email || '',
          team: 'Atlas CNB',
          uid: user.uid,
          emailVerified: user.emailVerified,
        });
      } else {
        setUser(null);
      }
    });
    return () => unsub();
  });

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-surface rounded-xl shadow-lg p-8 border border-border">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4">
              <img 
                src="/atlas-cnb-logo.png" 
                alt="Atlas CNB Logo" 
                className="w-full h-full object-contain"
              />
            </div>
            <h1 className="text-2xl font-bold text-text mb-2">Welcome to Atlas CNB</h1>
            <p className="text-text-muted">Please enter your details to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-text mb-2">
                Full Name
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus-ring bg-surface text-text"
                placeholder="Enter your full name"
                required
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-text mb-2">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus-ring bg-surface text-text"
                placeholder="Enter your email address"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-text mb-2">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus-ring bg-surface text-text"
                placeholder="Enter your password"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-primary text-white py-2 px-4 rounded-lg hover:bg-primary/90 focus-ring font-medium transition-colors"
            >
              {mode === 'signin' ? 'Sign In' : 'Create Account'}
            </button>
            <button
              type="button"
              onClick={handleGoogle}
              className="w-full bg-surface border border-border text-text py-2 px-4 rounded-lg hover:bg-white/50 focus-ring font-medium transition-colors"
            >
              Continue with Google
            </button>
            <div className="flex items-center justify-between text-sm">
              <button type="button" onClick={handleReset} className="text-primary hover:underline">Forgot password?</button>
              <button type="button" onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')} className="text-primary hover:underline">
                {mode === 'signin' ? 'Create account' : 'Have an account? Sign in'}
              </button>
            </div>
            {error && <div className="text-red-500 text-sm">{error}</div>}
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;