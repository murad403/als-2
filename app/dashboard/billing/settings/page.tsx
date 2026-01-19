'use client';

import { AuthProvider } from '@/lib/auth-context';
import { DashboardLayout } from '@/components/dashboard-layout';
import { BillingSettingsContent } from '@/components/billing-settings-content';

export default function BillingSettingsPage() {
  return (
    <AuthProvider>
      <DashboardLayout title="Rates & Charges" description="Configure monthly billing parameters and utility charges">
        <BillingSettingsContent />
      </DashboardLayout>
    </AuthProvider>
  );
}
