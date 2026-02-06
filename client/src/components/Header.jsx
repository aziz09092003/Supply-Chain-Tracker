import React from 'react';
import { Link } from 'react-router-dom';
import { ConnectButton } from '@rainbow-me/rainbowkit';

const Header = () => {
  return (
    <header className="bg-white shadow-sm">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">T</span>
            </div>
            <span className="text-xl font-bold text-gray-900">TrustChain</span>
          </Link>

          <div className="flex items-center space-x-6">
            <Link to="/scan" className="text-gray-600 hover:text-primary-600">
              Scan QR
            </Link>
            <Link to="/" className="text-gray-600 hover:text-primary-600">
              Home
            </Link>
            <ConnectButton />
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
