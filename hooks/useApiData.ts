import { useState, useEffect, useCallback, useRef } from 'react';
import { ApiManager } from '@/lib/api/apiManager';

interface DataMapping {
  fieldPath: string;
  displayName: string;
  format?: 'currency' | 'percentage' | 'number' | 'text' | 'date';
  transform?: (value: any) => any;
}

interface UseApiDataOptions {
  endpoint: string;
  refreshInterval?: number;
  ttl?: number;
  mapping?: DataMapping[];
  autoRefresh?: boolean;
  onDataUpdate?: (data: any) => void;
  onError?: (error: Error) => void;
}

interface UseApiDataReturn {
  data: any;
  loading: boolean;
  error: Error | null;
  lastUpdated: Date | null;
  refresh: () => Promise<void>;
  updateMapping: (newMapping: DataMapping[]) => void;
  cacheStats: { size: number; keys: string[] };
  clearCache: () => void;
}

export function useApiData({
  endpoint,
  refreshInterval = 30000,
  ttl = 300000,
  mapping = [],
  autoRefresh = true,
  onDataUpdate,
  onError,
}: UseApiDataOptions): UseApiDataReturn {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [currentMapping, setCurrentMapping] = useState<DataMapping[]>(mapping);
  
  const apiManager = useRef(ApiManager.getInstance());
  const unsubscribeRef = useRef<(() => void) | null>(null);

  // Fetch data function
  const fetchData = useCallback(async (forceRefresh = false) => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await apiManager.current.fetchData(endpoint, {
        ttl,
        forceRefresh,
        mapping: currentMapping,
        refreshInterval: autoRefresh ? refreshInterval : undefined,
      });
      
      setData(result);
      setLastUpdated(new Date());
      onDataUpdate?.(result);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error occurred');
      setError(error);
      onError?.(error);
    } finally {
      setLoading(false);
    }
  }, [endpoint, ttl, currentMapping, refreshInterval, autoRefresh, onDataUpdate, onError]);

  // Subscribe to real-time updates
  useEffect(() => {
    if (autoRefresh && refreshInterval > 0) {
      unsubscribeRef.current = apiManager.current.subscribe(endpoint, (newData) => {
        setData(newData);
        setLastUpdated(new Date());
        onDataUpdate?.(newData);
      });
    }

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [endpoint, autoRefresh, refreshInterval, onDataUpdate]);

  // Initial data fetch
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Update mapping and refetch data
  const updateMapping = useCallback((newMapping: DataMapping[]) => {
    setCurrentMapping(newMapping);
    // Refetch data with new mapping
    setTimeout(() => fetchData(true), 100);
  }, [fetchData]);

  // Manual refresh
  const refresh = useCallback(async () => {
    await fetchData(true);
  }, [fetchData]);

  // Get cache statistics
  const cacheStats = apiManager.current.getCacheStats();

  // Clear cache
  const clearCache = useCallback(() => {
    apiManager.current.clearCacheForEndpoint(endpoint);
  }, [endpoint]);

  return {
    data,
    loading,
    error,
    lastUpdated,
    refresh,
    updateMapping,
    cacheStats,
    clearCache,
  };
}

// Hook for managing multiple API endpoints
export function useMultiApiData(endpoints: string[], options: Omit<UseApiDataOptions, 'endpoint'> = {}) {
  const [dataMap, setDataMap] = useState<Record<string, any>>({});
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});
  const [errorMap, setErrorMap] = useState<Record<string, Error | null>>({});

  useEffect(() => {
    const fetchAllData = async () => {
      const promises = endpoints.map(async (endpoint) => {
        try {
          setLoadingMap(prev => ({ ...prev, [endpoint]: true }));
          const result = await ApiManager.getInstance().fetchData(endpoint, options);
          setDataMap(prev => ({ ...prev, [endpoint]: result }));
          setErrorMap(prev => ({ ...prev, [endpoint]: null }));
        } catch (error) {
          const err = error instanceof Error ? error : new Error('Unknown error');
          setErrorMap(prev => ({ ...prev, [endpoint]: err }));
        } finally {
          setLoadingMap(prev => ({ ...prev, [endpoint]: false }));
        }
      });

      await Promise.all(promises);
    };

    fetchAllData();
  }, [endpoints, options]);

  return {
    dataMap,
    loadingMap,
    errorMap,
    isLoading: Object.values(loadingMap).some(Boolean),
    hasErrors: Object.values(errorMap).some(Boolean),
  };
}