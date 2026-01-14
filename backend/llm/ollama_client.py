import ollama
import json
from typing import Dict, Any

MODEL_NAME = "mistral" # Default, can be changed via env or settings
# Fallback models to try if mistral isn't found: llama3, llama2, tinyllama

SYSTEM_PROMPT = """You are analyzing structured stock market data provided below.
You must NOT use external knowledge.
You must NOT assume missing data.
Base your conclusions ONLY on the provided input.
If data is insufficient, clearly say so.
"""

def generate_investment_report(ticker: str, stock_data: Dict[str, Any], indicators: Dict[str, Any], news: list) -> Dict[str, Any]:
    """
    Generate an investment report using Ollama.
    """
    
    # Construct the data context
    data_context = f"""
    STOCK: {ticker}
    CURRENT PRICE: {stock_data.get('current_price')}
    CHANGE: {stock_data.get('price_change')} ({stock_data.get('percent_change')}%)
    MARKET CAP: {stock_data.get('market_cap')}
    SECTOR: {stock_data.get('sector')}
    SUMMARY: {stock_data.get('summary')}
    
    TECHNICAL INDICATORS:
    RSI (14): {indicators.get('rsi')} ({indicators.get('technical_signal')})
    MACD: {indicators.get('macd')} (Signal: {indicators.get('macd_signal')})
    Trend: {indicators.get('trend')}
    
    RECENT NEWS HEADLINES:
    """
    
    for item in news:
        data_context += f"- {item.get('title')} ({item.get('published')})\n"

    user_prompt = f"""
    {data_context}
    
    Based on the above data ONLY, generate a structured investment report in JSON format with the following fields:
    - summary: A simple plain English market summary (max 2 sentences).
    - key_points: List of 3 key reasons to watch this stock.
    - risk_level: "Low", "Medium", or "High".
    - signal: "Bullish", "Bearish", or "Neutral".
    - confidence: A number between 0 and 100 representing confidence in the signal based on data clarity.
    - explanation: A beginner-friendly explanation of why this signal was chosen (no jargon).
    
    Ensure the output is valid JSON. Do not include markdown formatting like ```json ... ```. Just the raw JSON object.
    """

    try:
        # Check if model exists (optional optimization, but let's just try to run it)
        # We assume the user has pulled the model. If not, we might catch an error.
        
        response = ollama.chat(model=MODEL_NAME, messages=[
            {'role': 'system', 'content': SYSTEM_PROMPT},
            {'role': 'user', 'content': user_prompt},
        ], format='json') # Enforce JSON mode if supported by the model
        
        content = response['message']['content']
        
        # Parse JSON
        try:
            report_json = json.loads(content)
            return report_json
        except json.JSONDecodeError:
            # Fallback if model didn't output pure JSON (clean up markdown if present)
            clean_content = content.replace("```json", "").replace("```", "").strip()
            try:
                return json.loads(clean_content)
            except:
                return {"error": "Failed to parse AI report", "raw_output": content}

    except Exception as e:
        return {
            "error": f"Ollama connection failed: {str(e)}", 
            "hint": "Make sure Ollama is running and you have pulled the model (e.g., 'ollama pull mistral')"
        }
