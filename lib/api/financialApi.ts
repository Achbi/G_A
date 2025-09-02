import { ApiManager } from './apiManager';

// Mock data for development - replace with real API calls
const mockStockData = {
  AAPL: {
    symbol: 'AAPL',
    companyName: 'Apple Inc.',
    currentPrice: 175.43,
    change: 2.15,
    changePercent: 1.24,
    volume: 45678900,
    marketCap: 2750000000000,
    pe: 28.5,
    high: 176.20,
    low: 173.80,
    open: 174.50,
    previousClose: 173.28
  },
  GOOGL: {
    symbol: 'GOOGL',
    companyName: 'Alphabet Inc.',
    currentPrice: 142.56,
    change: -1.23,
    changePercent: -0.85,
    volume: 23456700,
    marketCap: 1800000000000,
    pe: 25.8,
    high: 143.10,
    low: 141.90,
    open: 142.80,
    previousClose: 143.79
  },
  MSFT: {
    symbol: 'MSFT',
    companyName: 'Microsoft Corporation',
    currentPrice: 338.11,
    change: 3.45,
    changePercent: 1.03,
    volume: 34567800,
    marketCap: 2500000000000,
    pe: 32.1,
    high: 339.50,
    low: 336.20,
    open: 337.00,
    previousClose: 334.66
  },
  TSLA: {
    symbol: 'TSLA',
    companyName: 'Tesla, Inc.',
    currentPrice: 248.50,
    change: -5.20,
    changePercent: -2.05,
    volume: 56789000,
    marketCap: 790000000000,
    pe: 45.2,
    high: 252.30,
    low: 246.80,
    open: 250.10,
    previousClose: 253.70
  },
  AMZN: {
    symbol: 'AMZN',
    companyName: 'Amazon.com, Inc.',
    currentPrice: 145.24,
    change: 1.85,
    changePercent: 1.29,
    volume: 67890100,
    marketCap: 1500000000000,
    pe: 60.3,
    high: 146.10,
    low: 143.90,
    open: 144.50,
    previousClose: 143.39
  }
};

const mockChartData = {
  AAPL: {
    daily: Array.from({ length: 30 }, (_, i) => ({
      date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      open: 170 + Math.random() * 10,
      high: 175 + Math.random() * 10,
      low: 165 + Math.random() * 10,
      close: 170 + Math.random() * 10,
      volume: Math.floor(Math.random() * 50000000) + 30000000
    })),
    weekly: Array.from({ length: 12 }, (_, i) => ({
      date: new Date(Date.now() - (11 - i) * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      open: 170 + Math.random() * 15,
      high: 175 + Math.random() * 15,
      low: 165 + Math.random() * 15,
      close: 170 + Math.random() * 15,
      volume: Math.floor(Math.random() * 200000000) + 150000000
    })),
    monthly: Array.from({ length: 12 }, (_, i) => ({
      date: new Date(Date.now() - (11 - i) * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      open: 170 + Math.random() * 20,
      high: 175 + Math.random() * 20,
      low: 165 + Math.random() * 20,
      close: 170 + Math.random() * 20,
      volume: Math.floor(Math.random() * 800000000) + 600000000
    }))
  }
};

export class FinancialApiService {
  private static instance: FinancialApiService;
  private apiManager: ApiManager;

  private constructor() {
    this.apiManager = ApiManager.getInstance();
  }

  public static getInstance(): FinancialApiService {
    if (!FinancialApiService.instance) {
      FinancialApiService.instance = new FinancialApiService();
    }
    return FinancialApiService.instance;
  }

  // Get stock quote data
  async getStockQuote(symbol: string): Promise<any> {
    try {
      // In production, replace with real API call
      // const response = await this.apiManager.fetchData(`/api/stocks/quote/${symbol}`);
      
      // Mock response for development
      const mockData = mockStockData[symbol as keyof typeof mockStockData];
      if (!mockData) {
        throw new Error(`Stock data not found for symbol: ${symbol}`);
      }
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 100));
      
      return mockData;
    } catch (error) {
      console.error(`Error fetching stock quote for ${symbol}:`, error);
      throw error;
    }
  }

  // Get multiple stock quotes
  async getStockQuotes(symbols: string[]): Promise<any[]> {
    try {
      const quotes = await Promise.all(
        symbols.map(symbol => this.getStockQuote(symbol))
      );
      return quotes;
    } catch (error) {
      console.error('Error fetching stock quotes:', error);
      throw error;
    }
  }

  // Get chart data
  async getChartData(symbol: string, interval: 'daily' | 'weekly' | 'monthly'): Promise<any[]> {
    try {
      // In production, replace with real API call
      // const response = await this.apiManager.fetchData(`/api/stocks/chart/${symbol}/${interval}`);
      
      // Mock response for development
      const mockData = mockChartData[symbol as keyof typeof mockChartData];
      if (!mockData || !mockData[interval]) {
        throw new Error(`Chart data not found for ${symbol} - ${interval}`);
      }
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 200));
      
      return mockData[interval];
    } catch (error) {
      console.error(`Error fetching chart data for ${symbol}:`, error);
      throw error;
    }
  }

  // Get market gainers
  async getMarketGainers(): Promise<any[]> {
    try {
      // In production, replace with real API call
      // const response = await this.apiManager.fetchData('/api/stocks/gainers');
      
      // Mock response for development
      const allStocks = Object.values(mockStockData);
      const gainers = allStocks
        .filter(stock => stock.change > 0)
        .sort((a, b) => b.changePercent - a.changePercent)
        .slice(0, 10);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 150));
      
      return gainers;
    } catch (error) {
      console.error('Error fetching market gainers:', error);
      throw error;
    }
  }

  // Get market losers
  async getMarketLosers(): Promise<any[]> {
    try {
      // In production, replace with real API call
      // const response = await this.apiManager.fetchData('/api/stocks/losers');
      
      // Mock response for development
      const allStocks = Object.values(mockStockData);
      const losers = allStocks
        .filter(stock => stock.change < 0)
        .sort((a, b) => a.changePercent - b.changePercent)
        .slice(0, 10);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 150));
      
      return losers;
    } catch (error) {
      console.error('Error fetching market losers:', error);
      throw error;
    }
  }

  // Get watchlist data
  async getWatchlistData(symbols: string[]): Promise<any[]> {
    try {
      return await this.getStockQuotes(symbols);
    } catch (error) {
      console.error('Error fetching watchlist data:', error);
      throw error;
    }
  }

  // Get performance data
  async getPerformanceData(symbol: string): Promise<any> {
    try {
      // In production, replace with real API call
      // const response = await this.apiManager.fetchData(`/api/stocks/performance/${symbol}`);
      
      // Mock response for development
      const stock = mockStockData[symbol as keyof typeof mockStockData];
      if (!stock) {
        throw new Error(`Stock not found: ${symbol}`);
      }
      
      const performance = {
        symbol: stock.symbol,
        companyName: stock.companyName,
        currentPrice: stock.currentPrice,
        change: stock.change,
        changePercent: stock.changePercent,
        yearToDate: Math.random() * 40 - 20, // Random YTD performance
        monthToDate: Math.random() * 20 - 10, // Random MTD performance
        weekToDate: Math.random() * 10 - 5,   // Random WTD performance
        volume: stock.volume,
        averageVolume: Math.floor(stock.volume * 0.8),
        marketCap: stock.marketCap,
        pe: stock.pe
      };
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 100));
      
      return performance;
    } catch (error) {
      console.error(`Error fetching performance data for ${symbol}:`, error);
      throw error;
    }
  }

  // Get financial data
  async getFinancialData(symbol: string): Promise<any> {
    try {
      // In production, replace with real API call
      // const response = await this.apiManager.fetchData(`/api/stocks/financials/${symbol}`);
      
      // Mock response for development
      const stock = mockStockData[symbol as keyof typeof mockStockData];
      if (!stock) {
        throw new Error(`Stock not found: ${symbol}`);
      }
      
      const financials = {
        symbol: stock.symbol,
        companyName: stock.companyName,
        marketCap: stock.marketCap,
        pe: stock.pe,
        priceToBook: (Math.random() * 5 + 1).toFixed(2),
        debtToEquity: (Math.random() * 0.5 + 0.1).toFixed(2),
        returnOnEquity: (Math.random() * 20 + 5).toFixed(2),
        returnOnAssets: (Math.random() * 10 + 2).toFixed(2),
        profitMargin: (Math.random() * 15 + 5).toFixed(2),
        revenueGrowth: (Math.random() * 30 - 5).toFixed(2),
        earningsGrowth: (Math.random() * 40 - 10).toFixed(2)
      };
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 100));
      
      return financials;
    } catch (error) {
      console.error(`Error fetching financial data for ${symbol}:`, error);
      throw error;
    }
  }

  // Search stocks
  async searchStocks(query: string): Promise<any[]> {
    try {
      // In production, replace with real API call
      // const response = await this.apiManager.fetchData(`/api/stocks/search?q=${query}`);
      
      // Mock response for development
      const allStocks = Object.values(mockStockData);
      const results = allStocks.filter(stock => 
        stock.symbol.toLowerCase().includes(query.toLowerCase()) ||
        stock.companyName.toLowerCase().includes(query.toLowerCase())
      );
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 100));
      
      return results;
    } catch (error) {
      console.error('Error searching stocks:', error);
      throw error;
    }
  }
}

export const financialApi = FinancialApiService.getInstance();
