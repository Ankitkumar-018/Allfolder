from pytrends.request import TrendReq

# Initialize pytrends
pytrends = TrendReq(hl='en-IN', tz=330)

# Get trending searches in India
trending_searches = pytrends.trending_searches(pn='india')

# Show top 10 trending topics
print("🔥 Trending Topics in India:")
print(trending_searches.head(10))
