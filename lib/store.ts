'use client';

import { Building, Unit, Tenant, BillingSettings, Bill, UserProfile, AppSettings, NotificationPreferences } from './types';

const STORAGE_KEYS = {
  BUILDINGS: 'als_buildings',
  UNITS: 'als_units',
  TENANTS: 'als_tenants',
  BILLING_SETTINGS: 'als_billing_settings',
  BILLS: 'als_bills',
  AUTH: 'als_auth',
  USER_PROFILE: 'als_user_profile',
  APP_SETTINGS: 'als_app_settings',
  NOTIFICATION_PREFERENCES: 'als_notification_preferences',
};

// Default credentials
const DEFAULT_USER: UserProfile = {
  id: 'default-user',
  name: 'Admin User',
  email: 'admin@als.com',
  phone: '',
  businessName: 'ALS Property Management',
  businessAddress: '',
  password: 'admin123',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// Export mock credentials for display
export const MOCK_CREDENTIALS = {
  email: DEFAULT_USER.email,
  password: DEFAULT_USER.password,
};

const DEFAULT_APP_SETTINGS: AppSettings = {
  id: 'default-settings',
  currency: 'BDT',
  currencySymbol: '৳',
  dateFormat: 'DD/MM/YYYY',
  language: 'en',
  theme: 'system',
  notificationsEnabled: true,
  whatsappReminders: true,
  smsReminders: false,
};

const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  id: 'default-notifications',
  // Security notifications - enabled by default
  passwordChangeEmail: true,
  passwordChangeApp: true,
  loginAttemptEmail: true,
  loginAttemptApp: true,
  suspiciousActivityEmail: true,
  suspiciousActivityApp: true,
  // Billing notifications - enabled by default
  billGeneratedEmail: true,
  billGeneratedApp: true,
  paymentDueEmail: true,
  paymentDueApp: true,
  paymentReceivedEmail: true,
  paymentReceivedApp: true,
  // General notifications
  systemUpdatesEmail: false,
  systemUpdatesApp: true,
  weeklyReportEmail: true,
};



// Helper functions
function getItem<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  const item = localStorage.getItem(key);
  return item ? JSON.parse(item) : defaultValue;
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

// Auth functions
export function isAuthenticated(): boolean {
  return getItem<boolean>(STORAGE_KEYS.AUTH, false);
}

export function login(email: string, password: string): boolean {
  const user = getItem<UserProfile>(STORAGE_KEYS.USER_PROFILE, DEFAULT_USER);
  if (email === user.email && password === user.password) {
    setItem(STORAGE_KEYS.AUTH, true);
    return true;
  }
  return false;
}

export function logout(): void {
  setItem(STORAGE_KEYS.AUTH, false);
}

// Building functions
export function getBuildings(): Building[] {
  return getItem<Building[]>(STORAGE_KEYS.BUILDINGS, []);
}

export function addBuilding(building: Omit<Building, 'id' | 'createdAt'>): Building {
  const buildings = getBuildings();
  const newBuilding: Building = {
    ...building,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  buildings.push(newBuilding);
  setItem(STORAGE_KEYS.BUILDINGS, buildings);
  return newBuilding;
}

export function updateBuilding(id: string, updates: Partial<Building>): Building | null {
  const buildings = getBuildings();
  const index = buildings.findIndex((b) => b.id === id);
  if (index === -1) return null;
  buildings[index] = { ...buildings[index], ...updates };
  setItem(STORAGE_KEYS.BUILDINGS, buildings);
  return buildings[index];
}

export function deleteBuilding(id: string): boolean {
  const buildings = getBuildings();
  const filtered = buildings.filter((b) => b.id !== id);
  if (filtered.length === buildings.length) return false;
  setItem(STORAGE_KEYS.BUILDINGS, filtered);
  // Also delete associated units
  const units = getUnits().filter((u) => u.buildingId !== id);
  setItem(STORAGE_KEYS.UNITS, units);
  return true;
}

// Unit functions
export function getUnits(): Unit[] {
  return getItem<Unit[]>(STORAGE_KEYS.UNITS, []);
}

export function getUnitsByBuilding(buildingId: string): Unit[] {
  return getUnits().filter((u) => u.buildingId === buildingId);
}

export function addUnit(unit: Omit<Unit, 'id'>): Unit {
  const units = getUnits();
  const newUnit: Unit = {
    ...unit,
    id: crypto.randomUUID(),
  };
  units.push(newUnit);
  setItem(STORAGE_KEYS.UNITS, units);
  return newUnit;
}

export function updateUnit(id: string, updates: Partial<Unit>): Unit | null {
  const units = getUnits();
  const index = units.findIndex((u) => u.id === id);
  if (index === -1) return null;
  units[index] = { ...units[index], ...updates };
  setItem(STORAGE_KEYS.UNITS, units);
  return units[index];
}

export function deleteUnit(id: string): boolean {
  const units = getUnits();
  const filtered = units.filter((u) => u.id !== id);
  if (filtered.length === units.length) return false;
  setItem(STORAGE_KEYS.UNITS, filtered);
  // Remove tenant from unit
  const tenants = getTenants();
  const tenantIndex = tenants.findIndex((t) => t.unitId === id);
  if (tenantIndex !== -1) {
    tenants[tenantIndex].unitId = undefined;
    setItem(STORAGE_KEYS.TENANTS, tenants);
  }
  return true;
}

export function assignTenantToUnit(tenantId: string, unitId: string): boolean {
  const units = getUnits();
  const tenants = getTenants();
  
  const unitIndex = units.findIndex((u) => u.id === unitId);
  const tenantIndex = tenants.findIndex((t) => t.id === tenantId);
  
  if (unitIndex === -1 || tenantIndex === -1) return false;
  if (units[unitIndex].status === 'occupied') return false;
  
  // Remove tenant from previous unit if any
  const prevUnitIndex = units.findIndex((u) => u.tenantId === tenantId);
  if (prevUnitIndex !== -1) {
    units[prevUnitIndex].tenantId = undefined;
    units[prevUnitIndex].status = 'vacant';
  }
  
  units[unitIndex].tenantId = tenantId;
  units[unitIndex].status = 'occupied';
  tenants[tenantIndex].unitId = unitId;
  
  setItem(STORAGE_KEYS.UNITS, units);
  setItem(STORAGE_KEYS.TENANTS, tenants);
  return true;
}

// Billing Settings functions
export function getBillingSettings(): BillingSettings | null {
  return getItem<BillingSettings | null>(STORAGE_KEYS.BILLING_SETTINGS, null);
}

export function saveBillingSettings(settings: Omit<BillingSettings, 'id'>): BillingSettings {
  const newSettings: BillingSettings = {
    ...settings,
    id: crypto.randomUUID(),
  };
  setItem(STORAGE_KEYS.BILLING_SETTINGS, newSettings);
  return newSettings;
}

// Bill functions
export function getBills(): Bill[] {
  return getItem<Bill[]>(STORAGE_KEYS.BILLS, []);
}

export function getBillsByMonth(month: string): Bill[] {
  return getBills().filter((b) => b.month === month);
}

export function addBill(bill: Omit<Bill, 'id' | 'createdAt'>): Bill {
  const bills = getBills();
  const newBill: Bill = {
    ...bill,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  bills.push(newBill);
  setItem(STORAGE_KEYS.BILLS, bills);
  return newBill;
}

export function updateBill(id: string, updates: Partial<Bill>): Bill | null {
  const bills = getBills();
  const index = bills.findIndex((b) => b.id === id);
  if (index === -1) return null;
  bills[index] = { ...bills[index], ...updates };
  // Recalculate total if needed
  if (updates.electricityAmount !== undefined || 
      updates.gasAmount !== undefined || 
      updates.waterAmount !== undefined ||
      updates.serviceCharge !== undefined ||
      updates.otherCharges !== undefined ||
      updates.advanceAdjustment !== undefined) {
    const bill = bills[index];
    bill.total = bill.rent + bill.electricityAmount + bill.gasAmount + 
                 bill.waterAmount + bill.serviceCharge + bill.otherCharges - bill.advanceAdjustment;
  }
  setItem(STORAGE_KEYS.BILLS, bills);
  return bills[index];
}

export function generateMonthlyBills(month: string, settings: BillingSettings): Bill[] {
  const units = getUnits().filter((u) => u.status === 'occupied');
  const existingBills = getBillsByMonth(month);
  const newBills: Bill[] = [];
  
  const occupiedUnitsCount = units.length;
  
  units.forEach((unit) => {
    // Skip if bill already exists
    if (existingBills.some((b) => b.unitId === unit.id)) return;
    
    const gasShare = settings.gasEnabled ? 
      (settings.gasDistribution === 'equal' ? settings.gasAmount / occupiedUnitsCount : settings.gasAmount) : 0;
    const waterShare = settings.waterEnabled ? 
      (settings.waterDistribution === 'equal' ? settings.waterAmount / occupiedUnitsCount : settings.waterAmount) : 0;
    const serviceCharge = settings.serviceChargeEnabled ? settings.serviceChargeAmount : 0;
    const otherCharges = 
      (settings.generatorEnabled ? settings.generatorAmount : 0) +
      (settings.guardEnabled ? settings.guardAmount : 0) +
      (settings.cleanerEnabled ? settings.cleanerAmount : 0);
    
    const bill: Omit<Bill, 'id' | 'createdAt'> = {
      unitId: unit.id,
      tenantId: unit.tenantId || '',
      month,
      rent: unit.monthlyRent,
      previousReading: 0,
      currentReading: 0,
      electricityUnits: 0,
      electricityAmount: 0,
      gasAmount: Math.round(gasShare),
      waterAmount: Math.round(waterShare),
      serviceCharge,
      otherCharges,
      otherChargesNote: '',
      advanceAdjustment: 0,
      total: unit.monthlyRent + Math.round(gasShare) + Math.round(waterShare) + serviceCharge + otherCharges,
      paidAmount: 0,
      paymentStatus: 'due',
    };
    
    newBills.push(addBill(bill));
  });
  
  return newBills;
}

// Initialize with sample data if empty
export function initializeSampleData(): void {
  if (getBuildings().length > 0) return;
  
  // Add sample buildings
  const building1 = addBuilding({ name: 'Green Valley Apartments', address: '123 Main Street, Dhaka' });
  const building2 = addBuilding({ name: 'Sunrise Tower', address: '456 Park Road, Dhaka' });
  
  // Add sample units
  addUnit({ buildingId: building1.id, flatNumber: 'A-101', floor: 1, monthlyRent: 15000, status: 'vacant' });
  addUnit({ buildingId: building1.id, flatNumber: 'A-102', floor: 1, monthlyRent: 15000, status: 'vacant' });
  addUnit({ buildingId: building1.id, flatNumber: 'A-201', floor: 2, monthlyRent: 16000, status: 'vacant' });
  addUnit({ buildingId: building2.id, flatNumber: 'B-101', floor: 1, monthlyRent: 18000, status: 'vacant' });
  addUnit({ buildingId: building2.id, flatNumber: 'B-201', floor: 2, monthlyRent: 20000, status: 'vacant' });
}

// User Profile functions
export function getUserProfile(): UserProfile {
  return getItem<UserProfile>(STORAGE_KEYS.USER_PROFILE, DEFAULT_USER);
}

export function updateUserProfile(updates: Partial<Omit<UserProfile, 'id' | 'createdAt'>>): UserProfile {
  const current = getUserProfile();
  const updated: UserProfile = {
    ...current,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  setItem(STORAGE_KEYS.USER_PROFILE, updated);
  return updated;
}

export function changePassword(currentPassword: string, newPassword: string): { success: boolean; error?: string } {
  const user = getUserProfile();
  if (user.password !== currentPassword) {
    return { success: false, error: 'Current password is incorrect' };
  }
  if (newPassword.length < 6) {
    return { success: false, error: 'New password must be at least 6 characters' };
  }
  updateUserProfile({ password: newPassword });
  return { success: true };
}

// App Settings functions
export function getAppSettings(): AppSettings {
  return getItem<AppSettings>(STORAGE_KEYS.APP_SETTINGS, DEFAULT_APP_SETTINGS);
}

export function updateAppSettings(updates: Partial<Omit<AppSettings, 'id'>>): AppSettings {
  const current = getAppSettings();
  const updated: AppSettings = {
    ...current,
    ...updates,
  };
  setItem(STORAGE_KEYS.APP_SETTINGS, updated);
  return updated;
}

// Tenant functions
export function getTenants(): Tenant[] {
  return getItem<Tenant[]>(STORAGE_KEYS.TENANTS, []);
}

export function addTenant(tenant: Omit<Tenant, 'id'>): Tenant {
  const tenants = getTenants();
  const newTenant: Tenant = {
    ...tenant,
    id: crypto.randomUUID(),
  };
  tenants.push(newTenant);
  setItem(STORAGE_KEYS.TENANTS, tenants);
  return newTenant;
}

export function updateTenant(id: string, updates: Partial<Tenant>): Tenant | null {
  const tenants = getTenants();
  const index = tenants.findIndex((t) => t.id === id);
  if (index === -1) return null;
  tenants[index] = { ...tenants[index], ...updates };
  setItem(STORAGE_KEYS.TENANTS, tenants);
  return tenants[index];
}

export function deleteTenant(id: string): boolean {
  const tenants = getTenants();
  const filtered = tenants.filter((t) => t.id !== id);
  if (filtered.length === tenants.length) return false;
  setItem(STORAGE_KEYS.TENANTS, filtered);
  // Remove tenant from unit
  const units = getUnits();
  const unitIndex = units.findIndex((u) => u.tenantId === id);
  if (unitIndex !== -1) {
    units[unitIndex].tenantId = undefined;
    units[unitIndex].status = 'vacant';
    setItem(STORAGE_KEYS.UNITS, units);
  }
  return true;
}

// Notification Preferences functions
export function getNotificationPreferences(): NotificationPreferences {
  return getItem<NotificationPreferences>(STORAGE_KEYS.NOTIFICATION_PREFERENCES, DEFAULT_NOTIFICATION_PREFERENCES);
}

export function updateNotificationPreferences(updates: Partial<Omit<NotificationPreferences, 'id'>>): NotificationPreferences {
  const current = getNotificationPreferences();
  const updated: NotificationPreferences = {
    ...current,
    ...updates,
  };
  setItem(STORAGE_KEYS.NOTIFICATION_PREFERENCES, updated);
  return updated;
}
