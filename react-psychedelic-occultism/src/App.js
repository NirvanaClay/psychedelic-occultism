import React, { useState } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
} from 'react-router-dom';

import { useAuth } from './Hooks/useAuth';
import { AuthProvider } from './Context/AuthContext';
import { AssociationProvider } from './Context/AssociationContext';

import Navbar from './Components/Navbar';
import Home from './Components/Home';
import Tree from './Components/Tree';
import TreeElement from './Components/TreeElement';
import Psychedelics from './Components/Psychedelics';
import Report from './Components/Report';
import Reports from './Components/Reports';
import ReportShare from './Components/ReportShare';
import SpiritualityList from './Components/SpiritualityList';
import Spirituality from './Components/Spirituality';
import Techniques from './Components/TechniqueList';
import Technique from './Components/Technique';
import Summary from './Components/Summary';
import Source from './Components/Source';
import Sources from './Components/Sources';
import People from './Components/People';
import Person from './Components/Person';
import Concept from './Components/Concept';
import Concepts from './Components/Concepts';
import Quote from './Components/Quote';
import Writings from './Components/Writings';
import Writing from './Components/Writing';
import CreateWriting from './Components/CreateWriting';
import CreateSummary from './Components/CreateSummary';
import Experience from './Components/Experience';
import Experiences from './Components/Experiences';
import Substance from './Components/Substance';
import Substances from './Components/Substances';
import EntityCreate from './Components/EntityCreate';
import WebList from './Components/WebList';
import Web from './Components/Web';
import WebCreate from './Components/WebCreate';
import UserProfile from './Components/userProfile';
import Register from './Components/Register';
import Login from './Components/Login';

function AppContent() {
  const { user, loading } = useAuth();

  const [activeDropdownId, setActiveDropdownId] =
    useState(null);

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <AssociationProvider>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/tree" element={<Tree />} />

        <Route
          path="/tree/:name"
          element={<TreeElement />}
        />

        <Route
          path="/psychedelics"
          element={<Psychedelics />}
        />

        <Route
          path="/sources"
          element={<Sources />}
        />

        <Route
          path="/sources/:id"
          element={<Source user={user} />}
        />

        <Route
          path="/sources/create"
          element={<EntityCreate entityType="Source" />}
        />

        <Route path="/people" element={<People />} />

        <Route
          path="/people/:slug"
          element={
            <Person
              activeDropdownId={activeDropdownId}
              setActiveDropdownId={setActiveDropdownId}
            />
          }
        />

        <Route
          path="/concepts"
          element={<Concepts />}
        />

        <Route
          path="/concepts/:slug"
          element={<Concept user={user} />}
        />

        <Route
          path="/concepts/create"
          element={<EntityCreate entityType="Concept" />}
        />

        <Route path="/reports" element={<Reports />} />

        <Route
          path="/reports/:id"
          element={<Report user={user} />}
        />

        <Route
          path="/techniques"
          element={<Techniques />}
        />

        <Route
          path="/techniques/:slug"
          element={<Technique />}
        />

        <Route
          path="/spirituality"
          element={<SpiritualityList />}
        />

        <Route
          path="/spirituality/:id"
          element={<Spirituality />}
        />

        <Route
          path="/spirituality/:id1/summaries/:id2"
          element={<Summary />}
        />

        <Route
          path="/spirituality/:id1/sources/:id2"
          element={<Source user={user} />}
        />

        <Route
          path="/quotes/:id"
          element={<Quote />}
        />

        <Route
          path="/spirituality/:id/create-summary"
          element={<CreateSummary />}
        />

        <Route
          path="/writings"
          element={<Writings />}
        />

        <Route
          path="/writings/create"
          element={<CreateWriting />}
        />

        <Route
          path="/writings/:id"
          element={<Writing user={user} />}
        />

        <Route
          path="/reports/create"
          element={<ReportShare />}
        />

        <Route
          path="/experiences"
          element={<Experiences />}
        />

        <Route
          path="/experiences/:slug"
          element={<Experience user={user} />}
        />

        <Route
          path="/experiences/create"
          element={
            <EntityCreate entityType="Experience" />
          }
        />

        <Route
          path="/substances"
          element={<Substances />}
        />

        <Route
          path="/substances/:slug"
          element={<Substance />}
        />

        <Route
          path="/my-space/webs"
          element={<WebList />}
        />

        <Route
          path="/webs/create"
          element={<WebCreate />}
        />

        <Route
          path="/webs/:id"
          element={<Web />}
        />

        <Route
          path="/users/:id"
          element={<UserProfile />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/login"
          element={<Login />}
        />
      </Routes>
    </AssociationProvider>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;