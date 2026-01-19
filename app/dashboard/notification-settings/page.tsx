import { AuthProvider } from '@/lib/auth-context';
import { DashboardLayout } from '@/components/dashboard-layout';
import { NotificationSettingsContent } from '@/components/notification-settings-content';

export default function NotificationSettingsPage() {
  return (
    <AuthProvider>
      <DashboardLayout title="Notification Settings" description="Manage your notification preferences for security, billing, and system updates">
        <NotificationSettingsContent />
      </DashboardLayout>
    </AuthProvider>
  );
}
