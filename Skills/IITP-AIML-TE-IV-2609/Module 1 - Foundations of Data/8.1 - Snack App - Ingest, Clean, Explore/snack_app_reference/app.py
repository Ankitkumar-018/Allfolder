"""Streamlit page: filter the cleaned orders and show the exploratory charts.

Run:  streamlit run app.py
"""
import matplotlib.pyplot as plt
import pandas as pd
import streamlit as st

from pipeline import clean, ingest_orders, ingest_restaurants, ingest_weather

st.set_page_config(page_title="Snack App", layout="wide")
st.title("Snack App: food-delivery orders")


@st.cache_data
def load():
    orders = ingest_orders()
    weather = ingest_weather(orders["order_date"].min(), orders["order_date"].max())
    return clean(orders, ingest_restaurants(), weather)


data = load()

names = sorted(data["name"].unique())
chosen = st.sidebar.multiselect("Restaurant", names, default=names)
statuses = sorted(data["status"].unique())
status = st.sidebar.multiselect("Status", statuses, default=statuses)

view = data[data["name"].isin(chosen) & data["status"].isin(status)]

c1, c2, c3 = st.columns(3)
c1.metric("Orders", len(view))
c2.metric("Revenue (Rs)", int(view["amount"].sum()))
c3.metric("Median amount (Rs)", float(view["amount"].median()) if len(view) else 0.0)

left, right = st.columns(2)
with left:
    st.subheader("Revenue by restaurant")
    fig, ax = plt.subplots()
    rev = view.groupby("name")["amount"].sum().sort_values(ascending=False)
    ax.bar(rev.index, rev.values)
    ax.set_ylabel("Revenue (Rs)")
    plt.xticks(rotation=30, ha="right")
    st.pyplot(fig)
with right:
    st.subheader("Order amount distribution")
    fig2, ax2 = plt.subplots()
    ax2.hist(view["amount"], bins=5)
    ax2.set_xlabel("Amount (Rs)")
    ax2.set_ylabel("Orders")
    st.pyplot(fig2)

st.dataframe(view)
