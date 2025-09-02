import React, { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, TrendingUpIcon, TrendingDownIcon, DollarSign, BarChart3, Building2, RefreshCw, Clock } from 'lucide-react';
import { financialApi } from '@/lib/api/financialApi';
import { useApiData } from '@/hooks/useApiData';
import { DataMapping } from '@/lib/types/dashboard';

interface FinanceCardProps {
  type: 'watchlist' | 'gainers' | 'performance' | 'financial';
  apiUrl: string;
  config: any;
}

export function FinanceCard({ type, apiUrl, config }: FinanceCardProps) {
  // Use enhanced API data handling with real-time updates and data mapping
  const { data, loading, error, lastUpdated, refresh, cacheStats } = useApiData({
    endpoint: apiUrl,
    refreshInterval: config.refreshInterval || 30000,
    mapping: config.fields || [],
    autoRefresh: true,
    onDataUpdate: (newData) => {
      // Handle any additional data processing if needed
    },
    onError: (err) => {
      console.error('FinanceCard API error:', err);
    },
  });

  // Fallback to mock data if API fails
  useEffect(() => {
    if (!data && !loading && !error) {
      // This will be handled by the useApiData hook
    }
  }, [data, loading, error]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-32 text-red-500 text-center p-4">
        <div>
          <div className="text-sm font-medium">Error loading data</div>
          <div className="text-xs text-gray-500">{error}</div>
        </div>
      </div>
    );
  }

  const renderWatchlist = () => (
    <div className="space-y-3">
      {Array.isArray(data) ? data.slice(0, config.maxItems || 5).map((stock: any) => (
        <div key={stock.symbol} className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
          <div>
            <div className="font-medium">{stock.symbol}</div>
            <div className="text-xs text-gray-500">{stock.companyName}</div>
          </div>
          <div className="text-right">
            <div className="font-semibold">${stock.currentPrice?.toFixed(2)}</div>
            <div className={`text-sm ${stock.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {stock.change >= 0 ? '+' : ''}{stock.change?.toFixed(2)} ({stock.changePercent?.toFixed(2)}%)
            </div>
          </div>
        </div>
      )) : (
        <div className="text-center text-gray-500 py-4">No watchlist data available</div>
      )}
    </div>
  );

  const renderGainers = () => (
    <div className="space-y-3">
      {Array.isArray(data) ? data.slice(0, config.maxItems || 5).map((stock: any) => (
        <div key={stock.symbol} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <TrendingUp className="h-5 w-5 text-green-600" />
            <div>
              <div className="font-medium">{stock.symbol}</div>
              <div className="text-xs text-gray-600">{stock.companyName}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-green-600 font-semibold">+{stock.changePercent?.toFixed(2)}%</div>
            <div className="text-sm text-gray-600">${stock.currentPrice?.toFixed(2)}</div>
          </div>
        </div>
      )) : (
        <div className="text-center text-gray-500 py-4">No gainers data available</div>
      )}
    </div>
  );

  const renderPerformance = () => (
    <div className="space-y-4">
      <div className="text-center">
        <div className="text-2xl font-bold">{data?.symbol || 'N/A'}</div>
        <div className="text-sm text-gray-500">{data?.companyName || 'Company Name'}</div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <div className="text-lg font-semibold text-blue-600">${data?.currentPrice?.toFixed(2) || '0.00'}</div>
          <div className="text-xs text-gray-500">Current Price</div>
        </div>
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className={`text-lg font-semibold ${data?.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {data?.change >= 0 ? '+' : ''}{data?.change?.toFixed(2) || '0.00'}
          </div>
          <div className="text-xs text-gray-500">Change</div>
        </div>
      </div>
      
      <div className="grid grid-cols-3 gap-2 text-xs">
        <div className="text-center">
          <div className="font-medium">YTD</div>
          <div className={`${data?.yearToDate >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {data?.yearToDate >= 0 ? '+' : ''}{data?.yearToDate?.toFixed(1) || '0.0'}%
          </div>
        </div>
        <div className="text-center">
          <div className="font-medium">MTD</div>
          <div className={`${data?.monthToDate >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {data?.monthToDate >= 0 ? '+' : ''}{data?.monthToDate?.toFixed(1) || '0.0'}%
          </div>
        </div>
        <div className="text-center">
          <div className="font-medium">WTD</div>
          <div className={`${data?.weekToDate >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {data?.weekToDate >= 0 ? '+' : ''}{data?.weekToDate?.toFixed(1) || '0.0'}%
          </div>
        </div>
      </div>
    </div>
  );

  const renderFinancial = () => (
    <div className="space-y-4">
      <div className="text-center">
        <div className="text-xl font-bold">{data?.symbol || 'N/A'}</div>
        <div className="text-sm text-gray-500">{data?.companyName || 'Company Name'}</div>
      </div>
      
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="p-2 bg-gray-50 rounded">
          <div className="text-gray-600">Market Cap</div>
          <div className="font-medium">${(data?.marketCap / 1000000000)?.toFixed(1)}B</div>
        </div>
        <div className="p-2 bg-gray-50 rounded">
          <div className="text-gray-600">P/E Ratio</div>
          <div className="font-medium">{data?.pe?.toFixed(1) || 'N/A'}</div>
        </div>
        <div className="p-2 bg-gray-50 rounded">
          <div className="text-gray-600">P/B Ratio</div>
          <div className="font-medium">{data?.priceToBook || 'N/A'}</div>
        </div>
        <div className="p-2 bg-gray-50 rounded">
          <div className="text-gray-600">ROE</div>
          <div className="font-medium">{data?.returnOnEquity || 'N/A'}%</div>
        </div>
      </div>
      
      <div className="text-xs text-gray-500 text-center">
        <div>Revenue Growth: {data?.revenueGrowth || 'N/A'}%</div>
        <div>Earnings Growth: {data?.earningsGrowth || 'N/A'}%</div>
      </div>
    </div>
  );

  return (
    <div className="p-4">
      {/* Status Bar */}
      <div className="flex items-center justify-between text-xs text-gray-500 mb-3 pb-2 border-b">
        <div className="flex items-center space-x-2">
          <Clock className="h-3 w-3" />
          <span>
            {lastUpdated ? `Updated: ${lastUpdated.toLocaleTimeString()}` : 'Never updated'}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={refresh}
            className="p-1 hover:bg-gray-100 rounded"
            title="Refresh data"
          >
            <RefreshCw className="h-3 w-3" />
          </button>
          <span className="text-xs">
            Cache: {cacheStats.size} items
          </span>
        </div>
      </div>

      {/* Content */}
      {type === 'watchlist' && renderWatchlist()}
      {type === 'gainers' && renderGainers()}
      {type === 'performance' && renderPerformance()}
      {type === 'financial' && renderFinancial()}
    </div>
  );
}