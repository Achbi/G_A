'use client';

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Settings, Save, X, Database, RefreshCw } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { updateWidget } from '@/lib/store/dashboardSlice';
import { Widget, WidgetConfig } from '@/lib/types/dashboard';
import { DataMappingExplorer } from '../common/DataMappingExplorer';
import { useApiData } from '@/hooks/useApiData';

interface WidgetConfigModalProps {
  widget: Widget;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WidgetConfigModal({ widget, open, onOpenChange }: WidgetConfigModalProps) {
  const dispatch = useDispatch();
  const [config, setConfig] = useState<WidgetConfig>(widget.config);
  const [title, setTitle] = useState(widget.title);
  const [apiEndpoint, setApiEndpoint] = useState(widget.apiEndpoint);
  const [showDataMapping, setShowDataMapping] = useState(false);
  
  // Fetch sample data for data mapping
  const { data: sampleData, loading: dataLoading, error: dataError, refresh: refreshData } = useApiData({
    endpoint: apiEndpoint,
    autoRefresh: false,
    ttl: 600000, // 10 minutes
  });

  useEffect(() => {
    setConfig(widget.config);
    setTitle(widget.title);
    setApiEndpoint(widget.apiEndpoint);
  }, [widget]);

  const handleSave = () => {
    const updatedWidget: Widget = {
      ...widget,
      title,
      apiEndpoint,
      config,
    };
    
    dispatch(updateWidget(updatedWidget));
    onOpenChange(false);
  };

  const handleReset = () => {
    setConfig(widget.config);
    setTitle(widget.title);
    setApiEndpoint(widget.apiEndpoint);
  };

  const updateConfig = (updates: Partial<WidgetConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configure Widget: {widget.title}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Basic Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium border-b pb-2">Basic Settings</h3>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Widget Title</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter widget title"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">API Endpoint</label>
              <Input
                value={apiEndpoint}
                onChange={(e) => setApiEndpoint(e.target.value)}
                placeholder="Enter API endpoint"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Refresh Interval</label>
              <Select 
                value={config.refreshInterval.toString()} 
                onValueChange={(value) => updateConfig({ refreshInterval: parseInt(value) })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10000">10 seconds</SelectItem>
                  <SelectItem value="30000">30 seconds</SelectItem>
                  <SelectItem value="60000">1 minute</SelectItem>
                  <SelectItem value="300000">5 minutes</SelectItem>
                  <SelectItem value="600000">10 minutes</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Widget Type Specific Settings */}
          {widget.type === 'chart' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium border-b pb-2">Chart Settings</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Chart Type</label>
                  <Select 
                    value={config.chartType || 'line'} 
                    onValueChange={(value: any) => updateConfig({ chartType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="line">Line Chart</SelectItem>
                      <SelectItem value="candlestick">Candlestick Chart</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Time Interval</label>
                  <Select 
                    value={config.timeInterval || 'daily'} 
                    onValueChange={(value: any) => updateConfig({ timeInterval: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Stock Symbol</label>
                <Input
                  value={config.symbol || 'AAPL'}
                  onChange={(e) => updateConfig({ symbol: e.target.value })}
                  placeholder="Enter stock symbol"
                />
              </div>
            </div>
          )}

          {widget.type === 'card' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium border-b pb-2">Card Settings</h3>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Card Type</label>
                <Select 
                  value={config.cardType || 'watchlist'} 
                  onValueChange={(value: any) => updateConfig({ cardType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="watchlist">Watchlist</SelectItem>
                    <SelectItem value="gainers">Market Gainers</SelectItem>
                    <SelectItem value="performance">Performance Data</SelectItem>
                    <SelectItem value="financial">Financial Data</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {config.cardType === 'watchlist' && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Watchlist Symbols (comma-separated)</label>
                  <Input
                    value={config.symbols?.join(', ') || ''}
                    onChange={(e) => updateConfig({ 
                      symbols: e.target.value.split(',').map(s => s.trim()).filter(Boolean) 
                    })}
                    placeholder="AAPL, GOOGL, MSFT"
                  />
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium">Max Items to Display</label>
                <Input
                  type="number"
                  value={config.maxItems || 5}
                  onChange={(e) => updateConfig({ maxItems: parseInt(e.target.value) || 5 })}
                  min="1"
                  max="20"
                />
              </div>
            </div>
          )}

          {widget.type === 'table' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium border-b pb-2">Table Settings</h3>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Stock Symbols (comma-separated)</label>
                <Input
                  value={config.symbols?.join(', ') || ''}
                  onChange={(e) => updateConfig({ 
                    symbols: e.target.value.split(',').map(s => s.trim()).filter(Boolean) 
                  })}
                  placeholder="AAPL, GOOGL, MSFT, TSLA, AMZN"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Items Per Page</label>
                <Select 
                  value={(config.itemsPerPage || 10).toString()} 
                  onValueChange={(value) => updateConfig({ itemsPerPage: parseInt(value) })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Columns to Display</label>
                <div className="grid grid-cols-2 gap-2">
                  {['symbol', 'price', 'change', 'volume', 'marketCap', 'pe'].map((column) => (
                    <label key={column} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={config.columns?.includes(column) ?? true}
                        onChange={(e) => {
                          const currentColumns = config.columns || ['symbol', 'price', 'change'];
                          if (e.target.checked) {
                            updateConfig({ columns: [...currentColumns, column] });
                          } else {
                            updateConfig({ 
                              columns: currentColumns.filter(c => c !== column) 
                            });
                          }
                        }}
                        className="rounded"
                      />
                      <span className="text-sm capitalize">{column}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

                     {/* Data Mapping */}
           <div className="space-y-4">
             <div className="flex items-center justify-between border-b pb-2">
               <h3 className="text-lg font-medium">Data Mapping</h3>
               <div className="flex items-center space-x-2">
                 <Button
                   type="button"
                   variant="outline"
                   size="sm"
                   onClick={() => refreshData()}
                   disabled={dataLoading}
                 >
                   <RefreshCw className={`h-4 w-4 ${dataLoading ? 'animate-spin' : ''}`} />
                   Refresh Sample
                 </Button>
                 <Button
                   type="button"
                   variant="outline"
                   size="sm"
                   onClick={() => setShowDataMapping(!showDataMapping)}
                 >
                   <Database className="h-4 w-4" />
                   {showDataMapping ? 'Hide' : 'Show'} Data Explorer
                 </Button>
               </div>
             </div>
             
             {showDataMapping && (
               <div className="border rounded-lg p-4 bg-gray-50">
                 {dataLoading ? (
                   <div className="text-center py-8">
                     <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                     <p className="text-sm text-gray-500">Loading sample data...</p>
                   </div>
                 ) : dataError ? (
                   <div className="text-center py-8 text-red-500">
                     <p className="text-sm font-medium">Error loading sample data</p>
                     <p className="text-xs text-gray-500">{dataError.message}</p>
                     <Button
                       type="button"
                       variant="outline"
                       size="sm"
                       onClick={() => refreshData()}
                       className="mt-2"
                     >
                       Retry
                     </Button>
                   </div>
                 ) : sampleData ? (
                   <DataMappingExplorer
                     sampleData={sampleData}
                     currentMapping={config.fields || []}
                     onMappingChange={(newMapping) => updateConfig({ fields: newMapping })}
                   />
                 ) : (
                   <div className="text-center py-8 text-gray-500">
                     <p className="text-sm">No sample data available</p>
                     <p className="text-xs">Enter a valid API endpoint and click Refresh Sample</p>
                   </div>
                 )}
               </div>
             )}
             
             <div className="space-y-2">
               <label className="text-sm font-medium">Custom Fields (JSON)</label>
               <textarea
                 value={JSON.stringify(config.fields || [], null, 2)}
                 onChange={(e) => {
                   try {
                     const fields = JSON.parse(e.target.value);
                     updateConfig({ fields });
                   } catch (error) {
                     // Invalid JSON, ignore
                   }
                 }}
                 placeholder='[{"fieldPath": "symbol", "displayName": "Symbol", "format": "text"}]'
                 className="w-full h-20 p-2 border rounded-md font-mono text-sm"
               />
               <p className="text-xs text-gray-500">
                 Advanced: Edit the JSON directly or use the Data Explorer above
               </p>
             </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Custom Filters (JSON)</label>
              <textarea
                value={JSON.stringify(config.filters || {}, null, 2)}
                onChange={(e) => {
                  try {
                    const filters = JSON.parse(e.target.value);
                    updateConfig({ filters });
                  } catch (error) {
                    // Invalid JSON, ignore
                  }
                }}
                placeholder='{"minPrice": 10, "maxPrice": 1000}'
                className="w-full h-20 p-2 border rounded-md font-mono text-sm"
              />
              <p className="text-xs text-gray-500">
                Enter custom filters as key-value pairs
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-2 pt-6 border-t">
          <Button type="button" variant="outline" onClick={handleReset}>
            Reset
          </Button>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} className="flex items-center gap-2">
            <Save className="h-4 w-4" />
            Save Changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
