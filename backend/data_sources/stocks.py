import yfinance as yf
import pandas as pd
from typing import Dict, Any, Optional

def get_stock_data(ticker: str, period: str = "6mo", interval: str = "1d") -> Dict[str, Any]:
    """
    Fetch stock data from Yahoo Finance.
    """
    try:
        stock = yf.Ticker(ticker)
        # Get historical data
        hist = stock.history(period=period, interval=interval)
        
        if hist.empty:
            return {"error": "No data found for this ticker"}
        
        # Get info (some fields might be missing depending on the ticker)
        info = stock.info
        
        # Prepare current price and changes
        current_price = info.get('currentPrice', hist['Close'].iloc[-1])
        previous_close = info.get('previousClose', hist['Close'].iloc[-2] if len(hist) > 1 else current_price)
        price_change = current_price - previous_close
        percent_change = (price_change / previous_close) * 100
        
        return {
            "ticker": ticker.upper(),
            "current_price": round(current_price, 2),
            "price_change": round(price_change, 2),
            "percent_change": round(percent_change, 2),
            "market_cap": info.get('marketCap', 'N/A'),
            "volume": int(hist['Volume'].iloc[-1]),
            "history": hist.reset_index().to_dict(orient='records'),
            "name": info.get('longName', ticker.upper()),
            "sector": info.get('sector', 'Unknown'),
            "summary": info.get('longBusinessSummary', 'No summary available.')
        }
    except Exception as e:
        return {"error": str(e)}

def get_multiple_stocks(tickers: list[str]) -> Dict[str, Any]:
    """
    Fetch data for multiple stocks efficiently.
    """
    results = {}
    for ticker in tickers:
        results[ticker] = get_stock_data(ticker)
    return results
