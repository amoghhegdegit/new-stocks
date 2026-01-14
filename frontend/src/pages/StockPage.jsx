import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle, Button } from '@/components/ui';
import { StockChart } from '@/components/StockChart';
import { ArrowLeft, RefreshCw, AlertTriangle, CheckCircle, BrainCircuit } from 'lucide-react';

export default function StockPage() {
  const { ticker } = useParams();
  const [data, setData] = useState(null);
  const [indicators, setIndicators] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStockData();
  }, [ticker]);

  const fetchStockData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`/api/stock/${ticker}`);
      setData(res.data.data);
      setIndicators(res.data.indicators);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load stock data");
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async () => {
    setAnalyzing(true);
    try {
      const res = await axios.post('/api/analyze', { ticker });
      setReport(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to generate AI report. Make sure Ollama is running.");
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) return <div className="p-8 flex justify-center"><RefreshCw className="animate-spin h-8 w-8" /></div>;
  if (error) return (
    <div className="p-8">
      <div className="bg-destructive/10 text-destructive p-4 rounded-md mb-4">{error}</div>
      <Link to="/"><Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4"/> Back to Dashboard</Button></Link>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Link to="/">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">{data.ticker} - {data.name}</h1>
          <p className="text-muted-foreground">{data.sector}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Chart & Stats */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Price History</CardTitle>
                <div className="text-right">
                  <div className="text-2xl font-bold">${data.current_price}</div>
                  <div className={`text-sm ${data.price_change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {data.price_change >= 0 ? '+' : ''}{data.price_change} ({data.percent_change}%)
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <StockChart data={data.history} />
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatsCard label="RSI (14)" value={indicators?.rsi} sub={indicators?.technical_signal} />
            <StatsCard label="MACD" value={indicators?.macd} sub={`Sig: ${indicators?.macd_signal}`} />
            <StatsCard label="Trend" value={indicators?.trend} />
            <StatsCard label="Market Cap" value={typeof data.market_cap === 'number' ? `$${(data.market_cap / 1e9).toFixed(2)}B` : data.market_cap} />
          </div>

          <Card>
            <CardHeader><CardTitle>Company Summary</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">{data.summary}</p>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: AI Report */}
        <div className="space-y-6">
          <Card className="h-full border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BrainCircuit className="h-6 w-6 text-primary" />
                AI Investment Analyst
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {!report ? (
                <div className="text-center py-12 space-y-4">
                  <p className="text-muted-foreground">
                    Generate a comprehensive investment report using local AI. 
                    No cloud data, purely local reasoning.
                  </p>
                  <Button size="lg" onClick={generateReport} disabled={analyzing} className="w-full">
                    {analyzing ? (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> Analyzing...
                      </>
                    ) : (
                      "Generate Report"
                    )}
                  </Button>
                </div>
              ) : (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                  {report.error ? (
                     <div className="text-red-500 text-sm">{report.error} <br/> {report.hint}</div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between border-b pb-4">
                        <span className="font-medium">Signal</span>
                        <Badge signal={report.signal} />
                      </div>
                      
                      <div className="space-y-2">
                        <span className="text-sm font-medium text-muted-foreground">Summary</span>
                        <p className="text-sm">{report.summary}</p>
                      </div>

                      <div className="space-y-2">
                        <span className="text-sm font-medium text-muted-foreground">Why Watch?</span>
                        <ul className="list-disc list-inside text-sm space-y-1">
                          {report.key_points?.map((pt, i) => <li key={i}>{pt}</li>)}
                        </ul>
                      </div>

                      <div className="bg-background p-3 rounded-md border text-sm">
                        <span className="font-bold block mb-1">Beginner Explanation:</span>
                        {report.explanation}
                      </div>

                      <div className="text-xs text-muted-foreground pt-4 border-t">
                        Disclaimer: Not financial advice. Generated by AI.
                      </div>
                      
                      <Button variant="outline" onClick={generateReport} disabled={analyzing} className="w-full mt-2">
                        Regenerate
                      </Button>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatsCard({ label, value, sub }) {
  return (
    <div className="p-4 rounded-lg border bg-card text-card-foreground shadow-sm">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-lg font-bold truncate">{value || 'N/A'}</div>
      {sub && <div className="text-xs text-muted-foreground truncate">{sub}</div>}
    </div>
  );
}

function Badge({ signal }) {
  const colors = {
    Bullish: "bg-green-100 text-green-800 border-green-200",
    Bearish: "bg-red-100 text-red-800 border-red-200",
    Neutral: "bg-yellow-100 text-yellow-800 border-yellow-200",
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${colors[signal] || colors.Neutral}`}>
      {signal}
    </span>
  );
}
