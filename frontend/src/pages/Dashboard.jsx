import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle, Button, Input } from '@/components/ui';
import { Search, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const DEFAULT_STOCKS = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'SPY'];

export default function Dashboard() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [news, setNews] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch stock data concurrently
      const stockPromises = DEFAULT_STOCKS.map(ticker => 
        axios.get(`/api/stock/${ticker}`).catch(e => ({ error: true, ticker }))
      );
      
      // Fetch news
      const newsPromise = axios.get('/api/market-news').catch(() => ({ data: [] }));

      const [stockResponses, newsResponse] = await Promise.all([
        Promise.all(stockPromises),
        newsPromise
      ]);

      const validStocks = stockResponses
        .map(res => res.data?.data)
        .filter(s => s && !s.error);

      setStocks(validStocks);
      setNews(newsResponse.data || []);
    } catch (error) {
      console.error("Failed to fetch data", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredStocks = stocks.filter(s => 
    s.ticker.includes(searchTerm.toUpperCase()) || 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Market Dashboard</h1>
          <p className="text-muted-foreground">Real-time market intelligence for everyone.</p>
        </div>
        <div className="relative w-full md:w-64">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search stocks..." 
            className="pl-8" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="h-40 bg-muted rounded-lg animate-pulse"></div>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStocks.map(stock => (
            <Link key={stock.ticker} to={`/stock/${stock.ticker}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{stock.ticker}</CardTitle>
                      <p className="text-sm text-muted-foreground truncate max-w-[200px]">{stock.name}</p>
                    </div>
                    <div className={`flex items-center ${stock.price_change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {stock.price_change >= 0 ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
                      <span className="font-bold">{stock.percent_change}%</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${stock.current_price}</div>
                  <div className="mt-4 flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Vol: {(stock.volume / 1000000).toFixed(1)}M</span>
                    <Button variant="ghost" size="sm" className="gap-1">
                      Details <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-4">Latest Market News</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {news.map((item, idx) => (
            <Card key={idx}>
              <CardHeader>
                <a href={item.link} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  <CardTitle className="text-lg">{item.title}</CardTitle>
                </a>
                <p className="text-sm text-muted-foreground">{item.source} • {item.published}</p>
              </CardHeader>
              <CardContent>
                <p className="text-sm line-clamp-2">{item.summary}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
