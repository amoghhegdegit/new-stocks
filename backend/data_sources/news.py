import feedparser
from typing import List, Dict

RSS_FEEDS = [
    "https://finance.yahoo.com/news/rssindex",
    "http://feeds.marketwatch.com/marketwatch/topstories/",
]

def get_market_news(limit: int = 5) -> List[Dict[str, str]]:
    """
    Fetch latest market news from RSS feeds.
    """
    news_items = []
    
    for feed_url in RSS_FEEDS:
        try:
            feed = feedparser.parse(feed_url)
            for entry in feed.entries[:3]: # Get top 3 from each
                news_items.append({
                    "title": entry.title,
                    "link": entry.link,
                    "published": entry.get("published", "N/A"),
                    "source": feed.feed.get("title", "Unknown Source"),
                    "summary": entry.get("summary", "")[:200] + "..." # Truncate summary
                })
        except Exception as e:
            print(f"Error fetching feed {feed_url}: {e}")
            continue
            
    # Sort by published date (simplified, just returning top items mixed for now)
    # In a real app, we would parse the date string to sort correctly
    return news_items[:limit]

def get_stock_news(ticker: str, limit: int = 3) -> List[Dict[str, str]]:
    """
    Fetch news specific to a stock ticker (using Yahoo Finance RSS for specific ticker if available, 
    or falling back to general search/feed). 
    Note: Standard RSS doesn't always support query params easily without API keys.
    For this 'local & free' version, we'll try a specific RSS structure or fallback to general.
    """
    # Yahoo Finance ticker news RSS
    feed_url = f"https://finance.yahoo.com/rss/headline?s={ticker}"
    news_items = []
    
    try:
        feed = feedparser.parse(feed_url)
        for entry in feed.entries[:limit]:
            news_items.append({
                "title": entry.title,
                "link": entry.link,
                "published": entry.get("published", "N/A"),
                "source": "Yahoo Finance",
                "summary": entry.get("summary", "")
            })
    except Exception as e:
        return [{"error": f"Failed to fetch news for {ticker}: {str(e)}"}]
        
    return news_items
