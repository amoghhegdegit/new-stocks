import pandas as pd
from typing import Dict, Any

def calculate_technical_indicators(history_data: list) -> Dict[str, Any]:
    """
    Calculate basic technical indicators: SMA, RSI, MACD using pure Pandas.
    Expects 'history_data' to be a list of dicts with 'Close' and 'Date'/'index'.
    """
    if not history_data:
        return {}
    
    df = pd.DataFrame(history_data)
    
    # Ensure Close is numeric
    if 'Close' not in df.columns:
        return {}
        
    # Drop NAs
    df = df.dropna()
    
    if len(df) < 14: # Not enough data for RSI
        return {"note": "Not enough data for indicators"}

    # Calculate RSI (14)
    delta = df['Close'].diff()
    gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
    rs = gain / loss
    df['RSI'] = 100 - (100 / (1 + rs))
    current_rsi = df['RSI'].iloc[-1]
    
    # SMA (50)
    df['SMA_50'] = df['Close'].rolling(window=50).mean()
    sma_50 = df['SMA_50'].iloc[-1]
    
    # SMA (200)
    df['SMA_200'] = df['Close'].rolling(window=200).mean()
    sma_200 = df['SMA_200'].iloc[-1] if len(df) >= 200 else None
    
    # MACD (12, 26, 9)
    exp1 = df['Close'].ewm(span=12, adjust=False).mean()
    exp2 = df['Close'].ewm(span=26, adjust=False).mean()
    macd_line = exp1 - exp2
    signal_line = macd_line.ewm(span=9, adjust=False).mean()
    
    current_macd = macd_line.iloc[-1]
    current_signal = signal_line.iloc[-1]
    
    # Interpretation
    signal = "Neutral"
    if not pd.isna(current_rsi):
        if current_rsi > 70:
            signal = "Overbought"
        elif current_rsi < 30:
            signal = "Oversold"
        
    trend = "Sideways"
    if sma_50 and not pd.isna(sma_50):
        if df["Close"].iloc[-1] > sma_50:
            trend = "Uptrend (Short-term)"
        else:
            trend = "Downtrend (Short-term)"

    return {
        "rsi": round(current_rsi, 2) if not pd.isna(current_rsi) else None,
        "sma_50": round(sma_50, 2) if not pd.isna(sma_50) else None,
        "sma_200": round(sma_200, 2) if sma_200 and not pd.isna(sma_200) else None,
        "macd": round(current_macd, 2) if not pd.isna(current_macd) else None,
        "macd_signal": round(current_signal, 2) if not pd.isna(current_signal) else None,
        "technical_signal": signal,
        "trend": trend
    }
