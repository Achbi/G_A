import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Widget, DashboardState } from '../types/dashboard';

const initialState: DashboardState = {
  widgets: [
    {
      id: 'demo-watchlist',
      type: 'card',
      title: 'Watchlist',
      apiEndpoint: '/api/stocks/watchlist',
              config: {
          fields: [
            { fieldPath: 'symbol', displayName: 'Symbol', format: 'text' },
            { fieldPath: 'currentPrice', displayName: 'Price', format: 'currency' },
            { fieldPath: 'changePercent', displayName: 'Change %', format: 'percentage' }
          ],
          refreshInterval: 30000,
          cardType: 'watchlist',
          symbols: ['AAPL', 'GOOGL', 'MSFT'],
          maxItems: 5
        },
      position: { x: 0, y: 0 },
      size: { width: 400, height: 300 },
    },
    {
      id: 'demo-chart',
      type: 'chart',
      title: 'AAPL Chart',
      apiEndpoint: '/api/stocks/chart/AAPL/daily',
              config: {
          fields: [
            { fieldPath: 'timestamp', displayName: 'Date', format: 'date' },
            { fieldPath: 'price', displayName: 'Price', format: 'currency' },
            { fieldPath: 'volume', displayName: 'Volume', format: 'number' }
          ],
          refreshInterval: 60000,
          chartType: 'line',
          timeInterval: 'daily',
          symbol: 'AAPL'
        },
      position: { x: 0, y: 0 },
      size: { width: 400, height: 300 },
    },
    {
      id: 'demo-table',
      type: 'table',
      title: 'Stock Table',
      apiEndpoint: '/api/stocks/table',
              config: {
          fields: [
            { fieldPath: 'symbol', displayName: 'Symbol', format: 'text' },
            { fieldPath: 'companyName', displayName: 'Company', format: 'text' },
            { fieldPath: 'currentPrice', displayName: 'Price', format: 'currency' },
            { fieldPath: 'changePercent', displayName: 'Change %', format: 'percentage' },
            { fieldPath: 'volume', displayName: 'Volume', format: 'number' }
          ],
          refreshInterval: 30000,
          symbols: ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'AMZN'],
          itemsPerPage: 5,
          columns: ['symbol', 'company', 'price', 'change', 'volume']
        },
      position: { x: 0, y: 0 },
      size: { width: 400, height: 300 },
    }
  ],
  selectedWidget: null,
  theme: 'light',
};

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    addWidget: (state, action: PayloadAction<Widget>) => {
      state.widgets.push(action.payload);
    },
    removeWidget: (state, action: PayloadAction<string>) => {
      state.widgets = state.widgets.filter(w => w.id !== action.payload);
    },
    updateWidget: (state, action: PayloadAction<Widget>) => {
      const index = state.widgets.findIndex(w => w.id === action.payload.id);
      if (index !== -1) {
        state.widgets[index] = action.payload;
      }
    },
    reorderWidgets: (state, action: PayloadAction<Widget[]>) => {
      state.widgets = action.payload;
    },
    setSelectedWidget: (state, action: PayloadAction<string | null>) => {
      state.selectedWidget = action.payload;
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },
  },
});

export const {
  addWidget,
  removeWidget,
  updateWidget,
  reorderWidgets,
  setSelectedWidget,
  toggleTheme,
} = dashboardSlice.actions;

export default dashboardSlice.reducer;