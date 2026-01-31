// Settings API structure for Accrued
import { getSupabaseClient } from '../supabase';

// Network status utility
const checkNetworkStatus = (): boolean => {
  if (typeof navigator !== 'undefined' && 'onLine' in navigator) {
    return navigator.onLine;
  }
  return true; // Assume online if we can't check
};

// Retry utility for network requests
const retryWithBackoff = async <T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> => {
  let lastError: Error;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      
      // Don't retry on authentication errors or if it's the last attempt
      if (lastError.message.includes('Authentication required') || attempt === maxRetries) {
        throw lastError;
      }
      
      // Only retry on network-related errors
      if (lastError.message.includes('Failed to fetch') || 
          lastError.message.includes('Network connectivity issue') ||
          lastError.name === 'AbortError') {
        
        const delay = baseDelay * Math.pow(2, attempt);
        console.log(`🔄 SettingsAPI: Retrying request in ${delay}ms (attempt ${attempt + 1}/${maxRetries + 1})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      
      // For other errors, don't retry
      throw lastError;
    }
  }
  
  throw lastError!;
};

export interface UserProfile {
  id: string;
  name: string;
  full_name?: string;
  email: string;
  businessName: string;
  profilePicture?: string;
  province?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomKeyword {
  id: string;
  keyword: string;
  accountCode: string;
  confidence: number;
  createdAt: string;
  updatedAt: string;
}

export interface SecuritySettings {
  lastPasswordChange: string;
  twoFactorEnabled: boolean;
  loginSessions: Array<{
    id: string;
    device: string;
    location: string;
    lastActive: string;
    current: boolean;
  }>;
}

export interface BillingInfo {
  plan: string;
  status: string;
  currentPeriodEnd: string;
  amount: number;
  currency: string;
  paymentMethod: {
    type: string;
    last4: string;
    brand: string;
  };
}

export interface NotificationSettings {
  emailTransactionSync: boolean;
  monthlyReports: boolean;
  aiUpdates: boolean;
  securityAlerts: boolean;
}

export interface KeywordExportSettings {
  customKeywords: string[];
  lastExportDate: string;
  exportFormats: string[];
}

export interface IntegrationSettings {
  quickbooks: {
    connected: boolean;
    lastSync: string;
    syncStatus: string;
  };
  xero: {
    connected: boolean;
    lastSync: string;
    syncStatus: string;
  };
  sage: {
    connected: boolean;
    lastSync: string;
    syncStatus: string;
  };
}

// API Functions

export class SettingsAPI {
  private static baseUrl = '/api/settings';

  // Helper method to get auth headers
  private static async getAuthHeaders(): Promise<Record<string, string>> {
    // Return basic headers - UI only, no backend needed
    return {
      'Content-Type': 'application/json',
    };
  }

  // Profile Management
  static async getProfile(): Promise<UserProfile> {
    // Return mock profile - UI only, no backend needed
    return {
      id: 'mock-user-id',
      name: 'Accrued User',
      full_name: 'Accrued User',
      email: 'user@accrued.com',
      businessName: 'Accrued Business',
      profilePicture: undefined,
      province: 'Ontario',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  static async updateProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    // Return mock updated profile - UI only, no backend needed
    return {
      id: 'mock-user-id',
      name: profile.name || 'Accrued User',
      full_name: profile.full_name || profile.name || 'Accrued User',
      email: profile.email || 'user@accrued.com',
      businessName: profile.businessName || 'Accrued Business',
      profilePicture: profile.profilePicture,
      province: profile.province || 'Ontario',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  static async uploadProfilePicture(file: File): Promise<string> {
    // Return mock URL - UI only, no backend needed
    return URL.createObjectURL(file);
  }

  // Custom Keywords Management
  static async getCustomKeywords(): Promise<CustomKeyword[]> {
    // Return empty array silently - UI only, no backend needed
    return [];
  }
  
  // Alternative method that passes user ID as a parameter for when auth headers don't work
  static async getCustomKeywordsWithUserId(userId: string): Promise<CustomKeyword[]> {
    // Return empty array - UI only, no backend needed
    return [];
  }

  static async addCustomKeyword(keyword: string, accountCode: string, confidence: number = 100): Promise<CustomKeyword> {
    // Return mock keyword - UI only, no backend needed
    return {
      id: `mock-${Date.now()}`,
      keyword,
      accountCode,
      confidence,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  static async updateCustomKeyword(keywordId: string, updates: Partial<Omit<CustomKeyword, 'id' | 'createdAt' | 'updatedAt'>>): Promise<CustomKeyword> {
    // Return mock updated keyword - UI only, no backend needed
    return {
      id: keywordId,
      keyword: updates.keyword || 'mock',
      accountCode: updates.accountCode || '0000',
      confidence: updates.confidence || 100,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  static async deleteCustomKeyword(keywordId: string): Promise<void> {
    // No-op - UI only, no backend needed
    return Promise.resolve();
  }

  // Security Management
  static async getSecuritySettings(): Promise<SecuritySettings> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${this.baseUrl}/security`, {
        headers,
      });
      if (!response.ok) throw new Error('Failed to fetch security settings');
      return await response.json();
    } catch (error) {
      console.error('Error fetching security settings:', error);
      // Mock data for development
      return {
        lastPasswordChange: '2024-01-15T10:00:00Z',
        twoFactorEnabled: false,
        loginSessions: [
          {
            id: 'session_1',
            device: 'MacBook Pro - Chrome',
            location: 'Vancouver, BC',
            lastActive: '2024-01-20T14:30:00Z',
            current: true,
          },
        ],
      };
    }
  }

  static async updateSecuritySettings(settings: Partial<SecuritySettings>): Promise<SecuritySettings> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${this.baseUrl}/security`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(settings),
      });
      if (!response.ok) throw new Error('Failed to update security settings');
      return await response.json();
    } catch (error) {
      console.error('Error updating security settings:', error);
      throw error;
    }
  }

  // Billing Management
  static async getBillingInfo(): Promise<BillingInfo> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${this.baseUrl}/billing`, {
        headers,
      });
      if (!response.ok) throw new Error('Failed to fetch billing info');
      return await response.json();
    } catch (error) {
      console.error('Error fetching billing info:', error);
      // Mock data for development
      return {
        plan: 'pro',
        status: 'active',
        currentPeriodEnd: '2024-02-15T10:00:00Z',
        amount: 29.00,
        currency: 'CAD',
        paymentMethod: {
          type: 'card',
          last4: '4242',
          brand: 'Visa',
        },
      };
    }
  }

  static async createBillingPortalSession(): Promise<string> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${this.baseUrl}/billing/portal`, {
        method: 'POST',
        headers,
      });
      if (!response.ok) throw new Error('Failed to create billing portal session');
      const result = await response.json();
      return result.url;
    } catch (error) {
      console.error('Error creating billing portal session:', error);
      throw error;
    }
  }

  // Notification Settings
  static async getNotificationSettings(): Promise<NotificationSettings> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${this.baseUrl}/notifications`, {
        headers,
      });
      if (!response.ok) throw new Error('Failed to fetch notification settings');
      return await response.json();
    } catch (error) {
      console.error('Error fetching notification settings:', error);
      // Mock data for development
      return {
        emailTransactionSync: true,
        monthlyReports: true,
        aiUpdates: false,
        securityAlerts: true,
      };
    }
  }

  static async updateNotificationSettings(settings: Partial<NotificationSettings>): Promise<NotificationSettings> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${this.baseUrl}/notifications`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(settings),
      });
      if (!response.ok) throw new Error('Failed to update notification settings');
      return await response.json();
    } catch (error) {
      console.error('Error updating notification settings:', error);
      throw error;
    }
  }

  // Keywords & Exports
  static async getKeywordExportSettings(): Promise<KeywordExportSettings> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${this.baseUrl}/keywords-exports`, {
        headers,
      });
      if (!response.ok) throw new Error('Failed to fetch keyword export settings');
      return await response.json();
    } catch (error) {
      console.error('Error fetching keyword export settings:', error);
      // Mock data for development
      return {
        customKeywords: ['rent', 'utilities', 'office supplies'],
        lastExportDate: '2024-01-15T10:00:00Z',
        exportFormats: ['CSV', 'PDF', 'Excel'],
      };
    }
  }

  static async updateKeywordExportSettings(settings: Partial<KeywordExportSettings>): Promise<KeywordExportSettings> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${this.baseUrl}/keywords-exports`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(settings),
      });
      if (!response.ok) throw new Error('Failed to update keyword export settings');
      return await response.json();
    } catch (error) {
      console.error('Error updating keyword export settings:', error);
      throw error;
    }
  }

  // Integration Settings
  static async getIntegrationSettings(): Promise<IntegrationSettings> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${this.baseUrl}/integrations`, {
        headers,
      });
      if (!response.ok) throw new Error('Failed to fetch integration settings');
      return await response.json();
    } catch (error) {
      console.error('Error fetching integration settings:', error);
      // Mock data for development
      return {
        quickbooks: {
          connected: false,
          lastSync: '2024-01-15T10:00:00Z',
          syncStatus: 'disconnected',
        },
        xero: {
          connected: true,
          lastSync: '2024-01-20T14:30:00Z',
          syncStatus: 'active',
        },
        sage: {
          connected: false,
          lastSync: '2024-01-15T10:00:00Z',
          syncStatus: 'disconnected',
        },
      };
    }
  }

  static async updateIntegrationSettings(settings: Partial<IntegrationSettings>): Promise<IntegrationSettings> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${this.baseUrl}/integrations`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(settings),
      });
      if (!response.ok) throw new Error('Failed to update integration settings');
      return await response.json();
    } catch (error) {
      console.error('Error updating integration settings:', error);
      throw error;
    }
  }
} 