from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import asyncio

# Import our modules
from backend.data_sources.stocks import get_stock_data, get_multiple_stocks
from backend.data_sources.news import get_stock_news, get_market_news
from backend.analysis.indicators import calculate_technical_indicators
from backend.llm.ollama_client import generate_investment_report

router = APIRouter()

class StockRequest(BaseModel):
    ticker: str

class ReportRequest(BaseModel):
    ticker: str

@router.get("/market-news")
def read_market_news():
    return get_market_news()

@router.get("/stock/{ticker}")
def read_stock(ticker: str):
    data = get_stock_data(ticker)
    if "error" in data:
        raise HTTPException(status_code=404, detail=data["error"])
    
    # Calculate indicators if history exists
    indicators = {}
    if "history" in data:
        indicators = calculate_technical_indicators(data["history"])
        # We don't need to send full history to frontend for the basic view, 
        # but the chart needs it. We'll keep it.
        
    return {
        "data": data,
        "indicators": indicators
    }

@router.post("/analyze")
async def analyze_stock(request: ReportRequest):
    ticker = request.ticker
    
    # Fetch all necessary data
    stock_data = get_stock_data(ticker)
    if "error" in stock_data:
        raise HTTPException(status_code=404, detail="Stock not found")
        
    news = get_stock_news(ticker)
    
    indicators = {}
    if "history" in stock_data:
        indicators = calculate_technical_indicators(stock_data["history"])
    
    # Call LLM
    # We run this in a thread pool (FastAPI does this automatically for sync defs, 
    # but ollama_client uses sync calls, so we can just call it directly or await it if we made it async)
    # Since generate_investment_report is sync, we can just call it. 
    # For heavy loads, we might want run_in_executor, but for a local single-user app, this is fine.
    
    report = generate_investment_report(ticker, stock_data, indicators, news)
    
    return report
