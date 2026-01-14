# Stock Market Intelligence App

## Overview
A real-time stock market intelligence application that collects data, analyzes trends, and generates beginner-friendly investment reports using a local LLM (Ollama).

## Architecture

### Backend
- **Framework**: FastAPI (Python)
- **Data Sources**: 
  - Stocks: `yfinance` (Yahoo Finance) / Alpha Vantage (Optional)
  - News: RSS Feeds (Yahoo Finance, CNBC)
- **LLM Integration**: Ollama (running locally)
- **Data Flow**:
  1. API receives request.
  2. Data sources fetch real-time data.
  3. Data is normalized and technical indicators (SMA, RSI) are calculated.
  4. Structured context is sent to Ollama.
  5. Ollama generates a textual report.
  6. API returns JSON with data + report.

### Frontend
- **Framework**: React (Vite)
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **State Management**: React Query (TanStack Query) for efficient data fetching.

## Prerequisites
- Python 3.9+
- Node.js 16+
- Ollama installed and running (default model: `mistral` or `llama3`)

## Setup
1. Backend: `pip install -r requirements.txt` -> `uvicorn main:app --reload`
2. Frontend: `npm install` -> `npm run dev`
