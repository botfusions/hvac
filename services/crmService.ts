import {
  Customer,
  Interaction,
  WhatsAppConfig,
  SocialConfig,
  ManagerConfig,
  VerificationMethod,
} from "../types";
import { supabase } from "./supabaseClient";

const STORAGE_KEY = "regautoai_hvac_crm_v2";
const WHATSAPP_CONFIG_KEY = "regautoai_whatsapp_config";
const SOCIAL_CONFIG_KEY = "regautoai_social_config";
const MANAGER_CONFIG_KEY = "regautoai_manager_config";

export const CrmService = {
  getWhatsAppConfig(): WhatsAppConfig {
    const stored = localStorage.getItem(WHATSAPP_CONFIG_KEY);
    return stored
      ? JSON.parse(stored)
      : {
          phoneNumber: "905551234567",
          welcomeMessage: "Merhaba, bilgi almak istiyorum.",
          enabled: true,
        };
  },

  setWhatsAppConfig(config: WhatsAppConfig) {
    localStorage.setItem(WHATSAPP_CONFIG_KEY, JSON.stringify(config));
  },

  getSocialConfig(): SocialConfig {
    const stored = localStorage.getItem(SOCIAL_CONFIG_KEY);
    let config = stored
      ? JSON.parse(stored)
      : { facebook: "", instagram: "", twitter: "", linkedin: "" };
    return config;
  },

  setSocialConfig(config: SocialConfig) {
    localStorage.setItem(SOCIAL_CONFIG_KEY, JSON.stringify(config));
  },

  getManagerConfig(): ManagerConfig {
    const stored = localStorage.getItem(MANAGER_CONFIG_KEY);
    return stored
      ? JSON.parse(stored)
      : { firstName: "Admin", lastName: "", email: "", phone: "" };
  },

  setManagerConfig(config: ManagerConfig) {
    localStorage.setItem(MANAGER_CONFIG_KEY, JSON.stringify(config));
  },

  // Helper to format phone number for WhatsApp
  formatPhoneNumber(phone: string): string {
    let clean = phone.replace(/\D/g, "");
    if (!clean) return "";
    if (clean.startsWith("0")) {
      clean = "9" + clean;
    } else if (clean.length === 10) {
      clean = "90" + clean;
    }
    return clean;
  },

  // Mock implementation for backward compatibility / offline viewing
  async getAllCustomers(): Promise<Customer[]> {
    try {
      const { data, error } = await supabase.from("hvc_customers").select("*");
      if (error) throw error;

      // Map back to local types
      return (data || []).map((row) => ({
        id: row.id,
        firstName: row.first_name || "",
        lastName: row.last_name || "",
        fullName: `${row.first_name || ""} ${row.last_name || ""}`.trim(),
        phoneNumber: row.phone_number || "",
        email: row.email,
        serviceType: row.service_type,
        urgency: row.urgency,
        zipCode: row.zip_code,
        marketingConsent: row.marketing_consent || false,
        smsVerified: row.sms_verified || false,
        interactions: [],
        createdAt: row.created_at,
        lastActive: row.last_active || row.created_at,
      }));
    } catch (e) {
      console.error("Supabase Get Error:", e);
      return [];
    }
  },

  async createCustomer(data: Partial<Customer>): Promise<Customer> {
    const newCustomer: Customer = {
      id: crypto.randomUUID(),
      firstName: data.firstName || "Unknown",
      lastName: data.lastName || "",
      fullName: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
      phoneNumber: data.phoneNumber || "",
      email: data.email,
      address: data.address,
      serviceType: data.serviceType,
      urgency: data.urgency,
      zipCode: data.zipCode,
      marketingConsent: data.marketingConsent || false,
      smsVerified: data.smsVerified || false,
      interactions: [],
      createdAt: new Date().toISOString(),
      lastActive: new Date().toISOString(),
      ...data,
    };

    try {
      const { error } = await supabase.from("hvc_customers").insert({
        id: newCustomer.id,
        first_name: newCustomer.firstName,
        last_name: newCustomer.lastName,
        phone_number: newCustomer.phoneNumber,
        email: newCustomer.email,
        service_type: newCustomer.serviceType,
        urgency: newCustomer.urgency,
        zip_code: newCustomer.zipCode,
        marketing_consent: newCustomer.marketingConsent,
        sms_verified: newCustomer.smsVerified,
        last_active: new Date().toISOString(),
      });

      if (error) {
        console.error("Supabase Create Error:", error);
      }
    } catch (e) {
      console.error("Database connection failed:", e);
    }

    // Attempt local trigger to refresh UI if needed
    window.dispatchEvent(new Event("crm-updated"));
    return newCustomer;
  },

  async logInteraction(
    phoneNumber: string,
    notes: string,
    type: Interaction["type"] = "call",
  ): Promise<void> {
    try {
      // Update last_active in Supabase
      const { error } = await supabase
        .from("hvc_customers")
        .update({ last_active: new Date().toISOString() })
        .eq("phone_number", phoneNumber);

      if (error) console.error("Update last_active error:", error);

      console.log("Interaction logged", { phoneNumber, notes, type });
    } catch (e) {
      console.error("Failed to log interaction:", e);
    }
  },

  async sendCustomerConfirmation(
    customer: Partial<Customer>,
    lang?: string,
  ): Promise<void> {
    console.log("Sending customer confirmation...", customer, lang);
    // Future: implement email/SMS sending logic here
  },

  async notifyManagerNewCustomer(customer: Partial<Customer>): Promise<void> {
    console.log("Notifying manager about new customer...", customer);
    // Future: implement email/SMS notification logic to manager
  },

  getBaserowConfig(): any {
    return { enabled: false, url: "", token: "", tableId: "" };
  },

  setBaserowConfig(config: any): void {
    console.log("Mock setBaserowConfig", config);
  },

  async deleteCustomer(id: string): Promise<boolean> {
    console.log("Mock deleteCustomer", id);
    try {
      const { error } = await supabase
        .from("hvc_customers")
        .delete()
        .eq("id", id);
      return !error;
    } catch {
      return false;
    }
  },

  async getCustomerByPhone(phone: string): Promise<Customer | undefined> {
    console.log("Fetching customer by phone", phone);
    try {
      const { data, error } = await supabase
        .from("hvc_customers")
        .select("*")
        .eq("phone_number", phone)
        .single();

      if (error || !data) return undefined;

      return {
        id: data.id,
        firstName: data.first_name || "",
        lastName: data.last_name || "",
        fullName: `${data.first_name || ""} ${data.last_name || ""}`.trim(),
        phoneNumber: data.phone_number || "",
        email: data.email,
        serviceType: data.service_type,
        urgency: data.urgency,
        zipCode: data.zip_code,
        marketingConsent: data.marketing_consent || false,
        smsVerified: data.sms_verified || false,
        interactions: [],
        createdAt: data.created_at,
        lastActive: data.last_active || data.created_at,
      } as Customer;
    } catch (e) {
      console.error("Supabase Lookup Error:", e);
      return undefined;
    }
  },
};
