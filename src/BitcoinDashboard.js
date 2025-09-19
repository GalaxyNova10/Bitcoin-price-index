import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, TimeScale
} from 'chart.js';
import 'chartjs-adapter-date-fns';
import './BitcoinDashboard.css'; // We'll create this next

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, TimeScale);

const API_URL_CURRENT = 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd,gbp,eur';
const API_URL_HISTORICAL = 'https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=30&interval=daily';

const currencySymbols = { usd: '$', gbp: '£', eur: '€' };

function BitcoinDashboard() {
  const [priceData, setPriceData] = useState(null);
  const [historicalData, setHistoricalData] = useState(null);
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [lastPrice, setLastPrice] = useState(null);
  const [priceChange, setPriceChange] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const [currentPriceResponse, historicalPriceResponse] = await Promise.all([
        axios.get(API_URL_CURRENT),
        axios.get(API_URL_HISTORICAL)
      ]);

      const currentRate = currentPriceResponse.data.bitcoin[selectedCurrency.toLowerCase()];
      setLastPrice(prevLastPrice => {
        if (prevLastPrice && prevLastPrice !== currentRate) {
          setPriceChange(currentRate > prevLastPrice ? 'up' : 'down');
        }
        return currentRate;
      });
      setPriceData(currentPriceResponse.data);

      const chartData = {
        labels: historicalPriceResponse.data.prices.map(price => new Date(price[0])),
        datasets: [{
          label: `Bitcoin Price (last 30 days in USD)`,
          data: historicalPriceResponse.data.prices.map(price => price[1]),
          borderColor: '#f0b90b',
          backgroundColor: 'rgba(240, 185, 11, 0.2)',
          fill: true,
          tension: 0.1
        }]
      };
      setHistoricalData(chartData);
      setError(null);
    } catch (err) {
      setError('Failed to fetch data. The API may be unavailable.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedCurrency]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const getPriceChangeClass = () => {
    if (priceChange === 'up') return 'price-up';
    if (priceChange === 'down') return 'price-down';
    return '';
  };
  
  const chartOptions = { scales: { x: { type: 'time', time: { unit: 'day' } } } };

  if (isLoading) {
    return <div className="status-container">Loading Bitcoin Data...</div>;
  }
  if (error) {
    return <div className="status-container">{error}</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="card">
        <header className="card-header">
          <h1>Bitcoin Price Index</h1>
          <div className="currency-selector">
            {['USD', 'GBP', 'EUR'].map(currency => (
              <button key={currency} className={selectedCurrency === currency ? 'active' : ''} onClick={() => setSelectedCurrency(currency)}>
                {currency}
              </button>
            ))}
          </div>
        </header>
        <main className="card-body">
          {priceData && (
            <>
              <div className={`price-display ${getPriceChangeClass()}`}>
                <span className="currency-symbol">{currencySymbols[selectedCurrency.toLowerCase()]}</span>
                {priceData.bitcoin[selectedCurrency.toLowerCase()].toLocaleString()}
                {priceChange === 'up' && <span className="change-arrow">▲</span>}
                {priceChange === 'down' && <span className="change-arrow">▼</span>}
              </div>
              <p className="last-updated">Real-time data from CoinGecko</p>
            </>
          )}
          <div className="chart-container">
            {historicalData && <Line data={historicalData} options={chartOptions} />}
          </div>
        </main>
      </div>
    </div>
  );
}

export default BitcoinDashboard;