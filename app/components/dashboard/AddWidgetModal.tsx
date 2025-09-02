'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Plus, Settings } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { addWidget } from '@/lib/store/dashboardSlice';
import { Widget, WidgetConfig } from '@/lib/types/dashboard';
import { v4 as uuidv4 } from 'uuid';

interface AddWidgetModalProps {
  onWidgetAdded?: () => void;
}

export function AddWidgetModal({ onWidgetAdded }: AddWidgetModalProps) {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [widgetType, setWidgetType] = useState<'table' | 'card' | 'chart'>('card');
  const [title, setTitle] = useState('');
  const [apiEndpoint, setApiEndpoint] = useState('');
  const [refreshInterval, setRefreshInterval] = useState(30000);
  const [chartType, setChartType] = useState<'line' | 'candlestick'>('line');
  const [timeInterval, setTimeInterval] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [cardType, setCardType] = useState<'watchlist' | 'gainers' | 'performance' | 'financial'>('watchlist');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const config: WidgetConfig = {
      fields: [],
      refreshInterval,
      ...(widgetType === 'chart' && {
        chartType,
        timeInterval,
      }),
      ...(widgetType === 'card' && {
        cardType,
      }),
      ...(widgetType === 'table' && {
        symbols: ['AAPL', 'GOOGL', 'MSFT'],
      }),
    };

    const newWidget: Widget = {
      id: uuidv4(),
      type: widgetType,
      title: title || `${widgetType.charAt(0).toUpperCase() + widgetType.slice(1)} Widget`,
      apiEndpoint: apiEndpoint || getDefaultApiEndpoint(widgetType, config),
      config,
      position: { x: 0, y: 0 },
      size: { width: 400, height: 300 },
    };

    dispatch(addWidget(newWidget));
    setOpen(false);
    resetForm();
    onWidgetAdded?.();
  };

  const resetForm = () => {
    setWidgetType('card');
    setTitle('');
    setApiEndpoint('');
    setRefreshInterval(30000);
    setChartType('line');
    setTimeInterval('daily');
    setCardType('watchlist');
  };

  const getDefaultApiEndpoint = (type: string, config: any) => {
    switch (type) {
      case 'chart':
        return `/api/stocks/${config.chartType}/${config.timeInterval}`;
      case 'card':
        return `/api/stocks/${config.cardType}`;
      case 'table':
        return '/api/stocks/table';
      default:
        return '/api/stocks';
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add Widget
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add New Widget</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Widget Type</label>
            <Select value={widgetType} onValueChange={(value: any) => setWidgetType(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="card">Finance Card</SelectItem>
                <SelectItem value="chart">Stock Chart</SelectItem>
                <SelectItem value="table">Stock Table</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Widget Title</label>
            <Input
              placeholder="Enter widget title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">API Endpoint</label>
            <Input
              placeholder="Enter API endpoint"
              value={apiEndpoint}
              onChange={(e) => setApiEndpoint(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Refresh Interval (ms)</label>
            <Select value={refreshInterval.toString()} onValueChange={(value) => setRefreshInterval(parseInt(value))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10000">10 seconds</SelectItem>
                <SelectItem value="30000">30 seconds</SelectItem>
                <SelectItem value="60000">1 minute</SelectItem>
                <SelectItem value="300000">5 minutes</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {widgetType === 'chart' && (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium">Chart Type</label>
                <Select value={chartType} onValueChange={(value: any) => setChartType(value)}>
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
                <Select value={timeInterval} onValueChange={(value: any) => setTimeInterval(value)}>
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
            </>
          )}

          {widgetType === 'card' && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Card Type</label>
              <Select value={cardType} onValueChange={(value: any) => setCardType(value)}>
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
          )}

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              <Plus className="h-4 w-4 mr-2" />
              Add Widget
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
