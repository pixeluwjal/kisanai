'use client';

import { useSignIn, useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Page() {
  const { isLoaded, signIn, setActive } = useSignIn();
  const { isLoaded: isUserLoaded, isSignedIn, user } = useUser();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect to dashboard if the user is already signed in.
  // We use `isSignedIn` as the primary dependency.
  useEffect(() => {
    if (isUserLoaded && isSignedIn) {
      router.push('/dashboard');
    }
  }, [isUserLoaded, isSignedIn, router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isLoaded || isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    setError('');

    try {
      const result = await signIn.create({ identifier: email, password });

      if (result.status === 'complete') {
        // Set the session as active and then redirect
        await setActive({ session: result.createdSessionId });
        router.push('/dashboard');
      } else {
        // Handle other statuses (e.g., MFA required) if needed.
        console.log(result);
      }
    } catch (err: any) {
      // Catch specific Clerk errors and display them to the user
      setError(err.errors[0]?.longMessage || 'An unexpected error occurred.');
      console.error('Error signing in:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Prevent rendering the form if the user is already authenticated
  if (isUserLoaded && isSignedIn) {
    return null;
  }

  return (
    // Main container with a full-screen, visually striking background
    <div className="relative min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-emerald-50 to-emerald-200">
      <div className="absolute inset-0 z-0 opacity-20 transform scale-150 animate-pulse bg-emerald-100"></div>

      {/* Content wrapper with a modern, 'floating' card effect */}
      <div className="relative z-10 max-w-lg w-full p-10 bg-white rounded-3xl shadow-xl transition-all duration-300 backdrop-blur-md border border-gray-200">
        <div className="text-center space-y-2 mb-8">
          <h2 className="text-4xl font-extrabold text-gray-800 tracking-tight">
            Welcome to <span className="text-emerald-600">CropForecast</span> 🌱
          </h2>
          <p className="mt-2 text-md text-gray-500">
            Sign in to unlock powerful AI-powered crop insights.
          </p>
        </div>

        {/* Custom Sign-In Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="text-red-500 text-sm font-medium text-center p-3 bg-red-50 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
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
              className="w-full px-5 py-3 rounded-lg border border-gray-300 shadow-sm focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 bg-gray-50 text-gray-800"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-3 rounded-lg border border-gray-300 shadow-sm focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 bg-gray-50 text-gray-800"
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={!isLoaded || isSubmitting}
              className="w-full flex justify-center items-center py-4 px-4 rounded-xl shadow-lg font-bold text-lg text-white bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 disabled:from-gray-400 disabled:to-gray-500 transition-all duration-200"
            >
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </button>
          </div>
        </form>

        <div className="text-center text-sm mt-8">
          <p className="text-gray-600">
            Don't have an account?{' '}
            <a href="/sign-up" className="text-emerald-600 hover:text-emerald-700 font-semibold transition-colors duration-200">
              Sign up
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}