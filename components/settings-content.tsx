'use client';

import { useEffect, useState } from 'react';
import { Save, Settings, User, Building2, Phone, Mail, CheckCircle2, Lock, Eye, EyeOff, AlertCircle, Bell, CreditCard, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { getUserProfile, updateUserProfile, getAppSettings, updateAppSettings, changePassword, getNotificationPreferences, updateNotificationPreferences } from '@/lib/store';
import { UserProfile, AppSettings, NotificationPreferences } from '@/lib/types';

export function SettingsContent() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [appSettings, setAppSettings] = useState<AppSettings | null>(null);
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const profile = getUserProfile();
    const settings = getAppSettings();
    const prefs = getNotificationPreferences();
    setUserProfile(profile);
    setAppSettings(settings);
    setPreferences(prefs);
  }, []);

  const handleSaveProfile = () => {
    if (userProfile) {
      const { id, createdAt, password, ...updates } = userProfile;
      updateUserProfile(updates);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    }
  };

  const handleSaveAppSettings = () => {
    if (appSettings) {
      const { id, ...updates } = appSettings;
      updateAppSettings(updates);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    }
  };

  const handleToggleNotification = (key: keyof NotificationPreferences) => {
    if (!preferences) return;
    setPreferences({
      ...preferences,
      [key]: !preferences[key],
    });
  };

  const handleSaveNotifications = () => {
    if (!preferences) return;
    const { id, ...updates } = preferences;
    updateNotificationPreferences(updates);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleChangePassword = () => {
    setPasswordError(null);
    setPasswordSuccess(false);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('All password fields are required');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match');
      return;
    }

    const result = changePassword(currentPassword, newPassword);
    if (result.success) {
      setPasswordSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowPasswordForm(false);
      setTimeout(() => setPasswordSuccess(false), 3000);
    } else {
      setPasswordError(result.error || 'Failed to change password');
    }
  };

  if (!userProfile || !appSettings || !preferences) {
    return <div className="text-center py-8">Loading settings...</div>;
  }

  return (
    <div className="space-y-4 sm:space-y-6 w-full max-w-4xl mx-auto px-0 sm:px-4">
      {/* Header Card */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
        <CardHeader className="pb-3 sm:pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-primary/10 flex-shrink-0">
              <Settings className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg sm:text-xl">Settings</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Manage your profile, notifications, and security preferences
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Tabs Container */}
      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-auto p-1">
          <TabsTrigger value="profile" className="gap-1 sm:gap-2 px-2 sm:px-4 py-2 sm:py-2 text-xs sm:text-sm">
            <User className="h-4 w-4 flex-shrink-0" />
            <span className="hidden sm:inline">Profile</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-1 sm:gap-2 px-2 sm:px-4 py-2 sm:py-2 text-xs sm:text-sm">
            <Bell className="h-4 w-4 flex-shrink-0" />
            <span className="hidden sm:inline">Notifications</span>
          </TabsTrigger>
          <TabsTrigger value="password" className="gap-1 sm:gap-2 px-2 sm:px-4 py-2 sm:py-2 text-xs sm:text-sm">
            <Lock className="h-4 w-4 flex-shrink-0" />
            <span className="hidden sm:inline">Password</span>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="profile" className="mt-4 sm:mt-6">
          {/* Profile Settings */}
          <Card>
            <CardHeader className="pb-3 sm:pb-4">
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary flex-shrink-0" />
                <CardTitle className="text-base font-medium">Profile Information</CardTitle>
              </div>
              <CardDescription className="text-xs sm:text-sm">Update your personal and business details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6">
              <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-medium">
                    Full Name
                  </Label>
                  <Input
                    id="name"
                    value={userProfile.name}
                    onChange={(e) => setUserProfile({ ...userProfile, name: e.target.value })}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email Address
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={userProfile.email}
                    onChange={(e) => setUserProfile({ ...userProfile, email: e.target.value })}
                    className="h-11"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Phone Number
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={userProfile.phone}
                  onChange={(e) => setUserProfile({ ...userProfile, phone: e.target.value })}
                  className="h-11"
                  placeholder="+880..."
                />
              </div>

              <div className="pt-2 border-t">
                <div className="text-xs sm:text-sm font-medium text-muted-foreground mb-4">Business Details</div>
                <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="businessName" className="text-sm font-medium flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      Business Name
                    </Label>
                    <Input
                      id="businessName"
                      value={userProfile.businessName}
                      onChange={(e) => setUserProfile({ ...userProfile, businessName: e.target.value })}
                      className="h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="businessAddress" className="text-sm font-medium">
                      Business Address
                    </Label>
                    <Input
                      id="businessAddress"
                      value={userProfile.businessAddress}
                      onChange={(e) => setUserProfile({ ...userProfile, businessAddress: e.target.value })}
                      className="h-11"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button onClick={handleSaveProfile} className="w-full sm:w-auto gap-2">
                  {isSaved ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Saved!
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Profile
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="notifications" className="mt-4 sm:mt-6">
          {/* Notifications Settings */}
          <Card>
            <CardHeader className="pb-3 sm:pb-4">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-primary flex-shrink-0" />
                <CardTitle className="text-base font-medium">Notifications</CardTitle>
              </div>
              <CardDescription className="text-xs sm:text-sm">Manage your notification preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6">
              {/* Notification Preferences */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={preferences.emailNotifications}
                    onCheckedChange={() => handleToggleNotification('emailNotifications')}
                  />
                  <Label htmlFor="emailNotifications" className="text-sm font-medium">
                    Email Notifications
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={preferences.smsNotifications}
                    onCheckedChange={() => handleToggleNotification('smsNotifications')}
                  />
                  <Label htmlFor="smsNotifications" className="text-sm font-medium">
                    SMS Notifications
                  </Label>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button onClick={handleSaveNotifications} className="w-full sm:w-auto gap-2">
                  {isSaved ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Saved!
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Notifications
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="password" className="mt-4 sm:mt-6">
          {/* Security Settings - Password Change */}
          <Card>
            <CardHeader className="pb-3 sm:pb-4">
              <div className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-primary flex-shrink-0" />
                <CardTitle className="text-base font-medium">Security</CardTitle>
              </div>
              <CardDescription className="text-xs sm:text-sm">Manage your account security settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6">
              {passwordSuccess && (
                <Alert className="bg-green-50 border-green-200 text-green-800">
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>Password changed successfully!</AlertDescription>
                </Alert>
              )}

              {!showPasswordForm ? (
                <Button 
                  variant="outline" 
                  onClick={() => setShowPasswordForm(true)}
                  className="gap-2"
                >
                  <Lock className="h-4 w-4" />
                  Change Password
                </Button>
              ) : (
                <div className="space-y-3 sm:space-y-4 p-3 sm:p-4 rounded-lg border bg-accent/30">
                  {passwordError && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{passwordError}</AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="currentPassword" className="text-sm font-medium">
                      Current Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="currentPassword"
                        type={showCurrentPassword ? 'text' : 'password'}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Enter current password"
                        className="h-11 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="newPassword" className="text-sm font-medium">
                      New Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="newPassword"
                        type={showNewPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password (min 6 characters)"
                        className="h-11 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-sm font-medium">
                      Confirm New Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm new password"
                        className="h-11 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-2 sm:gap-3 pt-2 flex-col sm:flex-row">
                    <Button 
                      onClick={handleChangePassword}
                      className="gap-2 w-full sm:w-auto"
                    >
                      <Lock className="h-4 w-4" />
                      Update Password
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => {
                        setShowPasswordForm(false);
                        setCurrentPassword('');
                        setNewPassword('');
                        setConfirmPassword('');
                        setPasswordError(null);
                      }}
                      className="w-full sm:w-auto"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Old Application Settings - Kept hidden for backwards compatibility */}
      {/* These settings are now integrated into the profile tab */}
      <Card className="hidden" style={{display: 'none'}}>
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-medium">Application Settings</CardTitle>
          <CardDescription>Configure your application preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="language" className="text-sm font-medium">
                Language
              </Label>
              <Select
                value={appSettings.language}
                onValueChange={(value) => setAppSettings({ ...appSettings, language: value })}
              >
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="bn">Bengali</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="theme" className="text-sm font-medium">
                Theme
              </Label>
              <Select
                value={appSettings.theme}
                onValueChange={(value) => setAppSettings({ ...appSettings, theme: value as 'light' | 'dark' | 'system' })}
              >
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency" className="text-sm font-medium">
                Currency
              </Label>
              <Select
                value={appSettings.currency}
                onValueChange={(value) => setAppSettings({ ...appSettings, currency: value })}
              >
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BDT">BDT (Bengali Taka)</SelectItem>
                  <SelectItem value="USD">USD (US Dollar)</SelectItem>
                  <SelectItem value="INR">INR (Indian Rupee)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dateFormat" className="text-sm font-medium">
                Date Format
              </Label>
              <Select
                value={appSettings.dateFormat}
                onValueChange={(value) => setAppSettings({ ...appSettings, dateFormat: value })}
              >
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                  <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                  <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button onClick={handleSaveAppSettings} size="lg" className="min-w-40 gap-2">
              {isSaved ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Saved!
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Settings
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
