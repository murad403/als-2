'use client';

import { AuthProvider } from '@/lib/auth-context';
import { DashboardLayout } from '@/components/dashboard-layout';
import { BuildingsContent } from '@/components/buildings-content';

export default function BuildingsPage() {
  return (
    <AuthProvider>
      <DashboardLayout 
        title="Buildings" 
        description="Manage your properties"
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Buildings' }
        ]}
      >
        <BuildingsContent />
      </DashboardLayout>
    </AuthProvider>
  );
}
