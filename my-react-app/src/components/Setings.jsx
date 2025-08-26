import React, { useState, useEffect } from 'react';
import "bootstrap-icons/font/bootstrap-icons.css";
import './Scss/Setting.scss';

function Settings() {
  const [darkMode, setDarkMode] = useState(false);

  const setDarkmode = () => {
    document.querySelector("body").setAttribute("theme", 'dark-theme');
    localStorage.setItem('theme', 'dark');
    setDarkMode(true);
  };

  const setLightmode = () => {
    document.querySelector("body").setAttribute("theme", 'light-theme');
    localStorage.setItem('theme', 'light');
    setDarkMode(false);
  };

  const toggleTheme = (e) => {
    if (e.target.checked) setDarkmode();
    else setLightmode();
  };

  // Check for saved theme preference on component mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setDarkmode();
    } else {
      setLightmode();
    }
  }, []);

  return (
    <div className="settings-container">
      
    </div>
  );
}

export default Settings;