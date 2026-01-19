'use client';

import { AuthProvider } from '@/lib/auth-context';
import { DashboardLayout } from '@/components/dashboard-layout';
import { UnitsContent } from '@/components/units-content';

export default function UnitsPage() {
  return (
    <AuthProvider>
      <DashboardLayout 
        title="Units" 
        description="Manage units across your buildings"
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Units' }
        ]}
      >
        <UnitsContent />
      </DashboardLayout>
    </AuthProvider>
  );
}
