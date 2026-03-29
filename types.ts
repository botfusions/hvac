
export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export enum ConnectionState {
  DISCONNECTED = 'disconnected',
  CONNECTING = 'connecting',
  CONNECTED = 'connected',
  ERROR = 'error',
}

export interface Interaction {
  id: string;
  date: string;
  type: 'call' | 'appointment' | 'inquiry' | 'web_form';
  notes: string;
  sentiment?: 'positive' | 'neutral' | 'negative';
}

export type VerificationMethod = 'SMS' | 'Email';

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string; // Helper for display
  email?: string;
  phoneNumber: string;
  address?: string;
  company?: string;
  country?: string;
  status?: 'Active' | 'Inactive';
  marketingConsent: boolean;
  smsVerified: boolean;
  interactions: Interaction[];
  createdAt: string;
  lastActive: string;
  preferredContactMethod?: 'Phone' | 'WhatsApp' | 'Email';
  serviceType?: string;
  urgency?: string;
  zipCode?: string;
  language?: Language;
}

export type Language = 'en' | 'tr' | 'es';
export type Theme = 'light' | 'dark';

export type VoiceName = 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Aoede';

export interface WhatsAppConfig {
  phoneNumber: string;
  welcomeMessage: string;
  enabled: boolean;
}

export interface SocialConfig {
  facebook: string;
  instagram: string;
  twitter: string;
  linkedin: string;
}

export interface ManagerConfig {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export interface Translations {
  [key: string]: {
    en: string;
    tr: string;
  }
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content?: string;
  date: string;
  image: string;
  slug: string;
  tags?: string[];
}
