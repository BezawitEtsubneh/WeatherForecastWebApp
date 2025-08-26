import { useState, useEffect } from 'react';
import './App.scss';
// import CurrentWeather from './components/CurrentWeather';
// import HourlyForcast from './components/HourlyForcast';
// import DailyForcast from './components/DailyForcast';
import Search from './components/Search';

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    const savedMode = localStorage.getItem('theme');
    if (savedMode) return savedMode === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [weatherData, setWeatherData] = useState(null);
  const [location, setLocation] = useState('london');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [placeId, setPlaceId] = useState('london'); // Store the actual place_id

  // Toggle theme function
  const toggleTheme = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('theme', newMode ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', newMode ? 'dark' : 'light');
  };

  // Function to find place_id from location name
  const findPlaceId = async (locationName) => {
    try {
      const apiKey = import.meta.env.VITE_METEOSOURCE_API_KEY;
      if (!apiKey) {
        throw new Error('API key is missing');
      }

      const response = await fetch(
        `https://www.meteosource.com/api/v1/free/find_places?text=${encodeURIComponent(locationName)}&key=${apiKey}`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data && data.length > 0) {
        // Return the first result's place_id
        return data[0].place_id;
      } else {
        throw new Error('No locations found with that name.');
      }
    } catch (err) {
      setError('Failed to find location. Please try again.');
      console.error('Find places error:', err);
      return null;
    }
  };

  // Fetch weather data
  useEffect(() => {
    const fetchWeatherData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // First find the correct place_id
        const foundPlaceId = await findPlaceId(location);
        if (!foundPlaceId) {
          throw new Error(`Location '${location}' not found`);
        }
        
        setPlaceId(foundPlaceId);
        
        const apiKey = import.meta.env.VITE_METEOSOURCE_API_KEY;
        const apiUrl = `https://www.meteosource.com/api/v1/free/point?place_id=${foundPlaceId}&key=${apiKey}&sections=current,hourly,daily`;
        
        const response = await fetch(apiUrl);
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.detail || 'Failed to fetch weather data');
        }
        
        const data = await response.json();
        setWeatherData(data);
      } catch (err) {
        setError(err.message);
        console.error('Weather fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    if (location) {
      fetchWeatherData();
    }
  }, [location]);

  // Set initial theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  return (
    <div className={`App ${darkMode ? 'dark-theme' : 'light-theme'}`}>
      <header className="app-header">
        <h1>Weather Forecast</h1>
        <div className="theme-controls">
          <label className="theme-switch">
            <input 
              type="checkbox" 
              checked={darkMode}
              onChange={toggleTheme}
              className="theme-checkbox"
              aria-label="Toggle dark mode"
            />
            <span className="theme-slider">
              <i className="bi bi-sun theme-icon light"></i>
              <i className="bi bi-moon theme-icon dark"></i>
            </span>
          </label>
        </div>
      </header>
      
      <main className="app-content">
        <Search 
          location={location}
          setLocation={setLocation}
          darkMode={darkMode}
        />

        {/* {loading ? (
          <div className="weather-loading">
            <div className="loading-spinner"></div>
            <p>Loading weather data...</p>
          </div>
        ) : error ? (
          <div className="weather-error">
            <i className="bi bi-exclamation-triangle"></i>
            <h3>Error Loading Weather</h3>
            <p>{error}</p>
            <button onClick={() => setLocation('london')}>Reset to London</button>
          </div>
        ) : (
          <>
            <CurrentWeather weatherData={weatherData} darkMode={darkMode} locationName={location} />
            <HourlyForcast weatherData={weatherData} darkMode={darkMode} />
            <DailyForcast weatherData={weatherData} darkMode={darkMode} />
          </>
        )} */}
      </main>
    </div>
  );
}

export default App;