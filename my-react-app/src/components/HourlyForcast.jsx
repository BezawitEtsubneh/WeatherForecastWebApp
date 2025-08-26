// import React from 'react';

// const getWeatherIcon = (iconNum) => {
//   const icons = {
//     1: 'clear-day.png',
//     2: 'clear-night.png',
//     3: 'partly-cloudy-day.png',
//     4: 'partly-cloudy-night.png',
//     5: 'cloudy.png',
//     6: 'fog.png',
//     7: 'light-rain.png',
//     8: 'rain.png',
//     9: 'heavy-rain.png',
//     10: 'freezing-rain.png',
//     11: 'light-sleet.png',
//     12: 'sleet.png',
//     13: 'light-snow.png',
//     14: 'snow.png',
//     15: 'heavy-snow.png',
//     16: 'rain-shower.png',
//     17: 'snow-shower.png',
//     18: 'light-thunderstorm.png',
//     19: 'thunderstorm.png',
//     20: 'hail.png'
//   };
//   return icons[iconNum] || 'default-weather.png';
// };

// const HourlyForcast = ({ weatherData }) => {
//   if (!weatherData?.hourly?.data) return null;

//   const getIconPath = (iconNum) => {
//     return `/weather_icons/set04/big/${iconNum}.png`;
//   };

//   const getFallbackIconPath = (iconNum) => {
//     const iconFile = getWeatherIcon(iconNum);
//     return `/weather-icons/${iconFile}`;
//   };

//   return (
//     <div className="forecast-container hourly-forecast">
//       <h3>24-Hour Forecast</h3>
//       <div className="forecast-cards">
//         {weatherData.hourly.data.slice(0, 24).map((hour) => (
//           <div key={hour.date} className="forecast-card">
//             <p className="time">{new Date(hour.date).getHours()}:00</p>
//             <img 
//               src={getIconPath(hour.icon_num)}
//               alt={hour.weather}
//               onError={(e) => {
//                 e.target.src = getFallbackIconPath(hour.icon_num);
//               }}
//             />
//             <p className="temp">{hour.temperature}°C</p>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default HourlyForcast;
import React from 'react';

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

const HourlyForecast = ({ weatherData }) => {
  if (!weatherData?.hourly?.data) return null;

  const getIconPath = (iconNum) => {
    return `/weather_icons/set04/big/${iconNum}.png`;
  };

  const getFallbackIconPath = (iconNum) => {
    const iconFile = getWeatherIcon(iconNum);
    return `/weather-icons/${iconFile}`;
  };

  return (
    <div className="forecast-container hourly-forecast">
      <h3>24-Hour Forecast</h3>
      <div className="forecast-cards">
        {weatherData.hourly.data.slice(0, 24).map((hour) => {
          // Get the icon number from various possible property names
          const iconNum = hour.icon_num || hour.weatherIcon || hour.icon || 1;
          
          // Get the weather description from various possible property names
          const weatherDescription = hour.weather || hour.condition || hour.summary || 'Unknown';
          
          return (
            <div key={hour.date || hour.time} className="forecast-card">
              <p className="time">{new Date(hour.date || hour.time).getHours()}:00</p>
              <img 
                src={getIconPath(iconNum)}
                alt={weatherDescription}
                onError={(e) => {
                  e.target.src = getFallbackIconPath(iconNum);
                }}
              />
              <p className="temp">{hour.temperature}°C</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HourlyForecast;