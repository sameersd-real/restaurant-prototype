import { Outlet } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import FloatingCartBar from '../components/FloatingCartBar';
import { settingsAPI } from '../services/api';

export default function CustomerLayout() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    settingsAPI.get().then((r) => setSettings(r.data.data)).catch(() => {});
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar settings={settings} />
      <main style={{ flex: 1, paddingTop: 'var(--navbar-height)' }}>
        <Outlet context={{ settings }} />
      </main>
      <FloatingCartBar />
      <Footer settings={settings} />
    </div>
  );
}
