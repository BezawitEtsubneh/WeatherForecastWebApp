import React from 'react';
import Place from './Place';
import Search from './Search';
import Setings from './Setings';
import './Scss/Header.scss';

function Header() {
  return (
    <div className="header">
      <Place/>
      <Search/> 
      <Setings/> 
    </div>
  );
}

export default Header;