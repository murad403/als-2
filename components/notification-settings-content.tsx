'use client';

import { useEffect, useState } from 'react';
import { 
  Bell, 
  Lock, 
  CreditCard, 
  Settings, 
  Mail, 
  Smartphone,
  CheckCircle2,
  Save 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { getNotificationPreferences, updateNotificationPreferences } from '@/lib/store';
import { NotificationPreferences } from '@/lib/types';

export function NotificationSettingsContent() {
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const prefs = getNotificationPreferences();
    setPreferences(prefs);
  }, []);

  const handleToggle = (key: keyof NotificationPreferences) => {
    if (!preferences) return;
    setPreferences({
      ...preferences,
      [key]: !preferences[key],
    });
  };

  const handleSave = () => {
    if (!preferences) return;
    const { id, ...updates } = preferences;
    updateNotificationPreferences(updates);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  if (!preferences) {
    return <div className="text-center py-8">Loading notification settings...</div>;
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Security Notifications */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg font-semibold">Security Notifications</CardTitle>
          </div>
          <CardDescription>Get alerts about account security events</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Password Change */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex-1">
                <h4 className="font-medium text-sm">Password Changed</h4>
                <p className="text-xs text-muted-foreground">Notified when your password is changed</p>
              </div>
            </div>
            <div className="flex items-center gap-6 ml-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Email</span>
                <Switch
                  checked={preferences.passwordChangeEmail}
                  onCheckedChange={() => handleToggle('passwordChangeEmail')}
                />
              </div>
              <div className="flex items-center gap-3">
                <Smartphone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">App</span>
                <Switch
                  checked={preferences.passwordChangeApp}
                  onCheckedChange={() => handleToggle('passwordChangeApp')}
                />
              </div>
            </div>
          </div>

          <Separator className="my-4" />

          {/* Login Attempts */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex-1">
                <h4 className="font-medium text-sm">Login Attempts</h4>
                <p className="text-xs text-muted-foreground">Notified about login activity to your account</p>
              </div>
            </div>
            <div className="flex items-center gap-6 ml-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Email</span>
                <Switch
                  checked={preferences.loginAttemptEmail}
                  onCheckedChange={() => handleToggle('loginAttemptEmail')}
                />
              </div>
              <div className="flex items-center gap-3">
                <Smartphone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">App</span>
                <Switch
                  checked={preferences.loginAttemptApp}
                  onCheckedChange={() => handleToggle('loginAttemptApp')}
                />
              </div>
            </div>
          </div>

          <Separator className="my-4" />

          {/* Suspicious Activity */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex-1">
                <h4 className="font-medium text-sm">Suspicious Activity</h4>
                <p className="text-xs text-muted-foreground">Alerts for unusual account behavior</p>
              </div>
            </div>
            <div className="flex items-center gap-6 ml-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Email</span>
                <Switch
                  checked={preferences.suspiciousActivityEmail}
                  onCheckedChange={() => handleToggle('suspiciousActivityEmail')}
                />
              </div>
              <div className="flex items-center gap-3">
                <Smartphone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">App</span>
                <Switch
                  checked={preferences.suspiciousActivityApp}
                  onCheckedChange={() => handleToggle('suspiciousActivityApp')}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Billing Notifications */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg font-semibold">Billing Notifications</CardTitle>
          </div>
          <CardDescription>Receive updates about billing and payments</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Bill Generated */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex-1">
                <h4 className="font-medium text-sm">Bills Generated</h4>
                <p className="text-xs text-muted-foreground">Notified when monthly bills are created</p>
              </div>
            </div>
            <div className="flex items-center gap-6 ml-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Email</span>
                <Switch
                  checked={preferences.billGeneratedEmail}
                  onCheckedChange={() => handleToggle('billGeneratedEmail')}
                />
              </div>
              <div className="flex items-center gap-3">
                <Smartphone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">App</span>
                <Switch
                  checked={preferences.billGeneratedApp}
                  onCheckedChange={() => handleToggle('billGeneratedApp')}
                />
              </div>
            </div>
          </div>

          <Separator className="my-4" />

          {/* Payment Due */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex-1">
                <h4 className="font-medium text-sm">Payment Due</h4>
                <p className="text-xs text-muted-foreground">Reminders when tenant payments are due</p>
              </div>
            </div>
            <div className="flex items-center gap-6 ml-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Email</span>
                <Switch
                  checked={preferences.paymentDueEmail}
                  onCheckedChange={() => handleToggle('paymentDueEmail')}
                />
              </div>
              <div className="flex items-center gap-3">
                <Smartphone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">App</span>
                <Switch
                  checked={preferences.paymentDueApp}
                  onCheckedChange={() => handleToggle('paymentDueApp')}
                />
              </div>
            </div>
          </div>

          <Separator className="my-4" />

          {/* Payment Received */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex-1">
                <h4 className="font-medium text-sm">Payment Received</h4>
                <p className="text-xs text-muted-foreground">Confirmations when payments are received</p>
              </div>
            </div>
            <div className="flex items-center gap-6 ml-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Email</span>
                <Switch
                  checked={preferences.paymentReceivedEmail}
                  onCheckedChange={() => handleToggle('paymentReceivedEmail')}
                />
              </div>
              <div className="flex items-center gap-3">
                <Smartphone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">App</span>
                <Switch
                  checked={preferences.paymentReceivedApp}
                  onCheckedChange={() => handleToggle('paymentReceivedApp')}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* General Notifications */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg font-semibold">General Notifications</CardTitle>
          </div>
          <CardDescription>App updates and reports</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* System Updates */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex-1">
                <h4 className="font-medium text-sm">System Updates</h4>
                <p className="text-xs text-muted-foreground">Notifications about app updates and maintenance</p>
              </div>
            </div>
            <div className="flex items-center gap-6 ml-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Email</span>
                <Switch
                  checked={preferences.systemUpdatesEmail}
                  onCheckedChange={() => handleToggle('systemUpdatesEmail')}
                />
              </div>
              <div className="flex items-center gap-3">
                <Smartphone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">App</span>
                <Switch
                  checked={preferences.systemUpdatesApp}
                  onCheckedChange={() => handleToggle('systemUpdatesApp')}
                />
              </div>
            </div>
          </div>

          <Separator className="my-4" />

          {/* Weekly Report */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex-1">
                <h4 className="font-medium text-sm">Weekly Reports</h4>
                <p className="text-xs text-muted-foreground">Summary of your property management activity</p>
              </div>
            </div>
            <div className="flex items-center gap-6 ml-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Email</span>
                <Switch
                  checked={preferences.weeklyReportEmail}
                  onCheckedChange={() => handleToggle('weeklyReportEmail')}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex items-center justify-between pt-4 border-t">
        <p className="text-sm text-muted-foreground">
          Your notification preferences will be saved automatically
        </p>
        <Button onClick={handleSave} size="lg" className="min-w-40 gap-2">
          {isSaved ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              Saved!
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save Preferences
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
