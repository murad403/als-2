'use client';

import { AuthProvider } from '@/lib/auth-context';
import { DashboardLayout } from '@/components/dashboard-layout';
import { TenantsContent } from '@/components/tenants-content';

export default function TenantsPage() {
  return (
    <AuthProvider>
      <DashboardLayout 
        title="Tenants" 
        description="Manage your tenants"
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Tenants' }
        ]}
      >
        <TenantsContent />
      </DashboardLayout>
    </AuthProvider>
  );
}
