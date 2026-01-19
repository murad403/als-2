'use client';

import { AuthProvider } from '@/lib/auth-context';
import { DashboardLayout } from '@/components/dashboard-layout';
import { DashboardContent } from '@/components/dashboard-content';

export default function HomePage() {
  return (
    <AuthProvider>
      <DashboardLayout title="Dashboard" description="Overview of your properties">
        <DashboardContent />
      </DashboardLayout>
    </AuthProvider>
  );
}
