'use client';

import React from 'react';

interface SessionRouterProps {
  children: React.ReactNode;
}

export default function SessionRouter({ children }: SessionRouterProps) {
  // Authentication is disabled - always render children directly
  return <>{children}</>;
}
