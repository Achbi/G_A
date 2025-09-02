import React, { useState, useMemo, useEffect } from 'react';
import { financialApi } from '@/lib/api/financialApi';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';

interface StockTableProps {
  symbols: string[];
  config: any;
}

export function StockTable({ symbols, config }: StockTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const itemsPerPage = config.itemsPerPage || 10;
  const columns = config.columns || ['symbol', 'price', 'change', 'volume'];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        if (symbols && symbols.length > 0) {
          const quotes = await financialApi.getStockQuotes(symbols);
          setData(quotes);
        } else {
          // Default symbols if none provided
          const defaultSymbols = ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'AMZN'];
          const quotes = await financialApi.getStockQuotes(defaultSymbols);
          setData(quotes);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    
    // Set up refresh interval
    const interval = setInterval(fetchData, config.refreshInterval || 30000);
    return () => clearInterval(interval);
  }, [symbols, config.refreshInterval]);

  const filteredData = useMemo(() => {
    if (!data) return [];
    return data.filter((stock: any) =>
      stock.symbol.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [data, searchTerm]);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, currentPage]);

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

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search stocks..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b bg-gray-50">
              {columns.includes('symbol') && <th className="text-left p-3 font-medium">Symbol</th>}
              {columns.includes('company') && <th className="text-left p-3 font-medium">Company</th>}
              {columns.includes('price') && <th className="text-left p-3 font-medium">Price</th>}
              {columns.includes('change') && <th className="text-left p-3 font-medium">Change</th>}
              {columns.includes('volume') && <th className="text-left p-3 font-medium">Volume</th>}
              {columns.includes('marketCap') && <th className="text-left p-3 font-medium">Market Cap</th>}
              {columns.includes('pe') && <th className="text-left p-3 font-medium">P/E</th>}
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((stock: any) => (
              <tr key={stock.symbol} className="border-b hover:bg-gray-50">
                {columns.includes('symbol') && <td className="p-3 font-medium">{stock.symbol}</td>}
                {columns.includes('company') && <td className="p-3 text-sm text-gray-600">{stock.companyName}</td>}
                {columns.includes('price') && <td className="p-3 font-semibold">${stock.currentPrice?.toFixed(2)}</td>}
                {columns.includes('change') && (
                  <td className={`p-3 ${stock.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {stock.change >= 0 ? '+' : ''}{stock.change?.toFixed(2)} ({stock.changePercent?.toFixed(2)}%)
                  </td>
                )}
                {columns.includes('volume') && <td className="p-3">{stock.volume?.toLocaleString()}</td>}
                {columns.includes('marketCap') && <td className="p-3">${(stock.marketCap / 1000000000)?.toFixed(1)}B</td>}
                {columns.includes('pe') && <td className="p-3">{stock.pe?.toFixed(1)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="flex justify-between items-center">
        <button
          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className="px-3 py-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50 flex items-center gap-1"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </button>
        <span className="text-sm text-gray-600">
          Page {currentPage} of {Math.ceil(filteredData.length / itemsPerPage)}
        </span>
        <button
          onClick={() => setCurrentPage(currentPage + 1)}
          disabled={paginatedData.length < itemsPerPage}
          className="px-3 py-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50 flex items-center gap-1"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}