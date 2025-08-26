import React from 'react';
import './Scss/Forcast.scss';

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

const DailyForcast = ({ weatherData }) => {
  // Debug: Check what data you're actually receiving
  console.log('Daily weather data:', weatherData?.daily?.data);
  
  if (!weatherData?.daily?.data) return null;

  const getIconPath = (iconNum) => {
    return `/weather_icons/set04/big/${iconNum}.png`;
  };

  const getFallbackIconPath = (iconNum) => {
    const iconFile = getWeatherIcon(iconNum);
    return `/weather-icons/${iconFile}`;
  };

  return (
    <div className="forecast-container daily-forecast">
      <h3>7-Day Forecast</h3>
      <div className="forecast-cards">
        {weatherData.daily.data.slice(0, 7).map((day, index) => {
          // Debug each day object
          console.log('Day data:', day);
          
          // Try to get icon number from various possible property names
          const iconNum = day.icon_num || day.icon || day.weatherIcon || 1;
          
          // Try to get weather description from various possible property names
          const weatherDescription = day.weather || day.summary || 'Weather';
          
          return (
            <div key={day.day || index} className="forecast-card">
              <p className="day">{new Date(day.day).toLocaleDateString('en', { weekday: 'short' })}</p>
              <img 
                src={getIconPath(iconNum)}
                alt={weatherDescription}
                onError={(e) => {
                  console.log('Icon failed to load, trying fallback');
                  e.target.src = getFallbackIconPath(iconNum);
                }}
              />
              <div className="temps">
                <span className="max">{day.all_day?.temperature_max || day.temp_max || 'N/A'}°</span>
                <span className="min">{day.all_day?.temperature_min || day.temp_min || 'N/A'}°</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DailyForcast;