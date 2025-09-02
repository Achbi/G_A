export interface Widget {
  id: string;
  type: 'table' | 'card' | 'chart';
  title: string;
  apiEndpoint: string;
  config: WidgetConfig;
  position: { x: number; y: number };
  size: { width: number; height: number };
}

export interface DataMapping {
  fieldPath: string;
  displayName: string;
  format?: 'currency' | 'percentage' | 'number' | 'text' | 'date';
  transform?: string;
}

export interface WidgetConfig {
  fields: DataMapping[];
  refreshInterval: number;
  chartType?: 'line' | 'candlestick';
  timeInterval?: 'daily' | 'weekly' | 'monthly';
  cardType?: 'watchlist' | 'gainers' | 'performance' | 'financial';
  symbols?: string[];
  symbol?: string;
  maxItems?: number;
  itemsPerPage?: number;
  columns?: string[];
  filters?: Record<string, any>;
}

export interface DashboardState {
  widgets: Widget[];
  selectedWidget: string | null;
  theme: 'light' | 'dark';
}