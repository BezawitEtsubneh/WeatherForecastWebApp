// import React from 'react';
// import './Scss/CurrentWeather.scss';

// const CurrentWeather = ({ weatherData }) => {
//   if (!weatherData?.current) return null;

//   // Function to get the correct weather icon filename
//   const getWeatherIcon = (iconNum) => {
//     const icons = {
//       1: 'clear-day.png',
//       2: 'clear-night.png',
//       3: 'partly-cloudy-day.png',
//       4: 'partly-cloudy-night.png',
//       5: 'cloudy.png',
//       6: 'fog.png',
//       7: 'light-rain.png',
//       8: 'rain.png',
//       9: 'heavy-rain.png',
//       10: 'freezing-rain.png',
//       11: 'light-sleet.png',
//       12: 'sleet.png',
//       13: 'light-snow.png',
//       14: 'snow.png',
//       15: 'heavy-snow.png',
//       16: 'rain-shower.png',
//       17: 'snow-shower.png',
//       18: 'light-thunderstorm.png',
//       19: 'thunderstorm.png',
//       20: 'hail.png'
//     };
//     return icons[iconNum] || 'default-weather.png';
//   };

//   // Use relative paths instead of process.env.PUBLIC_URL
//   const getIconPath = (iconNum) => {
//     return `/weather_icons/set04/big/${iconNum}.png`;
//   };

//   const getFallbackIconPath = (iconNum) => {
//     const iconFile = getWeatherIcon(iconNum);
//     return `/weather-icons/${iconFile}`;
//   };

//   const getStatIconPath = (iconName) => {
//     return `/weather-icons/${iconName}.png`;
//   };

//   // Handle undefined icon numbers
//   const iconNum = weatherData.current.icon_num || 1; // Default to clear-day if undefined

//   return (
//     <div className="weather-card current-weather">
//       <div className="weather-header">
//         <h2>Current Weather</h2>
//         <p className="location">{weatherData.place_id}</p>
//       </div>
      
//       <div className="weather-content">
//         {/* Weather Icon using your set04 icons */}
//         <img 
//           src={getIconPath(iconNum)}
//           alt={weatherData.current.summary}
//           className="weather-icon"
//           onError={(e) => {
//             // Fallback to the mapped icon if the direct path fails
//             e.target.src = getFallbackIconPath(iconNum);
//           }}
//         />
        
//         <div className="weather-details">
//           <p className="temperature">{weatherData.current.temperature}°C</p>
//           <p className="conditions">{weatherData.current.summary}</p>
          
//           <div className="weather-stats">
//             <div className="stat">
//               <img 
//                 src={getStatIconPath('wind')} 
//                 alt="Wind" 
//                 className="stat-icon"
//                 onError={(e) => {
//                   e.target.style.display = 'none';
//                 }}
//               />
//               <span>{weatherData.current.wind?.speed || 0} m/s</span>
//             </div>
//             <div className="stat">
//               <img 
//                 src={getStatIconPath('humidity')} 
//                 alt="Humidity" 
//                 className="stat-icon"
//                 onError={(e) => {
//                   e.target.style.display = 'none';
//                 }}
//               />
//               <span>{weatherData.current.humidity || 0}%</span>
//             </div>
//             {/* Add more weather stats as needed */}
//             {weatherData.current.precipitation && (
//               <div className="stat">
//                 <img 
//                   src={getStatIconPath('precipitation')} 
//                   alt="Precipitation" 
//                   className="stat-icon"
//                   onError={(e) => {
//                     e.target.style.display = 'none';
//                   }}
//                 />
//                 <span>{weatherData.current.precipitation.total || 0} mm</span>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default CurrentWeather;