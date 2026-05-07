import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import AuthLayout from './components/AuthLayout';
import PasswordStrengthIndicator from './components/PasswordStrengthIndicator';
import {
  isStrongPassword,
  STRONG_PASSWORD_ERROR,
} from '../../utils/passwordValidation';

const inputClass =
  'w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 transition-all';

const ForgotPasswordPage = () => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRequestCode = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }
    setError('');
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setStep(2);
    }, 500);
  };

  const handleResetPassword = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (resetCode.trim().length < 6) {
      setError('Please enter the 6-digit verification code.');
      return;
    }
    if (!isStrongPassword(newPassword)) {
      setError(STRONG_PASSWORD_ERROR);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setStep(3);
    }, 500);
  };

  const title =
    step === 1
      ? 'Forgot Password'
      : step === 2
        ? 'Reset Your Password'
        : 'Password Updated';

  const subtitle =
    step === 1
      ? 'Enter your registered email address and we will send you a verification code.'
      : step === 2
        ? `Enter the 6-digit code sent to ${email} and choose a new password.`
        : 'Your password has been successfully reset. You can now sign in.';

  return (
    <AuthLayout title={title} subtitle={subtitle}>
      {error && (
        <div className="mb-5 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {step === 1 && (
        <form onSubmit={handleRequestCode} className="space-y-4">
          <div>
            <label
              htmlFor="forgot-email"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Email Address
            </label>
            <input
              id="forgot-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-primary rounded-lg hover:bg-primary-hover disabled:opacity-60 transition-colors"
          >
            {isSubmitting ? 'Sending code...' : 'Send Reset Code'}
          </button>

          <p className="text-center text-sm text-slate-500 pt-2">
            Remembered your password?{' '}
            <Link
              to="/login"
              className="font-semibold text-primary hover:underline"
            >
              Back to Sign In
            </Link>
          </p>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div>
            <label
              htmlFor="reset-code"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              6-Digit Verification Code
            </label>
            <input
              id="reset-code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value.replace(/\D/g, ''))}
              required
              className="w-full px-3.5 py-2.5 text-center text-lg font-bold tracking-[0.4em] bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-300 focus:bg-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 transition-all"
            />
          </div>

          <div>
            <label
              htmlFor="new-password"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              New Password
            </label>
            <div className="relative">
              <input
                id="new-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Minimum 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            <PasswordStrengthIndicator password={newPassword} />
          </div>

          <div>
            <label
              htmlFor="confirm-new-password"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Confirm New Password
            </label>
            <div className="relative">
              <input
                id="confirm-new-password"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword ? 'Hide password' : 'Show password'
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-primary rounded-lg hover:bg-primary-hover disabled:opacity-60 transition-colors"
          >
            {isSubmitting ? 'Updating password...' : 'Reset Password'}
          </button>

          <button
            type="button"
            onClick={() => {
              setError('');
              setStep(1);
            }}
            className="w-full py-2.5 px-4 text-sm font-semibold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
          >
            Change Email
          </button>
        </form>
      )}

      {step === 3 && (
        <div className="space-y-5">
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800">
            Your password has been updated. Use your new password to sign in to
            eScholar.
          </div>
          <Link
            to="/login"
            className="block w-full text-center py-2.5 px-4 text-sm font-semibold text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors"
          >
            Continue to Sign In
          </Link>
        </div>
      )}
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
