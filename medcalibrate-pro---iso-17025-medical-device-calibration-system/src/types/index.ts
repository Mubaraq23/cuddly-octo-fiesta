export type UserRole = 'ADMIN' | 'TECHNICIAN' | 'SUPERVISOR' | 'QUALITY_MANAGER' | 'CUSTOMER';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  signatureUrl?: string;
  lastLogin?: any;
}

export interface Customer {
  id: string;
  name: string;
  address: string;
  contactPerson: string;
  email: string;
  phone: string;
}

export interface MedicalDevice {
  id: string;
  name: string;
  manufacturer: string;
  model: string;
  serialNumber: string;
  customerId: string;
  deviceType: string;
  specifications?: any;
}

export interface CalibrationPoint {
  setting: number;
  reading1: number;
  reading2: number;
  reading3: number;
  mean?: number;
  error?: number;
  correction?: number;
  stdDev?: number;
  uncertainty?: number;
}

export interface CalibrationRecord {
  id: string;
  workOrderId: string;
  deviceId: string;
  technicianId: string;
  status: 'DRAFT' | 'REVIEW' | 'APPROVED';
  temp: number;
  humidity: number;
  measurements: CalibrationPoint[];
  standardsUsed: string[];
  calculatedResults?: {
    combinedUncertainty: number;
    expandedUncertainty: number;
    coverageFactor: number;
  };
  createdAt: any;
}

export interface WorkOrder {
  id: string;
  customerId: string;
  deviceId: string;
  technicianId: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  scheduledDate: any;
  createdAt: any;
}
