// src/app/(auth)/sign-up/[[...sign-up]]/page.tsx
'use client';

import { useSignUp } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function Page() {
  const { isLoaded, signUp, setActive } = useSignUp();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingVerification, setPendingVerification] = useState(false);

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!isLoaded) {
      return;
    }

    setIsSubmitting(true);

    try {
      await signUp.create({
        emailAddress: email,
        password,
      });

      // Send the verification code to the user's email
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      
      setPendingVerification(true);

    } catch (err: any) {
      setError(err.errors[0]?.longMessage || 'An unexpected error occurred.');
      console.error('Error signing up:', err.errors);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerification = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    
    if (!isLoaded) {
      return;
    }

    setIsSubmitting(true);

    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code,
      });

      if (completeSignUp.status === 'complete') {
        await setActive({ session: completeSignUp.createdSessionId });
        router.push('/dashboard');
      } else {
        console.log(completeSignUp);
      }
    } catch (err: any) {
      setError(err.errors[0]?.longMessage || 'Invalid OTP. Please try again.');
      console.error('Error verifying email:', err.errors);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    // Main container with a full-screen, visually striking background
    <div className="relative min-h-screen flex items-center justify-center bg-gray-100 p-6">
      {/* Background gradient for depth */}
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-green-100 to-blue-200 opacity-75"></div>
      
      {/* Content wrapper with a modern, 'floating' card effect */}
      <div className="relative z-10 max-w-lg w-full space-y-10 p-10 bg-white rounded-2xl shadow-2xl backdrop-blur-sm">
        
        {/* Header section with improved typography */}
        <div className="text-center">
          <h2 className="text-5xl font-extrabold text-gray-800 tracking-tight leading-tight">
            Create your CropForecast account
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            Join thousands of farmers making smarter decisions
          </p>
        </div>
        
        {/* Conditional rendering based on verification step */}
        {!pendingVerification && (
          // Form for initial sign-up
          <form onSubmit={handleSignUp} className="space-y-6">
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full px-4 py-3 rounded-lg border border-gray-300 shadow-sm focus:ring-green-500 focus:border-green-500 transition-colors"
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full px-4 py-3 rounded-lg border border-gray-300 shadow-sm focus:ring-green-500 focus:border-green-500 transition-colors"
              />
            </div>

            <div>
              <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700">
                Confirm Password
              </label>
              <input
                id="confirm-password"
                name="confirm-password"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1 block w-full px-4 py-3 rounded-lg border border-gray-300 shadow-sm focus:ring-green-500 focus:border-green-500 transition-colors"
              />
            </div>
            
            <div>
              <button
                type="submit"
                disabled={!isLoaded || isSubmitting}
                className="w-full flex justify-center items-center py-3 px-4 rounded-lg shadow-md font-semibold text-lg text-white bg-green-600 hover:bg-green-700 disabled:bg-green-300 transition-colors"
              >
                {isSubmitting ? 'Creating account...' : 'Create Account'}
              </button>
            </div>
          </form>
        )}

        {pendingVerification && (
          // Form for OTP verification
          <form onSubmit={handleVerification} className="space-y-6">
            <div className="text-center text-gray-600">
              <p>A verification code has been sent to your email.</p>
            </div>
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            
            <div>
              <label htmlFor="code" className="block text-sm font-medium text-gray-700">
                Enter OTP
              </label>
              <input
                id="code"
                name="code"
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="mt-1 block w-full px-4 py-3 rounded-lg border border-gray-300 shadow-sm focus:ring-green-500 focus:border-green-500 transition-colors text-center font-mono text-lg tracking-widest"
              />
            </div>
            
            <div>
              <button
                type="submit"
                disabled={!isLoaded || isSubmitting}
                className="w-full flex justify-center items-center py-3 px-4 rounded-lg shadow-md font-semibold text-lg text-white bg-green-600 hover:bg-green-700 disabled:bg-green-300 transition-colors"
              >
                {isSubmitting ? 'Verifying...' : 'Verify Email'}
              </button>
            </div>
          </form>
        )}
        
        {/* Footer link for existing accounts */}
        <div className="text-center text-sm mt-6">
          <p className="text-gray-600">
            Already have an account?{' '}
            <a href="/sign-in" className="text-green-600 hover:text-green-700 font-medium transition-colors">
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}