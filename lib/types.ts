export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  businessName: string;
  businessAddress: string;
  password: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationPreferences {
  id: string;
  // Security notifications
  passwordChangeEmail: boolean;
  passwordChangeApp: boolean;
  loginAttemptEmail: boolean;
  loginAttemptApp: boolean;
  suspiciousActivityEmail: boolean;
  suspiciousActivityApp: boolean;
  
  // Billing notifications
  billGeneratedEmail: boolean;
  billGeneratedApp: boolean;
  paymentDueEmail: boolean;
  paymentDueApp: boolean;
  paymentReceivedEmail: boolean;
  paymentReceivedApp: boolean;
  
  // General notifications
  systemUpdatesEmail: boolean;
  systemUpdatesApp: boolean;
  weeklyReportEmail: boolean;
}

export interface AppSettings {
  id: string;
  currency: string;
  currencySymbol: string;
  dateFormat: string;
  language: string;
  theme: 'light' | 'dark' | 'system';
  notificationsEnabled: boolean;
  whatsappReminders: boolean;
  smsReminders: boolean;
}

export interface Building {
  id: string;
  name: string;
  address: string;
  createdAt: string;
}

export interface Unit {
  id: string;
  buildingId: string;
  flatNumber: string;
  floor: number;
  monthlyRent: number;
  status: 'vacant' | 'booked' | 'occupied';
  tenantId?: string;
}

export interface Tenant {
  id: string;
  name: string;
  phone: string;
  nid: string;
  entryDate: string;
  unitId?: string;
}

export interface BillingSettings {
  id: string;
  month: string;
  dueDate: string;
  electricityRate: number;
  gasEnabled: boolean;
  gasAmount: number;
  gasDistribution: 'equal' | 'floor-based' | 'manual';
  waterEnabled: boolean;
  waterAmount: number;
  waterDistribution: 'equal' | 'floor-based' | 'manual';
  serviceChargeEnabled: boolean;
  serviceChargeAmount: number;
  generatorEnabled: boolean;
  generatorAmount: number;
  guardEnabled: boolean;
  guardAmount: number;
  cleanerEnabled: boolean;
  cleanerAmount: number;
}

export interface Bill {
  id: string;
  unitId: string;
  tenantId: string;
  month: string;
  rent: number;
  previousReading: number;
  currentReading: number;
  electricityUnits: number;
  electricityAmount: number;
  gasAmount: number;
  waterAmount: number;
  serviceCharge: number;
  otherCharges: number;
  otherChargesNote: string;
  advanceAdjustment: number;
  total: number;
  paidAmount: number;
  paymentStatus: 'paid' | 'partial' | 'due';
  paymentMethod?: 'cash' | 'bkash';
  paymentDate?: string;
  createdAt: string;
}
