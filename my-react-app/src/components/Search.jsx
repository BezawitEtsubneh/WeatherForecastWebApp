import React, { useState, useEffect } from 'react';
import './scss/Search.scss';

const Search = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [forecastData, setForecastData] = useState([]);
  const [hourlyData, setHourlyData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const apiKey = import.meta.env.VITE_METEOSOURCE_API_KEY;

  // Function to find place_id using the API
  const findPlaceId = async (locationName) => {
    if (!apiKey) {
      setError('API key is missing. Please check your environment variables.');
      return null;
    }

    try {
      const response = await fetch(
        `https://www.meteosource.com/api/v1/free/find_places?text=${encodeURIComponent(locationName)}&key=${apiKey}`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data && data.length > 0) {
        // Return the first result's place_id and name
        return {
          place_id: data[0].place_id,
          name: data[0].name || locationName
        };
      } else {
        throw new Error('No locations found with that name. Please try a different location.');
      }
    } catch (err) {
      setError(err.message || 'Failed to find location. Please try again.');
      console.error('Find places error:', err);
      return null;
    }
  };

  // Function to fetch weather data from the API
  const fetchWeatherData = async (locationInput) => {
    if (!apiKey) {
      setError('API key is missing. Please check your environment variables.');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      // First, get the correct place_id
      const placeInfo = await findPlaceId(locationInput);
      
      if (!placeInfo) {
        throw new Error(`Location '${locationInput}' not found. Please try a different name.`);
      }

      // Then fetch weather data using the place_id
      const apiUrl = `https://www.meteosource.com/api/v1/free/point?place_id=${placeInfo.place_id}&key=${apiKey}&sections=current,hourly,daily`;
      console.log('Fetching from:', apiUrl);
      
      const response = await fetch(apiUrl);
      const data = await response.json();
      
      if (!response.ok) {
        if (response.status === 400 || response.status === 404) {
          throw new Error(`Weather data for '${locationInput}' is not available. Try a different city.`);
        } else if (response.status === 401) {
          throw new Error('Invalid API key. Please check your API configuration.');
        } else if (response.status === 429) {
          throw new Error('Too many requests. Please wait a moment before trying again.');
        } else {
          throw new Error(data.message || 'Failed to fetch weather data. Please try again later.');
        }
      }
      
      console.log('API Response:', data);
      
      // Add to recent searches
      addToRecentSearches(placeInfo.name, placeInfo.place_id);
      addToSearchHistory(placeInfo.name);
      
      // Transform the API response to match the expected format
      const transformedData = {
        place_id: data.name || placeInfo.name,
        current: {
          temperature: Math.round(data.current?.temperature || 0),
          summary: data.current?.summary || 'No data',
          icon_num: mapIconToNumber(data.current?.icon),
          wind: {
            speed: data.current?.wind?.speed || 0
          },
          humidity: data.current?.humidity || 0,
          precipitation: {
            total: data.current?.precipitation?.total || 0
          }
        },
        // Add hourly data to the transformed data
        hourly: {
          data: data.hourly?.data || []
        }
      };
      
      setWeatherData(transformedData);
      
      // Transform forecast data for 7 days if available
      if (data.daily && data.daily.data) {
        const transformedForecast = data.daily.data.slice(0, 7).map(day => ({
          date: new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
          maxTemp: Math.round(day.all_day?.temperature_max || 0),
          minTemp: Math.round(day.all_day?.temperature_min || 0),
          condition: day.summary,
          icon: day.icon,
          icon_num: mapIconToNumber(day.icon)
        }));
        setForecastData(transformedForecast);
      }
      
      // Set hourly data for 24-hour forecast
      if (data.hourly && data.hourly.data) {
        // Get the next 24 hours of data
        const next24Hours = data.hourly.data.slice(0, 24).map(hour => ({
          date: hour.date,
          temperature: Math.round(hour.temperature || 0),
          icon_num: mapIconToNumber(hour.icon),
          summary: hour.summary || 'No data'
        }));
        setHourlyData(next24Hours);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch weather data. Please try again.');
      console.error('API Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle search input changes
  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setShowSuggestions(value.length > 1);
    
    // Filter recent searches for suggestions
    if (value.length > 1) {
      const filteredSuggestions = recentSearches.filter(city => 
        city.name.toLowerCase().includes(value.toLowerCase())
      );
      setSuggestions(filteredSuggestions);
    } else {
      setSuggestions([]);
    }
  };

  // Handle search form submission
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      fetchWeatherData(searchTerm);
      setShowSuggestions(false);
    }
  };

  // Add to recent searches (stored in localStorage)
  const addToRecentSearches = (name, placeId) => {
    const newSearch = { name, place_id: placeId };
    const updatedSearches = [
      newSearch,
      ...recentSearches.filter(item => item.place_id !== placeId)
    ].slice(0, 5); // Keep only 5 most recent
    
    setRecentSearches(updatedSearches);
    localStorage.setItem('recentSearches', JSON.stringify(updatedSearches));
  };

  // Add to search history
  const addToSearchHistory = (name) => {
    const updatedHistory = [
      name,
      ...searchHistory.filter(item => item !== name)
    ].slice(0, 10);
    
    setSearchHistory(updatedHistory);
    localStorage.setItem('searchHistory', JSON.stringify(updatedHistory));
  };

  // Load recent searches from localStorage on component mount
  useEffect(() => {
    const savedSearches = localStorage.getItem('recentSearches');
    const savedHistory = localStorage.getItem('searchHistory');
    
    if (savedSearches) {
      setRecentSearches(JSON.parse(savedSearches));
    }
    
    if (savedHistory) {
      setSearchHistory(JSON.parse(savedHistory));
    }
    
    // Load default location (London) on initial render
    fetchWeatherData('London');
  }, []);

  // Helper function to map API icons to your icon number system
  const mapIconToNumber = (icon) => {
    const iconMap = {
      'clear-day': 1,
      'clear-night': 2,
      'partly-cloudy-day': 3,
      'partly-cloudy-night': 4,
      'cloudy': 5,
      'fog': 6,
      'rain': 8,
      'snow': 14,
      'sleet': 11,
      'wind': 5,
      'thunderstorm': 19,
      'mostly-cloudy': 5,
      'scattered-clouds': 5,
      'broken-clouds': 5,
      'overcast': 5,
      'showers': 8,
      'light-rain': 7,
      'heavy-rain': 9,
      'freezing-rain': 10,
      'light-snow': 13,
      'heavy-snow': 15,
      'thunderstorm-with-rain': 19,
      'thunderstorm-with-hail': 19
    };
    
    return iconMap[icon] || 1; // Default to clear-day
  };

  // Function to get the correct weather icon filename
  const getWeatherIcon = (iconNum) => {
    const icons = {
      1: 'clear-day.png',
      2: 'clear-night.png',
      3: 'partly-cloudy-day.png',
      4: 'partly-cloudy-night.png',
      5: 'cloudy.png',
      6: 'fog.png',
      7: 'light-rain.png',
      8: 'rain.png',
      9: 'heavy-rain.png',
      10: 'freezing-rain.png',
      11: 'light-sleet.png',
      12: 'sleet.png',
      13: 'light-snow.png',
      14: 'snow.png',
      15: 'heavy-snow.png',
      16: 'rain-shower.png',
      17: 'snow-shower.png',
      18: 'light-thunderstorm.png',
      19: 'thunderstorm.png',
      20: 'hail.png'
    };
    return icons[iconNum] || 'default-weather.png';
  };

  // Use relative paths instead of process.env.PUBLIC_URL
  const getIconPath = (iconNum) => {
    return `/weather_icons/set04/big/${iconNum}.png`;
  };

  const getFallbackIconPath = (iconNum) => {
    const iconFile = getWeatherIcon(iconNum);
    return `/weather-icons/${iconFile}`;
  };

  const getStatIconPath = (iconName) => {
    return `/weather-icons/${iconName}.png`;
  };

  return (
    <div className="weather-app">
      <header className="app-header">
        <h1>Global Weather Forecast</h1>
        <p>Get accurate weather information for locations worldwide</p>
      </header>
      
      <div className="search-container">
        <form onSubmit={handleSearch} className="search-form">
          <div className="search-input-container">
            <i className="search-icon">🔍</i>
            <input
              type="text"
              placeholder="Search for any city worldwide (e.g., Tokyo, Mumbai, Cairo)..."
              value={searchTerm}
              onChange={handleInputChange}
              className="search-input"
            />
            {showSuggestions && suggestions.length > 0 && (
              <div className="suggestions-dropdown">
                {suggestions.map((city, index) => (
                  <div
                    key={index}
                    className="suggestion-item"
                    onClick={() => {
                      setSearchTerm(city.name);
                      fetchWeatherData(city.name);
                      setShowSuggestions(false);
                    }}
                  >
                    {city.name}
                  </div>
                ))}
              </div>
            )}
          </div>
          <button type="submit" className="search-button" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
        
        {searchHistory.length > 0 && (
          <div className="search-history">
            <p>Recent searches: </p>
            {searchHistory.map((city, index) => (
              <button
                key={index}
                onClick={() => {
                  setSearchTerm(city);
                  fetchWeatherData(city);
                }}
                className="history-chip"
              >
                {city}
              </button>
            ))}
          </div>
        )}
      </div>
      
      {loading && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading weather data...</p>
        </div>
      )}
      
      {error && (
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h3>Unable to Load Weather Data</h3>
          <p>{error}</p>
          
          <div className="error-suggestions">
            <p>Try these tips:</p>
            <ul>
              <li>Check your internet connection</li>
              <li>Make sure you've entered a valid city name</li>
              <li>Try a larger nearby city if your location isn't working</li>
              <li>Wait a moment and try again if you've made several requests</li>
            </ul>
          </div>
          
          <button onClick={() => setError('')} className="dismiss-button">Dismiss</button>
        </div>
      )}
      
      {weatherData && weatherData.current && (
        <>
          <div className="weather-card current-weather">
            <div className="weather-header">
              <h2>Current Weather</h2>
              <p className="location">{weatherData.place_id}</p>
            </div>
            
            <div className="weather-content">
              <img 
                src={getIconPath(weatherData.current.icon_num)}
                alt={weatherData.current.summary}
                className="weather-icon"
                onError={(e) => {
                  e.target.src = getFallbackIconPath(weatherData.current.icon_num);
                }}
              />
              
              <div className="weather-details">
                <p className="temperature">{weatherData.current.temperature}°C</p>
                <p className="conditions">{weatherData.current.summary}</p>
                
                <div className="weather-stats">
                  <div className="stat">
                    <img 
                      src={getStatIconPath('wind')} 
                      alt="Wind" 
                      className="stat-icon"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                    <span>{weatherData.current.wind?.speed || 0} m/s</span>
                  </div>
                  <div className="stat">
                    <img 
                      src={getStatIconPath('humidity')} 
                      alt="Humidity" 
                      className="stat-icon"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                    <span>{weatherData.current.humidity || 0}%</span>
                  </div>
                  {weatherData.current.precipitation && (
                    <div className="stat">
                      <img 
                        src={getStatIconPath('precipitation')} 
                        alt="Precipitation" 
                        className="stat-icon"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                      <span>{weatherData.current.precipitation.total || 0} mm</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          
          {/* 24-Hour Forecast Section */}
          {hourlyData.length > 0 && (
            <div className="forecast-section hourly-forecast">
              <h3>24-Hour Forecast</h3>
              <div className="forecast-container">
                {hourlyData.map((hour, index) => (
                  <div key={index} className="forecast-card">
                    <p className="forecast-time">
                      {new Date(hour.date).toLocaleTimeString([], { hour: '2-digit' })}
                    </p>
                    <img 
                      src={getIconPath(hour.icon_num)}
                      alt={hour.summary}
                      className="forecast-icon"
                      onError={(e) => {
                        e.target.src = getFallbackIconPath(hour.icon_num);
                      }}
                    />
                    <p className="forecast-temp">{hour.temperature}°C</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* 7-Day Forecast Section */}
          {forecastData.length > 0 && (
            <div className="forecast-section">
              <h3>7-Day Forecast</h3>
              <div className="forecast-container">
                {forecastData.map((day, index) => (
                  <div key={index} className="forecast-card">
                    <p className="forecast-date">{day.date}</p>
                    <img 
                      src={getIconPath(day.icon_num)}
                      alt={day.condition}
                      className="forecast-icon"
                      onError={(e) => {
                        e.target.src = getFallbackIconPath(day.icon_num);
                      }}
                    />
                    <div className="forecast-temp">
                      <span className="max-temp">{day.maxTemp}°</span>
                      <span className="min-temp">{day.minTemp}°</span>
                    </div>
                    <p className="forecast-condition">{day.condition}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
      
      <div className="api-info">
        <p>Using Meteosource Weather API</p>
        <p className="api-note">
          Note: Some remote locations might not be available in the database. 
          Try searching for the nearest major city if your location isn't found.
        </p>
      </div>
    </div>
  );
};

export default Search;