"use client";
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function LoginPage() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push('/dashboard'); // Redirect to dashboard if already logged in
    } else {
      // Stay on login page if not logged in
      // Don't redirect - let the user see the login form
    }
  }, [user, router]);

  // Show loading while redirecting
  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-white text-center">
        <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p>Redirecting to Accrued...</p>
        <div className="mt-4">
          <a 
            href="/signup" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-purple-400 hover:text-purple-300 underline"
          >
            Don't have an account? Sign up here
          </a>
        </div>
      </div>
    </div>
  );
} 