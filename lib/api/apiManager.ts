import axios, { AxiosInstance, AxiosResponse } from 'axios';

interface CacheEntry {
  data: any;
  timestamp: number;
  ttl: number;
}

interface DataMapping {
  fieldPath: string;
  displayName: string;
  format?: 'currency' | 'percentage' | 'number' | 'text' | 'date';
  transform?: (value: any) => any;
}

export class ApiManager {
  private static instance: ApiManager;
  private axiosInstance: AxiosInstance;
  private cache: Map<string, CacheEntry> = new Map();
  private dataMappings: Map<string, DataMapping[]> = new Map();
  private refreshIntervals: Map<string, NodeJS.Timeout> = new Map();
  private subscribers: Map<string, Set<(data: any) => void>> = new Map();

  private constructor() {
    this.axiosInstance = axios.create({
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Set up cache cleanup every 5 minutes
    setInterval(() => this.cleanupCache(), 5 * 60 * 1000);
  }

  public static getInstance(): ApiManager {
    if (!ApiManager.instance) {
      ApiManager.instance = new ApiManager();
    }
    return ApiManager.instance;
  }

  // Enhanced data fetching with caching and real-time updates
  async fetchData(
    endpoint: string, 
    options: {
      ttl?: number;
      forceRefresh?: boolean;
      mapping?: DataMapping[];
      refreshInterval?: number;
    } = {}
  ): Promise<any> {
    const { ttl = 300000, forceRefresh = false, mapping, refreshInterval } = options;
    const cacheKey = this.generateCacheKey(endpoint);

    // Check cache first (unless force refresh)
    if (!forceRefresh) {
      const cached = this.getFromCache(cacheKey);
      if (cached) {
        return cached;
      }
    }

    try {
      // Fetch fresh data
      const response = await this.axiosInstance.get(endpoint);
      const data = response.data;

      // Apply data mapping if provided
      const mappedData = mapping ? this.applyDataMapping(data, mapping) : data;

      // Cache the data
      this.setCache(cacheKey, mappedData, ttl);

      // Set up real-time updates if refresh interval is specified
      if (refreshInterval && refreshInterval > 0) {
        this.setupRealTimeUpdates(endpoint, refreshInterval, mapping);
      }

      // Notify subscribers
      this.notifySubscribers(endpoint, mappedData);

      return mappedData;
    } catch (error) {
      console.error(`Error fetching data from ${endpoint}:`, error);
      
      // Return cached data if available (even if expired)
      const cached = this.getFromCache(cacheKey, true);
      if (cached) {
        console.warn(`Returning cached data for ${endpoint} due to fetch error`);
        return cached;
      }
      
      throw error;
    }
  }

  // Set up real-time updates for an endpoint
  setupRealTimeUpdates(endpoint: string, interval: number, mapping?: DataMapping[]): void {
    const cacheKey = this.generateCacheKey(endpoint);
    
    // Clear existing interval if any
    if (this.refreshIntervals.has(cacheKey)) {
      clearInterval(this.refreshIntervals.get(cacheKey)!);
    }

    // Set up new interval
    const timeoutId = setInterval(async () => {
      try {
        const response = await this.axiosInstance.get(endpoint);
        const data = response.data;
        const mappedData = mapping ? this.applyDataMapping(data, mapping) : data;
        
        // Update cache
        this.setCache(cacheKey, mappedData, 300000); // 5 minutes TTL for real-time data
        
        // Notify subscribers
        this.notifySubscribers(endpoint, mappedData);
      } catch (error) {
        console.warn(`Real-time update failed for ${endpoint}:`, error);
      }
    }, interval);

    this.refreshIntervals.set(cacheKey, timeoutId);
  }

  // Stop real-time updates for an endpoint
  stopRealTimeUpdates(endpoint: string): void {
    const cacheKey = this.generateCacheKey(endpoint);
    const timeoutId = this.refreshIntervals.get(cacheKey);
    
    if (timeoutId) {
      clearInterval(timeoutId);
      this.refreshIntervals.delete(cacheKey);
    }
  }

  // Subscribe to real-time updates
  subscribe(endpoint: string, callback: (data: any) => void): () => void {
    if (!this.subscribers.has(endpoint)) {
      this.subscribers.set(endpoint, new Set());
    }
    
    this.subscribers.get(endpoint)!.add(callback);
    
    // Return unsubscribe function
    return () => {
      const endpointSubscribers = this.subscribers.get(endpoint);
      if (endpointSubscribers) {
        endpointSubscribers.delete(callback);
        if (endpointSubscribers.size === 0) {
          this.subscribers.delete(endpoint);
        }
      }
    };
  }

  // Notify all subscribers for an endpoint
  private notifySubscribers(endpoint: string, data: any): void {
    const endpointSubscribers = this.subscribers.get(endpoint);
    if (endpointSubscribers) {
      endpointSubscribers.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Error in subscriber callback:', error);
        }
      });
    }
  }

  // Apply data mapping to transform API response
  private applyDataMapping(data: any, mapping: DataMapping[]): any {
    if (Array.isArray(data)) {
      return data.map(item => this.mapSingleItem(item, mapping));
    } else {
      return this.mapSingleItem(data, mapping);
    }
  }

  // Map a single data item according to the mapping rules
  private mapSingleItem(item: any, mapping: DataMapping[]): any {
    const mappedItem: any = {};
    
    mapping.forEach(map => {
      const value = this.getNestedValue(item, map.fieldPath);
      let transformedValue = value;
      
      // Apply transform function if provided
      if (map.transform) {
        transformedValue = map.transform(value);
      } else {
        // Apply default formatting based on format type
        transformedValue = this.formatValue(value, map.format);
      }
      
      mappedItem[map.displayName] = transformedValue;
    });
    
    return mappedItem;
  }

  // Get nested value from object using dot notation (e.g., "user.profile.name")
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : null;
    }, obj);
  }

  // Format value based on type
  private formatValue(value: any, format?: string): any {
    if (value === null || value === undefined) return 'N/A';
    
    switch (format) {
      case 'currency':
        return typeof value === 'number' ? `$${value.toFixed(2)}` : value;
      case 'percentage':
        return typeof value === 'number' ? `${value.toFixed(2)}%` : value;
      case 'number':
        return typeof value === 'number' ? value.toLocaleString() : value;
      case 'date':
        return value instanceof Date ? value.toLocaleDateString() : value;
      default:
        return value;
    }
  }

  // Cache management
  private setCache(key: string, data: any, ttl: number): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  private getFromCache(key: string, allowExpired = false): any | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    const isExpired = Date.now() - entry.timestamp > entry.ttl;
    if (isExpired && !allowExpired) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  private cleanupCache(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key);
      }
    }
  }

  private generateCacheKey(endpoint: string): string {
    return `api:${endpoint}`;
  }

  // Get cache statistics
  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }

  // Clear all cache
  clearCache(): void {
    this.cache.clear();
  }

  // Clear cache for specific endpoint
  clearCacheForEndpoint(endpoint: string): void {
    const cacheKey = this.generateCacheKey(endpoint);
    this.cache.delete(cacheKey);
  }
}