'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Trash2, RefreshCw, Database, Clock, HardDrive } from 'lucide-react';
import { ApiManager } from '@/lib/api/apiManager';

interface CacheStats {
  size: number;
  keys: string[];
}

export function CacheManager() {
  const [cacheStats, setCacheStats] = useState<CacheStats>({ size: 0, keys: [] });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const apiManager = ApiManager.getInstance();

  const refreshStats = () => {
    setCacheStats(apiManager.getCacheStats());
  };

  const clearAllCache = () => {
    apiManager.clearCache();
    refreshStats();
  };

  const clearEndpointCache = (endpoint: string) => {
    apiManager.clearCacheForEndpoint(endpoint);
    refreshStats();
  };

  useEffect(() => {
    refreshStats();
    
    // Refresh stats every 5 seconds
    const interval = setInterval(refreshStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const formatEndpoint = (key: string) => {
    return key.replace('api:', '');
  };

  const getCacheAge = (key: string) => {
    // This would need to be implemented in the ApiManager to track individual cache ages
    return 'Unknown';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <HardDrive className="h-5 w-5" />
          <h3 className="text-lg font-medium">Cache Management</h3>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={refreshStats}
            disabled={isRefreshing}
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={clearAllCache}
            className="text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" />
            Clear All
          </Button>
        </div>
      </div>

      {/* Cache Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center space-x-2">
              <Database className="h-4 w-4" />
              <span>Total Cached Items</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cacheStats.size}</div>
            <p className="text-xs text-gray-500">API responses</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center space-x-2">
              <Clock className="h-4 w-4" />
              <span>Cache Status</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <Badge variant={cacheStats.size > 0 ? 'default' : 'secondary'}>
                {cacheStats.size > 0 ? 'Active' : 'Empty'}
              </Badge>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {cacheStats.size > 0 ? 'Data is being cached' : 'No cached data'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center space-x-2">
              <HardDrive className="h-4 w-4" />
              <span>Memory Usage</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {cacheStats.size > 0 ? '~' + Math.round(cacheStats.size * 0.1) + 'MB' : '0MB'}
            </div>
            <p className="text-xs text-gray-500">Estimated</p>
          </CardContent>
        </Card>
      </div>

      {/* Cache Entries */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Cached Endpoints</CardTitle>
        </CardHeader>
        <CardContent>
          {cacheStats.keys.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Database className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No cached data</p>
              <p className="text-xs">API responses will be cached as you use the dashboard</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cacheStats.keys.map((key) => (
                <div
                  key={key}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center space-x-3">
                    <Database className="h-4 w-4 text-blue-500" />
                    <div>
                      <div className="font-mono text-sm">{formatEndpoint(key)}</div>
                      <div className="text-xs text-gray-500">
                        Cached: {getCacheAge(key)}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => clearEndpointCache(formatEndpoint(key))}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Cache Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Cache Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Default TTL:</span>
              <Badge variant="outline">5 minutes</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Real-time updates:</span>
              <Badge variant="outline">Enabled</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Auto-cleanup:</span>
              <Badge variant="outline">Every 5 minutes</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Fallback to cache:</span>
              <Badge variant="outline">On API errors</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
