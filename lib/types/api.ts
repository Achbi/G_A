export interface StockData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
}

export interface ApiResponse {
  data: any;
  error?: string;
  loading: boolean;
}