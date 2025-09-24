"use client";

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';

interface RootRouteGuardProps {
  children: React.ReactNode;
}

const RootRouteGuard: React.FC<RootRouteGuardProps> = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Routes that root users are allowed to access
  const allowedRootRoutes = [
    '/panelroot',
    '/password/admin-signup',
    '/password/admin-delete',
    '/password/login'
  ];

  // Routes that should redirect root users (all others redirect to panelroot)
  const blockedRoutes = [
    '/',
    '/debug-auth',
    '/password/forgot-password',
    '/password/signup'
  ];

  useEffect(() => {
    // Skip if still loading
    if (loading) return;

    // Only restrict if user is root
    if (isAuthenticated && user && user.rol === 'root') {
      console.log('🔒 Root user detected, checking route access:', pathname);
      
      // Check if current route is allowed for root users
      const isRouteAllowed = allowedRootRoutes.some(route => pathname.startsWith(route));
      
      if (!isRouteAllowed) {
        console.log('❌ Root user trying to access unauthorized route:', pathname);
        console.log('🔄 Redirecting to /panelroot');
        router.replace('/panelroot');
      } else {
        console.log('✅ Root user accessing allowed route:', pathname);
      }
    }
  }, [isAuthenticated, user, pathname, router, loading]);

  // If it's a root user trying to access an unauthorized route, don't render children
  // while we redirect them
  if (isAuthenticated && user && user.rol === 'root') {
    const isRouteAllowed = allowedRootRoutes.some(route => pathname.startsWith(route));
    if (!isRouteAllowed) {
      return null; // Don't render anything while redirecting
    }
  }

  return <>{children}</>;
};

export default RootRouteGuard;