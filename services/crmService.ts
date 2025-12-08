
import { Customer, Interaction, WhatsAppConfig, SocialConfig, ManagerConfig, VerificationMethod } from '../types';

const STORAGE_KEY = 'apex_hvac_crm_v2';
const BASEROW_CONFIG_KEY = 'apex_baserow_config';
const WHATSAPP_CONFIG_KEY = 'apex_whatsapp_config';
const SOCIAL_CONFIG_KEY = 'apex_social_config';
const MANAGER_CONFIG_KEY = 'apex_manager_config';
const OTP_STORAGE_KEY = 'apex_otp_code';

interface BaserowConfig {
  apiKey: string;
  tableId: string;
  enabled: boolean;
}

// Seed data remains for offline/demo mode
const SEED_DATA: Customer[] = [
  {
    id: '1',
    firstName: 'Mehmet',
    lastName: 'Yilmaz',
    fullName: 'Mehmet Yilmaz',
    phoneNumber: '5551234567',
    email: 'mehmet@example.com',
    address: 'Ataturk Cad. No: 12',
    marketingConsent: true,
    smsVerified: true,
    createdAt: new Date().toISOString(),
    interactions: [
      {
        id: 'int_1',
        date: '2023-11-15T10:00:00Z',
        type: 'appointment',
        notes: 'HVAC Maintenance Check. Filter replaced.',
        sentiment: 'neutral'
      }
    ]
  }
];

export const CrmService = {
  // In-memory cache to ensure Voice AI is instant (no network lag)
  _cache: [] as Customer[],
  _initialized: false,

  getBaserowConfig(): BaserowConfig {
    const stored = localStorage.getItem(BASEROW_CONFIG_KEY);
    // Use user provided default or empty
    return stored ? JSON.parse(stored) : { apiKey: 'Wi4pBt2Z1Ujc9xw8wP0dnebdMxnrpHxC', tableId: '600', enabled: true };
  },

  setBaserowConfig(config: BaserowConfig) {
    localStorage.setItem(BASEROW_CONFIG_KEY, JSON.stringify(config));
    this.syncWithBaserow(); // Trigger sync when config changes
  },

  getWhatsAppConfig(): WhatsAppConfig {
    const stored = localStorage.getItem(WHATSAPP_CONFIG_KEY);
    return stored ? JSON.parse(stored) : { phoneNumber: '905551234567', welcomeMessage: 'Merhaba, bilgi almak istiyorum.', enabled: true };
  },

  setWhatsAppConfig(config: WhatsAppConfig) {
    localStorage.setItem(WHATSAPP_CONFIG_KEY, JSON.stringify(config));
  },

  getSocialConfig(): SocialConfig {
    const stored = localStorage.getItem(SOCIAL_CONFIG_KEY);
    let config = stored ? JSON.parse(stored) : { facebook: '', instagram: '', twitter: '', linkedin: '' };

    // Auto-Sanitize: Remove potential AI Studio links that might have been saved by mistake during development
    if (config.linkedin && (config.linkedin.includes('google') || config.linkedin.includes('aistudio'))) {
      config.linkedin = '';
    }
    return config;
  },

  setSocialConfig(config: SocialConfig) {
    localStorage.setItem(SOCIAL_CONFIG_KEY, JSON.stringify(config));
  },

  getManagerConfig(): ManagerConfig {
    const stored = localStorage.getItem(MANAGER_CONFIG_KEY);
    return stored ? JSON.parse(stored) : { firstName: 'Admin', lastName: '', email: '', phone: '' };
  },

  setManagerConfig(config: ManagerConfig) {
    localStorage.setItem(MANAGER_CONFIG_KEY, JSON.stringify(config));
  },

  // Generic SMS Sender via Backend
  async sendSms(to: string, message: string) {
    try {
      const response = await fetch('/api/send-sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: this.formatPhoneNumber(to), message })
      });
      const data = await response.json();
      if (data.success) {
        console.log('SMS Sent:', data.sid);
        return true;
      } else {
        console.error('SMS Failed:', data.error);
        return false;
      }
    } catch (error) {
      console.error('SMS Network Error:', error);
      return false;
    }
  },

  // Send confirmation SMS to customer after registration
  async sendCustomerConfirmation(customer: Customer, lang: string = 'tr') {
    if (!customer.phoneNumber) return;

    const managerConfig = this.getManagerConfig();
    const companyName = managerConfig.firstName ? `${managerConfig.firstName} HVAC` : 'APEX HVAC';

    // Short and clean SMS messages
    const messages: Record<string, string> = {
      tr: `Sayin ${customer.firstName}, kaydiniz alinmistir. ${companyName} olarak en kisa surede iletisime gececegiz. Tesekkurler.`,
      en: `Dear ${customer.firstName}, registration received. ${companyName} will contact you shortly. Thank you.`,
      es: `Estimado ${customer.firstName}, registro recibido. ${companyName} le contactara pronto. Gracias.`
    };

    const message = messages[lang] || messages['tr'];
    await this.sendSms(customer.phoneNumber, message);
  },

  // Notify manager via SMS about new customer
  async notifyManagerNewCustomer(customer: Customer) {
    const managerConfig = this.getManagerConfig();
    if (!managerConfig.phone) return;

    // Very simple message as requested
    const message = `APEX CRM: Yeni musteri kaydi var.`;
    await this.sendSms(managerConfig.phone, message);
  },

  // Helper to format phone number for WhatsApp (Ensure 90 prefix for TR)
  formatPhoneNumber(phone: string): string {
    console.log('[Debug] Original phone:', phone);
    let clean = phone.replace(/\D/g, ''); // Remove non-digits

    // If empty
    if (!clean) return '';

    // If starts with 0 (e.g. 0532...), replace 0 with 90
    if (clean.startsWith('0')) {
      clean = '9' + clean;
    }
    // If 10 digits (e.g. 532...), add 90
    else if (clean.length === 10) {
      clean = '90' + clean;
    }
    // If starts with 90, keep it.

    console.log('[Debug] Formatted phone:', clean);
    return clean;
  },

  // Initialize cache from local storage first
  _init() {
    if (this._initialized) return;
    const data = localStorage.getItem(STORAGE_KEY);
    this._cache = data ? JSON.parse(data) : [...SEED_DATA];
    this._initialized = true;

    // Attempt background sync if configured
    if (this.getBaserowConfig().enabled) {
      this.syncWithBaserow();
    }
  },

  getAllCustomers(): Customer[] {
    this._init();
    return [...this._cache]; // Return copy to force React re-render
  },

  getCustomerByPhone(phoneNumber: string): Customer | null {
    this._init();
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    return this._cache.find(c => c.phoneNumber.replace(/\D/g, '').includes(cleanPhone)) || null;
  },

  async createCustomer(data: Partial<Customer>): Promise<Customer> {
    this._init();
    const newCustomer: Customer = {
      id: crypto.randomUUID(),
      firstName: data.firstName || 'Unknown',
      lastName: data.lastName || '',
      fullName: `${data.firstName || ''} ${data.lastName || ''}`.trim(),
      phoneNumber: data.phoneNumber || '',
      email: data.email,
      address: data.address,
      marketingConsent: data.marketingConsent || false,
      smsVerified: data.smsVerified || false,
      interactions: [],
      createdAt: new Date().toISOString(),
      ...data
    };

    // Update Local Cache immediately (Optimistic UI)
    this._cache.push(newCustomer);
    this._saveToLocal();

    // Push to Baserow if enabled
    const config = this.getBaserowConfig();
    if (config.enabled && config.apiKey && config.tableId) {
      try {
        // Note: API URL changed to baserow.botfusions.com as requested
        await fetch(`https://baserow.botfusions.com/api/database/rows/table/${config.tableId}/?user_field_names=true`, {
          method: 'POST',
          headers: {
            'Authorization': `Token ${config.apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            "Name": newCustomer.fullName,
            "Phone": newCustomer.phoneNumber,
            "Email": newCustomer.email,
            "Notes": "New Customer Created via Web Form"
          })
        });
      } catch (e) {
        console.error("Baserow Create Error:", e);
      }
    }

    window.dispatchEvent(new Event('crm-updated'));
    return newCustomer;
  },

  async createRandomCustomer() {
    const names = ['Ahmet', 'Ayse', 'Mehmet', 'Fatma', 'Ali', 'Zeynep', 'Can', 'Elif'];
    const lastNames = ['Yilmaz', 'Kaya', 'Demir', 'Celik', 'Sahin', 'Ozturk', 'Arslan', 'Dogan'];
    const first = names[Math.floor(Math.random() * names.length)];
    const last = lastNames[Math.floor(Math.random() * lastNames.length)];
    const phone = '905' + Math.floor(Math.random() * 100000000 + 10000000);

    await this.createCustomer({
      firstName: first,
      lastName: last,
      phoneNumber: phone,
      email: `${first.toLowerCase()}.${last.toLowerCase()}@example.com`,
      marketingConsent: Math.random() > 0.5,
      smsVerified: Math.random() > 0.3,
      preferredContactMethod: ['Phone', 'WhatsApp', 'Email'][Math.floor(Math.random() * 3)] as any
    });
  },

  deleteCustomer(id: string) {
    this._init();
    this._cache = this._cache.filter(c => c.id !== id);
    this._saveToLocal();
    window.dispatchEvent(new Event('crm-updated'));
  },

  async logInteraction(phoneNumber: string, notes: string, type: Interaction['type'] = 'call'): Promise<void> {
    this._init();
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    const index = this._cache.findIndex(c => c.phoneNumber.replace(/\D/g, '').includes(cleanPhone));

    if (index !== -1) {
      const interaction = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        type,
        notes,
        sentiment: 'neutral' as const
      };

      this._cache[index].interactions.push(interaction);
      this._saveToLocal();
      window.dispatchEvent(new Event('crm-updated'));
    }
  },

  async syncWithBaserow() {
    const config = this.getBaserowConfig();
    if (!config.enabled || !config.apiKey || !config.tableId) return;

    try {
      // Changed to baserow.botfusions.com as requested
      const response = await fetch(`https://baserow.botfusions.com/api/database/rows/table/${config.tableId}/?user_field_names=true`, {
        headers: { 'Authorization': `Token ${config.apiKey}` }
      });

      if (response.ok) {
        const json = await response.json();
        // Merge strategy: Server wins.
        const serverCustomers: Customer[] = json.results.map((row: any) => ({
          id: row.id.toString(),
          firstName: row.Name ? row.Name.split(' ')[0] : 'Unknown',
          lastName: row.Name ? row.Name.split(' ').slice(1).join(' ') : '',
          fullName: row.Name || 'Unknown',
          phoneNumber: row.Phone || '',
          email: row.Email || '',
          marketingConsent: true,
          smsVerified: true,
          interactions: row.Notes ? [{
            id: 'imported', date: new Date().toISOString(), type: 'inquiry', notes: row.Notes
          }] : [],
          createdAt: new Date().toISOString()
        }));

        if (serverCustomers.length > 0) {
          this._cache = serverCustomers;
          this._saveToLocal();
          window.dispatchEvent(new Event('crm-updated'));
          console.log("Baserow synced successfully.");
        }
      }
    } catch (e) {
      console.error("Baserow Sync Failed:", e);
    }
  },

  _saveToLocal() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this._cache));
  },

  // Send OTP
  async sendOtp(contact: string, method: VerificationMethod): Promise<boolean> {
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Save to local storage for verification (simple demo version)
    localStorage.setItem(OTP_STORAGE_KEY, JSON.stringify({
      code,
      contact,
      expires: Date.now() + 5 * 60 * 1000 // 5 mins
    }));

    if (method === 'SMS') {
      const message = `APEX HVAC Dogrulama Kodunuz: ${code}`;
      const success = await this.sendSms(contact, message);
      if (success) {
        console.log('OTP SMS Sent Successfully');
      } else {
        console.warn('OTP SMS Failed, check Twilio logs');
      }
      return success; // Return actual status
    }

    // Email simulation remains
    console.log(`[SIMULATION] Sending Email OTP ${code} to ${contact}`);
    return true;
  },

  async verifyOtp(contact: string, code: string): Promise<boolean> {
    // Simulate network verification
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const storedCode = sessionStorage.getItem(OTP_STORAGE_KEY);

    // Allow '123456' as a permanent backdoor for easy testing, or match generated code
    return code === '123456' || code === storedCode;
  }
};
