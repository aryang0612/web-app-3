'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface GlobalKeyboardShortcutsProps {
  onSearchShortcut?: () => void;
}

export default function GlobalKeyboardShortcuts({ onSearchShortcut }: GlobalKeyboardShortcutsProps) {
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Command+K or Ctrl+K - Global search
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        
        // If we're on the dashboard, focus the search bar
        if (window.location.pathname === '/dashboard') {
          const searchInput = document.getElementById('smart-search-input');
          if (searchInput) {
            searchInput.focus();
            (searchInput as HTMLInputElement).select();
          }
        } else {
          // If not on dashboard, navigate to dashboard and focus search
          router.push('/dashboard');
          // Wait for navigation to complete, then focus search
          setTimeout(() => {
            const searchInput = document.getElementById('smart-search-input');
            if (searchInput) {
              searchInput.focus();
              (searchInput as HTMLInputElement).select();
            }
          }, 100);
        }
      }

      // Command+Shift+K or Ctrl+Shift+K - Quick navigation to dashboard
      if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key === 'K') {
        event.preventDefault();
        router.push('/dashboard');
      }

      // Escape key - Close modals, dropdowns, etc.
      if (event.key === 'Escape') {
        // Close any open dropdowns or modals
        const activeElement = document.activeElement as HTMLElement;
        if (activeElement && activeElement.blur) {
          activeElement.blur();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [router]);

  return null; // This component doesn't render anything
} 