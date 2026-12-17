import pandas as pd

# Correct file paths
users = pd.read_csv('Datasets/users.csv')
plans = pd.read_csv('Datasets/plans.csv')
subscriptions = pd.read_csv('Datasets/subscriptions.csv')
payments = pd.read_csv('Datasets/payments.csv')
usage = pd.read_csv('Datasets/usage_daily.csv')
campaign = pd.read_csv('Datasets/campaign_touchpoints.csv')

# Check basic info
print("USERS")
print(users.head())
print(users.info())

print("\nSUBSCRIPTIONS")
print(subscriptions.head())

print("\nPAYMENTS")
print(payments.head())

print("\nUSAGE")
print(usage.head())

print("\nCAMPAIGN")
print(campaign.head())

print("\nMISSING VALUES")
print(users.isnull().sum())

print("\nSUBSCRIPTIONS MISSING")
print(subscriptions.isnull().sum())

print("\nPAYMENTS MISSING")
print(payments.isnull().sum())

print("\nUSAGE MISSING")
print(usage.isnull().sum())

print("\nCAMPAIGN MISSING")
print(campaign.isnull().sum())


print("\nDUPLICATES CHECK")
print("Users:", users.duplicated().sum())
print("Subscriptions:", subscriptions.duplicated().sum())
print("Payments:", payments.duplicated().sum())
print("Usage:", usage.duplicated().sum())
print("Campaign:", campaign.duplicated().sum())