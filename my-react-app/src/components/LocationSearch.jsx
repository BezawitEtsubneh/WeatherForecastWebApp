import { useState } from 'react';
import './Scss/LocatioSearch.scss';

const LocationSearch = ({ location, setLocation, darkMode }) => {
  const [inputValue, setInputValue] = useState(location);
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Sample popular locations - in a real app you'd fetch these from the API
  const popularLocations = [
    { id: 'london', name: 'London, UK' },
    { id: 'new-york', name: 'New York, USA' },
    { id: 'tokyo', name: 'Tokyo, Japan' },
    { id: 'paris', name: 'Paris, France' },
    { id: 'sydney', name: 'Sydney, Australia' }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocation(inputValue.trim());
  };

  const handleSuggestionClick = (placeId) => {
    setLocation(placeId);
    setInputValue(placeId);
    setSuggestions([]);
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInputValue(value);
    
    // Show suggestions when typing
    if (value.length > 2) {
      setIsSearching(true);
      // In a real app, you would fetch suggestions from the API here
      // For now we'll filter our popular locations
      const filtered = popularLocations.filter(loc => 
        loc.name.toLowerCase().includes(value.toLowerCase())
      );
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  };

  return (
    <div className={`location-search ${darkMode ? 'dark' : 'light'}`}>
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-input-container">
          <input
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            placeholder="Search for a city..."
            aria-label="Search for a city"
            className="search-input"
          />
          <button type="submit" className="search-button">
            <i className="bi bi-search"></i>
          </button>
        </div>
      </form>

      {suggestions.length > 0 && (
        <div className="suggestions-dropdown">
          {suggestions.map((location) => (
            <div
              key={location.id}
              className="suggestion-item"
              onClick={() => handleSuggestionClick(location.id)}
            >
              {location.name}
            </div>
          ))}
        </div>
      )}

      <div className="popular-locations">
        <p>Popular locations:</p>
        <div className="popular-tags">
          {popularLocations.map((loc) => (
            <button
              key={loc.id}
              className="location-tag"
              onClick={() => handleSuggestionClick(loc.id)}
            >
              {loc.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LocationSearch;