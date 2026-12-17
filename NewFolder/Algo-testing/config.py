"""
Configuration file for Nifty 50 Algorithmic Trading System
Contains all static settings, tickers, and constants
"""

# Nifty 50 component stocks as of 2026 (current list)
NIFTY_50_TICKERS = [
    'RELIANCE.NS',      # Reliance Industries
    'TCS.NS',           # Tata Consultancy Services
    'HDFCBANK.NS',      # HDFC Bank
    'INFY.NS',          # Infosys
    'ICICIBANK.NS',     # ICICI Bank
    'HDFC.NS',          # Housing Development Finance
    'ITC.NS',           # ITC Limited
    'SBIN.NS',          # State Bank of India
    'WIPRO.NS',         # Wipro
    'MARUTI.NS',        # Maruti Suzuki
    'ASIANPAINT.NS',    # Asian Paints
    'AXISBANK.NS',      # Axis Bank
    'LT.NS',            # Larsen & Toubro
    'BAJAJ-AUTO.NS',    # Bajaj Auto
    'SUNPHARMA.NS',     # Sun Pharmaceutical
    'HINDUNILVR.NS',    # Hindustan Unilever
    'ULTRACEMCO.NS',    # Ultra Cement
    'NESTLEIND.NS',     # Nestle India
    'POWERGRID.NS',     # Power Grid
    'HCLTECH.NS',       # HCL Technologies
    'BHARTIARTL.NS',    # Bharti Airtel
    'DMART.NS',         # D-Mart
    'TITAN.NS',         # Titan Company
    'BAJAJFINSV.NS',    # Bajaj Finserv
    'KOTAKBANK.NS',     # Kotak Mahindra Bank
    'JSWSTEEL.NS',      # JSW Steel
    'M&M.NS',           # Mahindra & Mahindra
    'NTPC.NS',          # NTPC Limited
    'SBICARD.NS',       # SBI Cards
    'HEROMOTOCO.NS',    # Hero MotoCorp
    'TATASTEEL.NS',     # Tata Steel
    'TECHM.NS',         # Tech Mahindra
    'PIIND.NS',         # Pharmaceutical Investments
    'CHOLAFIN.NS',      # Chola Mandalam Finance
    'SIEMENS.NS',       # Siemens
    'SHREECEM.NS',      # Shree Cement
    'GRASIM.NS',        # Grasim Industries
    'CIPLA.NS',         # Cipla
    'EICHERMOT.NS',     # Eicher Motors
    'LUPIN.NS',         # Lupin Limited
    'ADANIPORTS.NS',    # Adani Ports
    'BEL.NS',           # Bharat Electronics
    'BANKBARODA.NS',    # Bank of Baroda
    'SBILIFE.NS',       # SBI Life Insurance
    'VEDL.NS',          # Vedanta Limited
    'MCDOWELL-N.NS',    # McDowell (N) Holdings
    'BPCL.NS',          # Bharat Petroleum
    'INDIGO.NS',        # IndiGo Airlines
    'MUTHOOTFIN.NS',    # Muthoot Finance
]

# Portfolio configuration
INITIAL_CAPITAL = 100000  # ₹100K initial capital
RISK_PER_TRADE = 0.02    # 2% risk per trade (fixed-fractional)
MAX_POSITIONS_SHORT = 5  # Maximum swing trading positions simultaneously
MAX_POSITIONS_LONG = 8   # Maximum long-term delivery positions
MAX_SECTOR_CONCENTRATION = 0.30  # Max 30% in any one sector

# Transaction costs (Indian equity cash market)
# 0.1% STT (Securities Transaction Tax) + 0.025% exchange fee + 0.025% brokerage = ~0.15%
TRANSACTION_COST_PCT = 0.0015  # 0.15% round-trip (entry + exit)

# Benchmark
BENCHMARK_TICKER = '^NSEI'  # Nifty 50 index

# Backtest parameters
BACKTEST_START = '2015-01-01'
BACKTEST_END = '2026-04-30'

# Strategy parameters
# Swing trading timeframe
SWING_LOOKBACK_DAYS = 60
SWING_EXIT_DAYS = 30

# Long-term strategy
LONGTERM_REBALANCE_FREQ = 'monthly'  # Monthly rebalance
LONGTERM_LOOKBACK_MONTHS = 12

# Technical indicator defaults
RSI_PERIOD = 14
ATR_PERIOD = 14
EMA_SHORT = 20
EMA_LONG = 50
SMA_LONG = 200
BB_PERIOD = 20
BB_STD = 2
VOLATILITY_PERIOD = 20
MOMENTUM_PERIODS = (12, 1)  # 12-month return minus 1-month (skip recent month)

# Drawdown circuit breaker
DRAWDOWN_THRESHOLD = 0.20  # 20% max drawdown before pausing new entries

# Data caching
DATA_CACHE_DIR = 'data'
OUTPUT_DIR = 'output'

# Logging
VERBOSE = True
