import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import { jwtDecode } from 'jwt-decode';
import axios from 'axios';

import { useAuth } from "./Hooks/useAuth";

import Navbar from './Components/Navbar'
import Home from './Components/Home'
import Tree from './Components/Tree'
import TreeElement from './Components/TreeElement'
import Psychedelics from './Components/Psychedelics'
import Report from './Components/Report'
import Reports from './Components/Reports'
import ReportShare from './Components/ReportShare'
import SpiritualityList from './Components/SpiritualityList'
import Spirituality from './Components/Spirituality'
import Techniques from './Components/TechniqueList'
import Technique from './Components/Technique'
import Summary from './Components/Summary'
import Source from './Components/Source'
import Sources from './Components/Sources'
import People from './Components/People'
import Person from './Components/Person'
import Concept from './Components/Concept'
import Concepts from './Components/Concepts'
import Quote from './Components/Quote';
import Writings from './Components/Writings';
import Writing from './Components/Writing'
import CreateWriting from './Components/CreateWriting'
import CreateSummary from './Components/CreateSummary'
import Experience from './Components/Experience';
import Experiences from './Components/Experiences';
import Substance from './Components/Substance';
import Substances from './Components/Substances';
import EntityCreate from './Components/EntityCreate';
import WebList from './Components/WebList'
import Web from './Components/Web'
import WebCreate from './Components/WebCreate';
import UserProfile from './Components/userProfile';
import Register from './Components/Register'
import Login from './Components/Login'
import { AssociationProvider } from './Context/AssociationContext';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState()
  const [activeDropdownId, setActiveDropdownId] = useState(null);

  const { logout } = useAuth(user, setUser);

  const checkLogin = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setUser(null);
      return;
    }

    try {
      const res = await axios.get(
        "http://localhost:3001/api/auth/me",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUser(res.data);
    } catch (err) {
      console.error("Error checking login:", err);

      localStorage.removeItem("token");
      setUser(null);
    }
  };

// Check authentication when the application loads
useEffect(() => {
  checkLogin();
}, []);

// Automatically log out when the token expires
useEffect(() => {
  const token = localStorage.getItem('token');

  if (!token || !user) return;

  let timeout;

  const logoutIfExpired = () => {
    try {
      const { exp } = jwtDecode(token);

      if (!exp || Date.now() >= exp * 1000) {
        localStorage.removeItem('token');
        setUser(null);
      }
    } catch (err) {
      localStorage.removeItem('token');
      setUser(null);
    }
  };

  try {
    const { exp } = jwtDecode(token);

    if (!exp) {
      logoutIfExpired();
    } else {
      const timeRemaining = exp * 1000 - Date.now();

      if (timeRemaining <= 0) {
        logoutIfExpired();
      } else {
        timeout = setTimeout(logoutIfExpired, timeRemaining);
      }
    }
  } catch (err) {
    logoutIfExpired();
  }

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      logoutIfExpired();
    }
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);

  return () => {
    clearTimeout(timeout);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
}, [user]);
  
  useEffect(() => {
    const handleAuthLogout = () => {
      setUser(null);
    };

    window.addEventListener('auth:logout', handleAuthLogout);

    return () => {
      window.removeEventListener('auth:logout', handleAuthLogout);
    };
  }, []);

  useEffect(() => {
    setIsLoggedIn(!!user);
  }, [user]);
  
  return (
    <Router>
      <AssociationProvider>
        <Navbar isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} user={user} setUser={setUser} />
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path="/tree" element={<Tree />} />
          <Route path="/tree/:name" element={<TreeElement />} />
          <Route path="/psychedelics" element={<Psychedelics />} />
          <Route path="/sources" element={<Sources />} />
          <Route path="/sources/:id" element={<Source />} />
          <Route path="/people" element={<People />} />
          <Route path="/people/:slug" element={<Person activeDropdownId={activeDropdownId} setActiveDropdownId={setActiveDropdownId} />} />
          <Route path="/concepts" element={<Concepts />} />
          <Route path="/concepts/:slug" element={<Concept user={user} />} />
          <Route path="/concepts/create" element={<EntityCreate entityType="Concept" />} />
          <Route path="/eeports" element={<Reports />} />
          <Route path="/eeports/:id" element={<Report user={user} />} />
          <Route path="/techniques" element={<Techniques />} />
          <Route path="/techniques/:slug" element={<Technique />} />
          <Route path="/spirituality" element={<SpiritualityList />} />
          <Route path="/spirituality/:id" element={<Spirituality />} />
          <Route path="/spirituality/:id1/summaries/:id2" element={<Summary />} />
          <Route path="/spirituality/:id1/sources/:id2" element={<Source />} />
          <Route path="/quotes/:id" element={<Quote />} />
          <Route path="/spirituality/:id/create-summary" element={<CreateSummary />} />
          <Route path="/writings" element={<Writings />} />
          <Route path="/writings/create" element={<CreateWriting />} />
          <Route path="/writings/:id" element={<Writing user={user} />} />
          <Route path="/reports/create" element={<ReportShare />} />
          <Route path="/experiences" element={<Experiences />} />
          <Route path="/experiences/:slug" element={<Experience user={user} />} />
          <Route path="/experiences/create" element={<EntityCreate entityType="Experience" />} />
          <Route path="/substances" element={<Substances />} />
          <Route path="/substances/:slug" element={<Substance />} />
          <Route path="/my-space/webs" element={<WebList />} />
          <Route path="/webs/create" element={<WebCreate />} />
          <Route path="/webs/:id" element={<Web />} />
          <Route path="/users/:id" element={<UserProfile />} />
          <Route path="/register" element={<Register setUser={setUser} />} />
          <Route path="/login" element={<Login setIsLoggedIn={setIsLoggedIn} user={user} setUser={setUser} />} />
        </Routes>
      </AssociationProvider>
    </Router>
  );
}

export default App;
