import React, { createContext, useState, useEffect, useContext } from 'react';
import { subscribeClientNetwork } from '../services/api';

const NetworkContext = createContext(null);

export function NetworkProvider({ children }) {
  const [clientLogs, setClientLogs] = useState([]);

  useEffect(() => {
    const unsubscribe = subscribeClientNetwork((event) => {
      setClientLogs((prev) => [
        { id: crypto.randomUUID(), ...event },
        ...prev.slice(0, 99),
      ]);
    });
    return unsubscribe;
  }, []);

  const clearClientLogs = () => setClientLogs([]);

  return (
    <NetworkContext.Provider value={{ clientLogs, clearClientLogs }}>
      {children}
    </NetworkContext.Provider>
  );
}

export function useNetworkMonitor() {
  const ctx = useContext(NetworkContext);
  if (!ctx) {
    throw new Error('useNetworkMonitor must be used within NetworkProvider');
  }
  return ctx;
}
