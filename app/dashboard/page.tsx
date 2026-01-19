'use client';

import { AuthProvider } from '@/lib/auth-context';
import { DashboardLayout } from '@/components/dashboard-layout';
import { DashboardContent } from '@/components/dashboard-content';

export default function DashboardPage() {
  return (
    <AuthProvider>
      <DashboardLayout 
        title="Dashboard" 
        description="Overview of your properties"
        breadcrumbs={[{ label: 'Dashboard' }]}
      >
        <DashboardContent />
      </DashboardLayout>
    </AuthProvider>
  );
}
