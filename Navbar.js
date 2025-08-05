import React, { useContext } from 'react'; // Import useContext
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext'; // Import our context
import './Navbar.css';
import siteLogo from '../assets/logo.png';

const Navbar = () => {
  // Get state and functions from the context
  const { isAuthenticated, logout } = useContext(AuthContext);

  // Define links for authenticated users
  const authLinks = (
    <ul className="navbar-links">
      <li><Link to="/user-info">My Profile</Link></li>
      <li><Link to="/chat">Chat</Link></li>
      <li><a onClick={logout} href="#!">Logout</a></li>
    </ul>
  );

  // Define links for guests (not logged in)
  const guestLinks = (
    <ul className="navbar-links">
      <li><Link to="/">Home</Link></li>
      <li><Link to="/login">Login</Link></li>
      <li><Link to="/signup">Sign Up</Link></li>
    </ul>
  );

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <Link to="/"><img src={siteLogo} alt="Site Logo" /></Link>
      </div>
      {/* Display the correct set of links based on isAuthenticated state */}
      {isAuthenticated ? authLinks : guestLinks}
    </nav>
  );
};

export default Navbar;