import React, { useState, useEffect } from 'react';
import { BookOpenIcon, EyeIcon, EyeSlashIcon, SpinnerIcon, GoogleIcon, AppleIcon, UserIcon, UserGroupIcon } from './icons';

type ReaderView = 'login' | 'signup' | 'forgot-password' | 'recovery-email-sent' | 'reset-password' | 'forgot-username';

interface LoginProps {
  onLogin: (role: 'reader' | 'admin', credentials: { user: string, pass: string }, rememberMe: boolean) => void;
  onSocialLogin: (provider: 'google' | 'apple', rememberMe: boolean, role: 'reader' | 'admin') => void;
  onSignUp: (credentials: { user: string, pass: string, email: string }) => Promise<{ success: boolean; message?: string }>;
  onInitiateRecovery: (email: string) => Promise<{ success: boolean, token?: string, message: string }>;
  onResetPassword: (token: string, newPass: string) => Promise<{ success: boolean, message: string }>;
  onForgotUsername: (email: string) => Promise<{ success: boolean, username?: string, message: string }>;
  error: string | null;
  isLoading: boolean;
  clearError: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, onSocialLogin, onSignUp, onInitiateRecovery, onResetPassword, onForgotUsername, error, isLoading, clearError }) => {
  const [portalSelection, setPortalSelection] = useState<'reader' | 'librarian' | null>(null);
  const [readerView, setReaderView] = useState<ReaderView>('login');
  
  // State for Reader forms
  const [readerUsername, setReaderUsername] = useState('');
  const [readerPassword, setReaderPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // State for Admin form
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);

  // Shared state
  const [rememberMe, setRememberMe] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{type: 'success' | 'info', message: string} | null>(null);
  
  const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  
  useEffect(() => {
    if (error) {
        setReaderPassword('');
        setAdminPassword('');
        setConfirmPassword('');
    }
  }, [error]);

  const handleInputChange = (setter: React.Dispatch<React.SetStateAction<string>>) => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (error) clearError();
    if (formError) setFormError(null);
    if (notification) setNotification(null);
    setter(e.target.value);
  };

  const handleReaderLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (readerUsername.includes('@') && !isValidEmail(readerUsername)) {
        setFormError("Please enter a valid email address.");
        return;
    }
    onLogin('reader', { user: readerUsername, pass: readerPassword }, rememberMe);
  };
  
  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminUsername.includes('@') && !isValidEmail(adminUsername)) {
        setFormError("Please enter a valid email address.");
        return;
    }
    onLogin('admin', { user: adminUsername, pass: adminPassword }, rememberMe);
  };
  
  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!isValidEmail(email)) {
        setFormError("Please enter a valid email address.");
        return;
    }
    if (readerPassword !== confirmPassword) {
        setFormError("Passwords do not match.");
        return;
    }
    const result = await onSignUp({ user: readerUsername, pass: readerPassword, email });
    if (result.success) {
      switchView('login');
      setNotification({ type: 'success', message: 'Account created successfully! Please log in.' });
    } else {
      setFormError(result.message || 'An unknown error occurred.');
    }
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!isValidEmail(email)) {
        setFormError("Please enter a valid email address.");
        return;
    }
    const result = await onInitiateRecovery(email);
    if (result.success && result.token) {
        setResetToken(result.token);
        switchView('recovery-email-sent');
    } else {
        setFormError(result.message);
    }
  };
  
  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (readerPassword !== confirmPassword) {
        setFormError("The new passwords do not match.");
        return;
    }
    const result = await onResetPassword(resetToken, readerPassword);
    if (result.success) {
      switchView('login');
      setNotification({ type: 'success', message: result.message });
    } else {
      setFormError(result.message);
    }
  };
  
  const handleForgotUsernameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!isValidEmail(email)) {
        setFormError("Please enter a valid email address.");
        return;
    }
    const result = await onForgotUsername(email);
    if (result.success) {
        switchView('login');
        setNotification({ type: 'info', message: result.message });
    } else {
        setFormError(result.message);
    }
  };

  const resetForm = () => {
    setReaderUsername('');
    setReaderPassword('');
    setConfirmPassword('');
    setEmail('');
    setResetToken('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFormError(null);
    setNotification(null);
    clearError();
  };
  
  const switchView = (newView: ReaderView) => {
    resetForm();
    setReaderView(newView);
  }
  
  const handlePortalSelection = (selection: 'reader' | 'librarian' | null) => {
    resetForm();
    setReaderView('login');
    setPortalSelection(selection);
  };

  const SocialLoginButtons = ({role}: {role: 'reader' | 'admin'}) => (
    <>
      <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">OR</span>
          </div>
      </div>
      <div className="space-y-3">
          <button type="button" disabled={isLoading} onClick={() => onSocialLogin('google', rememberMe, role)} className="w-full flex items-center justify-center gap-3 py-2.5 px-4 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
              <GoogleIcon /> Continue with Google
          </button>
          <button type="button" disabled={isLoading} onClick={() => onSocialLogin('apple', rememberMe, role)} className="w-full flex items-center justify-center gap-3 py-2.5 px-4 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
              <AppleIcon /> Continue with Apple
          </button>
      </div>
    </>
  );

  const renderReaderLogin = () => {
    const hasError = !!(error || formError);
    return (
    <>
        <h2 className="text-xl font-semibold text-gray-900">Reader Login</h2>
        <p className="text-gray-600 mt-1">Welcome! Please log in to your account.</p>
        {notification && <div className={`mt-4 p-3 rounded-md text-sm ${notification.type === 'success' ? 'bg-emerald-100 text-emerald-900' : 'bg-sky-100 text-sky-900'}`}>{notification.message}</div>}
        <form onSubmit={handleReaderLoginSubmit} className="mt-6 space-y-4">
            <input type="text" value={readerUsername} onChange={handleInputChange(setReaderUsername)} className="block w-full p-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 placeholder:text-gray-500 focus:ring-blue-500 focus:border-blue-500" placeholder="Username or Email" required aria-invalid={hasError} aria-describedby={hasError ? "login-error-msg" : undefined}/>
            <div className="relative">
                <input type={showPassword ? 'text' : 'password'} value={readerPassword} onChange={handleInputChange(setReaderPassword)} className="block w-full p-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 placeholder:text-gray-500 focus:ring-blue-500 focus:border-blue-500" placeholder="Password" required aria-invalid={hasError} aria-describedby={hasError ? "login-error-msg" : undefined}/>
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                    {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                </button>
            </div>
            <div className="flex items-center justify-between">
                <div className="flex items-center">
                    <input id="remember-me" name="remember-me" type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                    <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">Remember me</label>
                </div>
            </div>
            {hasError && <p id="login-error-msg" className="text-red-500 text-sm">{error || formError}</p>}
            
            <button type="submit" disabled={isLoading} className="w-full text-white bg-blue-600 hover:bg-blue-700 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                {isLoading ? <><SpinnerIcon /> Logging in...</> : 'Login'}
            </button>
            
            <div className="text-sm text-center">
                <button type="button" onClick={() => switchView('forgot-password')} className="font-medium text-blue-600 hover:text-blue-500 hover:underline">Forgot Password?</button>
                 <span className="mx-1 text-gray-400">|</span>
                <button type="button" onClick={() => switchView('forgot-username')} className="font-medium text-blue-600 hover:text-blue-500 hover:underline">Forgot Username?</button>
            </div>
             <SocialLoginButtons role="reader" />
            <div className="text-sm text-center pt-2">
                <button type="button" onClick={() => switchView('signup')} className="font-medium text-blue-600 hover:text-blue-500 hover:underline">Don't have an account? Sign Up</button>
            </div>
        </form>
    </>
  )};

  const renderReaderSignUp = () => {
    const hasError = !!(error || formError);
    return (
     <>
        <h2 className="text-xl font-semibold text-gray-900">Create Reader Account</h2>
        <form onSubmit={handleSignUpSubmit} className="mt-6 space-y-4">
            <input type="email" value={email} onChange={handleInputChange(setEmail)} className="block w-full p-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 placeholder:text-gray-500 focus:ring-blue-500 focus:border-blue-500" placeholder="Email Address" required aria-invalid={hasError} aria-describedby={hasError ? "signup-error-msg" : undefined}/>
            <input type="text" value={readerUsername} onChange={handleInputChange(setReaderUsername)} className="block w-full p-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 placeholder:text-gray-500 focus:ring-blue-500 focus:border-blue-500" placeholder="Choose a Username" required aria-invalid={hasError} aria-describedby={hasError ? "signup-error-msg" : undefined}/>
            <div>
                <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} value={readerPassword} onChange={handleInputChange(setReaderPassword)} className="block w-full p-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 placeholder:text-gray-500 focus:ring-blue-500 focus:border-blue-500" placeholder="Create a Password" required aria-invalid={hasError} aria-describedby={hasError ? "signup-error-msg" : undefined}/>
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                        {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                    </button>
                </div>
                <p className="text-xs text-left text-gray-500 mt-1 pl-1">Must be at least 6 characters and include letters and numbers.</p>
            </div>
            <div>
              <div className="relative">
                  <input type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={handleInputChange(setConfirmPassword)} className="block w-full p-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 placeholder:text-gray-500 focus:ring-blue-500 focus:border-blue-500" placeholder="Confirm Password" required aria-invalid={hasError} aria-describedby={hasError ? "signup-error-msg" : undefined}/>
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                      {showConfirmPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                  </button>
              </div>
            </div>
            {hasError && <p id="signup-error-msg" className="text-red-500 text-sm">{error || formError}</p>}
            <div className="flex flex-col sm:flex-row-reverse gap-3">
                <button type="submit" disabled={isLoading} className="w-full text-white bg-blue-600 hover:bg-blue-700 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                    {isLoading ? <><SpinnerIcon /> Signing up...</> : 'Sign Up'}
                </button>
                <button type="button" onClick={() => switchView('login')} className="w-full text-gray-700 bg-gray-200 hover:bg-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95">Back to Login</button>
            </div>
            <SocialLoginButtons role="reader" />
        </form>
    </>
  )};

  const renderForgotPassword = () => {
    const hasError = !!(error || formError);
    return (
     <>
        <h2 className="text-xl font-semibold text-gray-900">Password Recovery</h2>
        <p className="mt-2 text-sm text-gray-600">Enter your account's email address and we will simulate sending a recovery link.</p>
        <form onSubmit={handleRecoverySubmit} className="mt-6 space-y-4">
            <input type="email" value={email} onChange={handleInputChange(setEmail)} className="block w-full p-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 placeholder:text-gray-500 focus:ring-blue-500 focus:border-blue-500" placeholder="Enter your email" required aria-invalid={hasError} aria-describedby={hasError ? "recovery-error-msg" : undefined}/>
            {hasError && <p id="recovery-error-msg" className="text-red-500 text-sm">{error || formError}</p>}
            <div className="flex flex-col sm:flex-row-reverse gap-3">
                <button type="submit" disabled={isLoading} className="w-full text-white bg-emerald-600 hover:bg-emerald-700 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                    {isLoading ? <><SpinnerIcon /> Sending...</> : 'Send Recovery Link'}
                </button>
                <button type="button" onClick={() => switchView('login')} className="w-full text-gray-700 bg-gray-200 hover:bg-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95">Back to Login</button>
            </div>
        </form>
    </>
  )};
  
  const renderRecoveryEmailSent = () => (
    <>
      <h2 className="text-xl font-semibold text-gray-900">Check Your Email</h2>
      <p className="mt-2 text-sm text-gray-600">We've simulated sending a password reset link to <span className="font-medium">{email}</span>.</p>
      
      <div className="mt-6 border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
        <div className="flex justify-between items-center pb-2 border-b border-gray-200">
          <p className="text-sm font-medium text-gray-800">Password Reset Request</p>
          <p className="text-xs text-gray-500">Just now</p>
        </div>
        <div className="mt-4 text-sm text-gray-700 space-y-2">
          <p>Hello,</p>
          <p>You requested to reset your password for your Gemini Library account. Click the button below to set a new password:</p>
          <div className="pt-2 text-center">
            <button 
              onClick={() => switchView('reset-password')} 
              className="text-white bg-blue-600 hover:bg-blue-700 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95"
            >
              Reset Password
            </button>
          </div>
          <p className="pt-2 text-xs text-gray-500">If you didn't request this, you can safely ignore this email.</p>
        </div>
      </div>

      <div className="mt-6">
        <button type="button" onClick={() => switchView('login')} className="w-full text-gray-700 bg-gray-200 hover:bg-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95">Back to Login</button>
      </div>
    </>
  );

  const renderResetPassword = () => {
    const hasError = !!(error || formError);
    return (
     <>
        <h2 className="text-xl font-semibold text-gray-900">Set a New Password</h2>
        <p className="mt-2 text-sm text-gray-600">Please enter and confirm your new password below.</p>
        <form onSubmit={handleResetSubmit} className="mt-6 space-y-4">
            <div>
                <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} value={readerPassword} onChange={handleInputChange(setReaderPassword)} className="block w-full p-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 placeholder:text-gray-500 focus:ring-blue-500 focus:border-blue-500" placeholder="Enter New Password" required aria-invalid={hasError} aria-describedby={hasError ? "reset-error-msg" : undefined}/>
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                        {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                    </button>
                </div>
                 <p className="text-xs text-left text-gray-500 mt-1 pl-1">Must be at least 6 characters and include letters and numbers.</p>
            </div>
            <div>
              <div className="relative">
                  <input type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={handleInputChange(setConfirmPassword)} className="block w-full p-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 placeholder:text-gray-500 focus:ring-blue-500 focus:border-blue-500" placeholder="Confirm New Password" required aria-invalid={hasError} aria-describedby={hasError ? "reset-error-msg" : undefined}/>
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                      {showConfirmPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                  </button>
              </div>
            </div>
            {hasError && <p id="reset-error-msg" className="text-red-500 text-sm">{error || formError}</p>}
            <div className="flex flex-col sm:flex-row-reverse gap-3">
                <button type="submit" disabled={isLoading} className="w-full text-white bg-blue-600 hover:bg-blue-700 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                    {isLoading ? <><SpinnerIcon /> Resetting...</> : 'Reset Password'}
                </button>
                <button type="button" onClick={() => switchView('login')} className="w-full text-gray-700 bg-gray-200 hover:bg-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95">Back to Login</button>
            </div>
        </form>
    </>
  )};

  const renderForgotUsername = () => {
    const hasError = !!(error || formError);
    return (
     <>
        <h2 className="text-xl font-semibold text-gray-900">Forgot Username</h2>
        <p className="mt-2 text-sm text-gray-600">Enter the email address associated with your account, and we'll help you find your username.</p>
        <form onSubmit={handleForgotUsernameSubmit} className="mt-6 space-y-4">
            <input type="email" value={email} onChange={handleInputChange(setEmail)} className="block w-full p-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 placeholder:text-gray-500 focus:ring-blue-500 focus:border-blue-500" placeholder="Enter your email" required aria-invalid={hasError} aria-describedby={hasError ? "forgot-user-error-msg" : undefined}/>
            {hasError && <p id="forgot-user-error-msg" className="text-red-500 text-sm">{error || formError}</p>}
            <div className="flex flex-col sm:flex-row-reverse gap-3">
                <button type="submit" disabled={isLoading} className="w-full text-white bg-emerald-600 hover:bg-emerald-700 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                    {isLoading ? <><SpinnerIcon /> Finding...</> : 'Find Username'}
                </button>
                <button type="button" onClick={() => switchView('login')} className="w-full text-gray-700 bg-gray-200 hover:bg-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95">Back to Login</button>
            </div>
        </form>
    </>
  )};

  const renderAdminPortal = () => {
    const hasError = !!(error || formError);
    return (
     <>
        <h2 className="text-xl font-semibold text-gray-900">Librarian Portal</h2>
        <p className="mt-4 text-center text-sm font-semibold text-amber-800 bg-amber-100 p-2 border border-amber-300 rounded-md">Authorization Personnel Only</p>
        <form onSubmit={handleAdminLoginSubmit} className="mt-6 space-y-4">
            <input type="text" value={adminUsername} onChange={handleInputChange(setAdminUsername)} className="block w-full p-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 placeholder:text-gray-500 focus:ring-blue-500 focus:border-blue-500" placeholder="Username or Email" required aria-invalid={hasError} aria-describedby={hasError ? "admin-login-error" : undefined} />
            <div className="relative">
                <input type={showAdminPassword ? 'text' : 'password'} value={adminPassword} onChange={handleInputChange(setAdminPassword)} className="block w-full p-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 placeholder:text-gray-500 focus:ring-blue-500 focus:border-blue-500" placeholder="Password" required aria-invalid={hasError} aria-describedby={hasError ? "admin-login-error" : undefined}/>
                <button type="button" onClick={() => setShowAdminPassword(!showAdminPassword)} className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                    {showAdminPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                </button>
            </div>
             <div className="flex items-center">
                <input id="admin-remember-me" name="admin-remember-me" type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                <label htmlFor="admin-remember-me" className="ml-2 block text-sm text-gray-900">Remember me</label>
            </div>
            {hasError && <p id="admin-login-error" className="text-red-500 text-sm">{error || formError}</p>}
             <button type="submit" disabled={isLoading} className="w-full text-white bg-gray-800 hover:bg-gray-900 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                {isLoading ? <><SpinnerIcon /> Logging in...</> : 'Login'}
            </button>
            <SocialLoginButtons role="admin" />
        </form>
    </>
  )};
  
  const renderPortalContent = () => {
    if (portalSelection === 'reader') {
        switch(readerView) {
            case 'login': return renderReaderLogin();
            case 'signup': return renderReaderSignUp();
            case 'forgot-password': return renderForgotPassword();
            case 'recovery-email-sent': return renderRecoveryEmailSent();
            case 'reset-password': return renderResetPassword();
            case 'forgot-username': return renderForgotUsername();
            default: return renderReaderLogin();
        }
    }
    if (portalSelection === 'librarian') {
        return renderAdminPortal();
    }
    return null; // Should not happen
  };

  const PortalSelection = () => (
     <div className="text-center">
        <BookOpenIcon className="mx-auto h-12 w-auto text-blue-600" />
        <h2 className="mt-6 text-2xl font-bold tracking-tight text-gray-900">Welcome to the Library</h2>
        <p className="mt-2 text-sm text-gray-600">Please select your role to continue.</p>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <button onClick={() => handlePortalSelection('reader')} className="flex flex-col items-center justify-center p-6 bg-white border-2 border-gray-200 rounded-lg hover:border-blue-400 hover:bg-gray-50 transition-all">
                <UserIcon className="h-10 w-10 text-gray-500" />
                <span className="mt-2 font-semibold text-gray-800">I am a Reader</span>
            </button>
            <button onClick={() => handlePortalSelection('librarian')} className="flex flex-col items-center justify-center p-6 bg-white border-2 border-gray-200 rounded-lg hover:border-blue-400 hover:bg-gray-50 transition-all">
                <UserGroupIcon className="h-10 w-10 text-gray-500" />
                <span className="mt-2 font-semibold text-gray-800">I am a Librarian</span>
            </button>
        </div>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white shadow-2xl rounded-lg p-8">
            {portalSelection ? (
                <>
                    <div className="mb-6">
                        <button onClick={() => handlePortalSelection(null)} className="text-sm text-blue-600 hover:text-blue-500 hover:underline">
                            &larr; Back to role selection
                        </button>
                    </div>
                    {renderPortalContent()}
                </>
            ) : (
                <PortalSelection />
            )}
        </div>
      </div>
    </div>
  );
};

export default Login;