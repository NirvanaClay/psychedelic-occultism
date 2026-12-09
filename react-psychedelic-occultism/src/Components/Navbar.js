import React, { useState, useEffect, useRef } from 'react';
import {
  Link,
  useNavigate,
  useLocation,
} from 'react-router-dom';

import { useAuth } from '../Hooks/useAuth';
import { getEntityUrl } from '../config/entityRoutes';

import EntitySearch from './EntitySearch';

import '../Styles/navbar.scss';

const NavBar = () => {
  const { user, isLoggedIn, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [isExploreOpen, setIsExploreOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isMySpaceOpen, setIsMySpaceOpen] = useState(false);

  const [searchKey, setSearchKey] = useState(0);
  const searchRef = useRef(null);

  const handleLogout = () => {
    logout();
    setIsMySpaceOpen(false);
    navigate('/');
  };

  const handleSearchSelect = (entity) => {
    const url = getEntityUrl(entity);

    if (url) {
      navigate(url);
      setSearchKey((current) => current + 1);
    } else {
      console.warn('No route configured for entity:', entity);
    }
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setSearchKey((current) => current + 1);
      }
    };

    const handleEscape = (event) => {
      if (
        event.key === 'Escape' &&
        searchRef.current?.contains(document.activeElement)
      ) {
        setSearchKey((current) => current + 1);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener(
        'mousedown',
        handleOutsideClick
      );

      document.removeEventListener(
        'keydown',
        handleEscape
      );
    };
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <Link to="/">PsyOcc</Link>
      </div>

      <ul className="navbar-links">
        <li
          className="dropdown"
          onMouseEnter={() => setIsExploreOpen(true)}
          onMouseLeave={() => setIsExploreOpen(false)}
        >
          <span className="dropdown-title">Explore ▼</span>

          {isExploreOpen && (
            <ul className="dropdown-menu">
              <li><Link to="/spirituality">Spiritual Systems</Link></li>
              <li><Link to="/people">People</Link></li>
              <li><Link to="/sources">Sources</Link></li>
              <li><Link to="/concepts">Concepts</Link></li>
              <li><Link to="/techniques">Techniques</Link></li>
              <li><Link to="/experiences">Experiences</Link></li>
              <li><Link to="/substances">Substances</Link></li>
              <li><Link to="/reports">Reports</Link></li>
              <li><Link to="/writings">Writings</Link></li>
              <li><Link to="/webs">Webs</Link></li>
            </ul>
          )}
        </li>

        <li
          className="dropdown"
          onMouseEnter={() => setIsCreateOpen(true)}
          onMouseLeave={() => setIsCreateOpen(false)}
        >
          <span className="dropdown-title">Create ▼</span>

          {isCreateOpen && (
            <ul className="dropdown-menu">
              <li><Link to="/webs/create">New Web</Link></li>
              <li><Link to="/reports/create">Share Experience</Link></li>
              <li><Link to="/writings/create">New Writing</Link></li>
              <li><Link to="/experiences/create">New Experiential Element</Link></li>
              <li><Link to="/frameworks/create">Contribute Framework</Link></li>
            </ul>
          )}
        </li>

        {isLoggedIn && (
          <li
            className="dropdown"
            onMouseEnter={() => setIsMySpaceOpen(true)}
            onMouseLeave={() => setIsMySpaceOpen(false)}
          >
            <span className="dropdown-title">My Space ▼</span>

            {isMySpaceOpen && (
              <ul className="dropdown-menu">
                <li>
                  <Link
                    to={`/users/${user._id}`}
                    onClick={() => setIsMySpaceOpen(false)}
                  >
                    My Profile
                  </Link>
                </li>

                <li><Link to="/my-space/webs">My Webs</Link></li>
                <li><Link to="/my-space/saved">Saved Items</Link></li>
                <li><Link to="/my-space/drafts">Drafts</Link></li>
                <li><Link to="/my-space/contributions">Contributions</Link></li>
              </ul>
            )}
          </li>
        )}

        <li
          className="navbar-search"
          ref={searchRef}
        >
          <EntitySearch
            key={searchKey}
            onSelect={handleSearchSelect}
            allowCreate={false}
            autoFocus={false}
            placeholder="Search..."
            variant="navbar"
          />
        </li>

        {isLoggedIn ? (
          <li>
            <span onClick={handleLogout}>Logout</span>
          </li>
        ) : (
          <>
            <li><Link to="/register">Register</Link></li>

            <li>
              <Link
                to="/login"
                state={{
                  from:
                    location.pathname +
                    location.search +
                    location.hash
                }}
              >
                Login
              </Link>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default NavBar;