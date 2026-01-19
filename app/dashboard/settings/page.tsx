'use client';

import { AuthProvider } from '@/lib/auth-context';
import { DashboardLayout } from '@/components/dashboard-layout';
import { SettingsContent } from '@/components/settings-content';

export default function SettingsPage() {
  return (
    <AuthProvider>
      <DashboardLayout 
        title="Settings" 
        description="Manage your profile, notifications, and security"
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Settings' }
        ]}
      >
        <SettingsContent />
      </DashboardLayout>
    </AuthProvider>
  );
}
