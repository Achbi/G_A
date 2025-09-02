const FINNHUB_API_KEY = process.env.NEXT_PUBLIC_FINNHUB_API_KEY;
const BASE_URL = 'https://finnhub.io/api/v1';

export const FinnhubAPI = {
  getStockQuote: (symbol: string) => 
    `${BASE_URL}/quote?symbol=${symbol}&token=${FINNHUB_API_KEY}`,
    
  getStockCandles: (symbol: string, resolution: string, from: number, to: number) =>
    `${BASE_URL}/stock/candle?symbol=${symbol}&resolution=${resolution}&from=${from}&to=${to}&token=${FINNHUB_API_KEY}`,
    
  getMarketNews: () =>
    `${BASE_URL}/news?category=general&token=${FINNHUB_API_KEY}`,
    
  getStockSymbols: () =>
    `${BASE_URL}/stock/symbol?exchange=US&token=${FINNHUB_API_KEY}`,
};