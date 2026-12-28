import React, { useState, createContext, useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Inventory from './pages/Inventory.jsx';
import VehicleDetail from './pages/VehicleDetail.jsx';
import YardMap from './pages/YardMap.jsx';
import KeyManagement from './pages/KeyManagement.jsx';
import Movements from './pages/Movements.jsx';
import Analytics from './pages/Analytics.jsx';
import UsersRoles from './pages/UsersRoles.jsx';
import Settings from './pages/Settings.jsx';
import {
  YARDS,
  INVENTORY_VEHICLES,
  USERS_DATA,
  SETTINGS_BRANCHES,
  INITIAL_MOVEMENTS,
} from './data/mockData.js';

const AppContext = createContext(null);

export function useAppState() {
  return useContext(AppContext);
}

export default function App() {
  const [selectedBranch, setSelectedBranch] = useState('All Branches');
  const [selectedTimeframe, setSelectedTimeframe] = useState('All time');
  const [yards, setYards] = useState(YARDS);
  const [vehicles, setVehicles] = useState(INVENTORY_VEHICLES);
  const [users, setUsers] = useState(USERS_DATA);
  const [branches, setBranches] = useState(SETTINGS_BRANCHES);
  const [movements, setMovements] = useState(INITIAL_MOVEMENTS);
  const [toast, setToast] = useState(null);

  const formatNow = () => {
    const now = new Date();
    const mon = now.toLocaleString('en-US', { month: 'short' });
    const day = now.getDate();
    const time = now.toLocaleString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return `${mon} ${day}, ${time}`;
  };

  const logMovement = (entry) => {
    const id = `MV-${Math.floor(1000 + Math.random() * 9000)}`;
    const record = {
      id,
      time: entry.time || formatNow(),
      ...entry,
    };
    setMovements((prev) => [record, ...prev]);
    setVehicles((prev) =>
      prev.map((v) =>
        v.chassis === entry.chassis
          ? {
              ...v,
              branch: entry.toBranch || v.branch,
              yard: entry.toYard || v.yard,
              lane: entry.toLane || v.lane,
              bay: entry.toBay || v.bay,
              status: entry.moveType === 'Branch Transfer' ? 'In Transit' : 'In Yard',
            }
          : v
      )
    );
    return record;
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  return (
    <AppContext.Provider
      value={{
        selectedBranch,
        setSelectedBranch,
        selectedTimeframe,
        setSelectedTimeframe,
        yards,
        setYards,
        vehicles,
        setVehicles,
        users,
        setUsers,
        branches,
        setBranches,
        movements,
        logMovement,
        showToast,
      }}
    >
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/inventory/:chassis" element={<VehicleDetail />} />
          <Route path="/yard-map" element={<YardMap />} />
          <Route path="/movements" element={<Movements />} />
          <Route path="/key-management" element={<KeyManagement />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/users-roles" element={<UsersRoles />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 999,
              background: '#10b981',
              display: 'inline-block',
            }}
          />
          {toast}
        </div>
      )}
    </AppContext.Provider>
  );
}
