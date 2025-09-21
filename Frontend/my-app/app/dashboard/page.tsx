"use client";

import React from 'react';
import { RoleBasedDashboard, ProtectedRoute, GradientBackground } from '../../src/components';
import Box from '@mui/material/Box';

export default function DashboardPage() {
  return (
    <ProtectedRoute requireAuth={true} allowedRoles={['root', 'admin', 'cliente']}>
      <GradientBackground>
        <RoleBasedDashboard />
      </GradientBackground>
    </ProtectedRoute>
  );
}