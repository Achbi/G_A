// src/components/widgets/StockChart.tsx
import React, { useState, useEffect } from 'react';
import { financialApi } from '@/lib/api/financialApi';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, CandlestickChart } from 'recharts';
import { TrendingUp, TrendingDown, Calendar, BarChart3 } from 'lucide-react';

interface StockChartProps {
  symbol: string;
  chartType: 'line' | 'candlestick';
  timeInterval: 'daily' | 'weekly' | 'monthly';
  config: any;
  apiUrl: string;
}

interface ChartDataPoint {
  timestamp: string;
  date: string;
  price: number;
  open?: number;
  high?: number;
  low?: number;
  close?: number;
  volume?: number;
}

export function StockChart({ symbol, chartType, timeInterval, config, apiUrl }: StockChartProps) {
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [selectedInterval, setSelectedInterval] = useState(timeInterval);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mock chart data generator
  const generateMockData = () => {
    const mockData: ChartDataPoint[] = [];
    const now = new Date();
    const basePrice = 150 + Math.random() * 50;
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      const volatility = 0.02;
      const change = (Math.random() - 0.5) * volatility;
      const price = basePrice * (1 + change * (30 - i) * 0.01);
      
      const open = price * (1 + (Math.random() - 0.5) * 0.01);
      const close = price * (1 + (Math.random() - 0.5) * 0.01);
      const high = Math.max(open, close) * (1 + Math.random() * 0.02);
      const low = Math.min(open, close) * (1 - Math.random() * 0.02);

      mockData.push({
        timestamp: date.toISOString(),
        date: date.toLocaleDateString(),
        price: parseFloat(price.toFixed(2)),
        open: parseFloat(open.toFixed(2)),
        high: parseFloat(high.toFixed(2)),
        low: parseFloat(low.toFixed(2)),
        close: parseFloat(close.toFixed(2)),
        volume: Math.floor(Math.random() * 1000000) + 500000
      });
    }
    return mockData;
  };

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Try to fetch real data first
        try {
          const apiData = await financialApi.getChartData(symbol, selectedInterval);
          if (apiData && apiData.length > 0) {
            setChartData(apiData);
            setLoading(false);
            return;
          }
        } catch (apiError) {
          console.warn('API data not available, using mock data:', apiError);
        }
        
        // Fallback to mock data
        setChartData(generateMockData());
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch chart data');
        setLoading(false);
      }
    };

    fetchChartData();
    
    // Set up refresh interval
    const interval = setInterval(fetchChartData, config.refreshInterval || 30000);
    return () => clearInterval(interval);
  }, [symbol, selectedInterval, config.refreshInterval]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 text-red-500 text-center p-4">
        <div>
          <div className="text-sm font-medium">Error loading chart data</div>
          <div className="text-xs text-gray-500">{error}</div>
        </div>
      </div>
    );
  }

  const currentPrice = chartData[chartData.length - 1]?.price || 0;
  const previousPrice = chartData[chartData.length - 2]?.price || 0;
  const priceChange = currentPrice - previousPrice;
  const priceChangePercent = previousPrice ? (priceChange / previousPrice) * 100 : 0;

  const formatXAxisLabel = (tickItem: string) => {
    const date = new Date(tickItem);
    return selectedInterval === 'daily' 
      ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : date.toLocaleDateString();
  };

  // Custom Candlestick Component for Recharts
  const CustomCandlestick = (props: any) => {
    const { payload, x, y, width, height } = props;
    if (!payload) return null;

    const { open, high, low, close } = payload;
    const isRising = close > open;
    const color = isRising ? '#10B981' : '#EF4444'; // emerald-500 : red-500
    
    const candleWidth = width * 0.6;
    const candleX = x + (width - candleWidth) / 2;
    
    // Calculate positions
    const highY = y;
    const lowY = y + height;
    const openY = y + ((open - high) / (low - high)) * height;
    const closeY = y + ((close - high) / (low - high)) * height;
    
    const bodyTop = Math.min(openY, closeY);
    const bodyHeight = Math.abs(closeY - openY);

    return (
      <g>
        {/* Wick line */}
        <line
          x1={x + width / 2}
          y1={highY}
          x2={x + width / 2}
          y2={lowY}
          stroke={color}
          strokeWidth={1}
        />
        {/* Body rectangle */}
        <rect
          x={candleX}
          y={bodyTop}
          width={candleWidth}
          height={Math.max(bodyHeight, 1)}
          fill={isRising ? color : 'transparent'}
          stroke={color}
          strokeWidth={1}
        />
      </g>
    );
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-700 border border-slate-600 rounded-lg p-3 shadow-lg">
          <p className="text-gray-300 text-sm mb-2">{new Date(label).toLocaleDateString()}</p>
          {chartType === 'candlestick' ? (
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-400">Open:</span>
                <span className="text-white">${data.open}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">High:</span>
                <span className="text-white">${data.high}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Low:</span>
                <span className="text-white">${data.low}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Close:</span>
                <span className="text-white">${data.close}</span>
              </div>
            </div>
          ) : (
            <div className="flex justify-between">
              <span className="text-gray-400">Price:</span>
              <span className="text-white">${data.price}</span>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 text-red-400">
        <div className="text-center">
          <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>Error loading chart data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Chart Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-white font-semibold text-lg">
                ${currentPrice.toFixed(2)}
              </span>
              <div className={`flex items-center space-x-1 ${
                priceChange >= 0 ? 'text-emerald-400' : 'text-red-400'
              }`}>
                {priceChange >= 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                <span className="text-sm font-medium">
                  {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)} ({priceChangePercent.toFixed(2)}%)
                </span>
              </div>
            </div>
            <div className="text-gray-400 text-sm">{symbol.toUpperCase()}</div>
          </div>
        </div>
        
        {/* Time Interval Selector */}
        <div className="flex space-x-1 bg-slate-700 rounded-lg p-1">
          {['daily', 'weekly', 'monthly'].map((interval) => (
            <button
              key={interval}
              onClick={() => setSelectedInterval(interval as any)}
              className={`px-3 py-1 text-xs rounded-md transition-colors ${
                selectedInterval === interval
                  ? 'bg-emerald-600 text-white'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              {interval.charAt(0).toUpperCase() + interval.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'line' ? (
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="timestamp"
                tickFormatter={formatXAxisLabel}
                stroke="#6B7280"
                fontSize={12}
              />
              <YAxis 
                stroke="#6B7280"
                fontSize={12}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="price"
                stroke="#10B981"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, stroke: '#10B981', strokeWidth: 2 }}
              />
            </LineChart>
          ) : (
            // For candlestick, we'll use a custom implementation
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="timestamp"
                tickFormatter={formatXAxisLabel}
                stroke="#6B7280"
                fontSize={12}
              />
              <YAxis 
                stroke="#6B7280"
                fontSize={12}
                tickFormatter={(value) => `$${value}`}
                domain={['dataMin - 5', 'dataMax + 5']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="high"
                stroke="transparent"
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="low"
                stroke="transparent"
                dot={false}
              />
              {/* Custom candlestick rendering would go here */}
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Chart Controls */}
      <div className="flex items-center justify-between text-sm text-gray-400">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4" />
            <span>Last 30 days</span>
          </div>
          <div>Volume: {chartData[chartData.length - 1]?.volume?.toLocaleString() || 'N/A'}</div>
        </div>
        <div>
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}