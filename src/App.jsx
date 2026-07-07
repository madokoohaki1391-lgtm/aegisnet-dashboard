import React, { useState, useEffect } from 'react';
import { Shield, ShieldAlert, ShieldCheck, Activity, Radio } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

function App() {
  // استیت برای ذخیره وضعیت ترافیک واقعی دریافتی از سرور هوش مصنوعی
  const [currentMetrics, setCurrentMetrics] = useState({
    status: "Waiting for real-time traffic...",
    action_code: 0,
    metrics: { bandwidth: 0, connections: 0, source: "Unknown" }
  });

  // استیت برای ذخیره تاریخچه ترافیک جهت نمایش در نمودار
  const [history, setHistory] = useState([]);

  // خواندن آخرین وضعیت هوش مصنوعی از سرور FastAPI
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        // دریافت آخرین وضعیت تحلیل شده توسط sniffer و هوش مصنوعی
        const response = await fetch('http://127.0.0.1:8000/status');
        if (!response.ok) return;
        
        const data = await response.json();
        setCurrentMetrics(data);

        // به‌روزرسانی نمودار زنده با دیتای واقعی
        setHistory(prev => {
          const newHistory = [...prev, { 
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), 
            bandwidth: data.metrics.bandwidth * 100,
            connections: data.metrics.connections * 100
          }];
          return newHistory.slice(-10); // نگهداری ۱۰ داده آخر
        });

      } catch (error) {
        console.error("FastAPI server is offline. Run 'python main.py' first.", error);
      }
    }, 2000); // هر ۲ ثانیه یک‌بار سایت به روز می‌شود

    return () => clearInterval(interval);
  }, []);

  const isBlocked = currentMetrics.action_code === 1;

  return (
    <div style={{ backgroundColor: '#0b0f19', color: '#f3f4f6', minHeight: '100vh', padding: '2rem', fontFamily: 'monospace' }}>
      
      {/* هدر اصلی پلتفرم */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: '1rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Shield style={{ color: '#38bdf8', width: '32px', height: '32px' }} />
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '2px' }}>AEGISNET // LIVE_MONITOR</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981' }}>
          <Radio style={{ animation: 'pulse 2s infinite' }} />
          <span>REAL TRAFFIC MODE</span>
        </div>
      </header>

      {/* بخش کارت‌های وضعیت */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* کارت تصمیم هوش مصنوعی */}
        <div style={{ backgroundColor: '#111827', border: `1px solid ${isBlocked ? '#ef4444' : '#10b981'}`, padding: '1.5rem', borderRadius: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ color: '#9ca3af' }}>AI DETECTION</span>
            {isBlocked ? <ShieldAlert style={{ color: '#ef4444' }} /> : <ShieldCheck style={{ color: '#10b981' }} />}
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: isBlocked ? '#ef4444' : '#10b981' }}>
            {currentMetrics.status}
          </h2>
        </div>

        {/* کارت متریک‌های واقعی شبکه */}
        <div style={{ backgroundColor: '#111827', border: '1px solid #1e293b', padding: '1.5rem', borderRadius: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span>Real Bandwidth Load:</span>
            <span style={{ color: '#38bdf8' }}>{(currentMetrics.metrics.bandwidth * 100).toFixed(0)}%</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span>Active Network IPs:</span>
            <span style={{ color: '#38bdf8' }}>{(currentMetrics.metrics.connections * 100).toFixed(0)}%</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Last Packet Type:</span>
            <span style={{ color: '#f59e0b' }}>{currentMetrics.metrics.source === 1.0 ? "External (WAN)" : "Internal (LAN)"}</span>
          </div>
        </div>

      </div>

      {/* بخش نمودار گرافیکی واقعی */}
      <div style={{ backgroundColor: '#111827', border: '1px solid #1e293b', padding: '1.5rem', borderRadius: '8px' }}>
        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#9ca3af' }}>
          <Activity size={18} /> HARDWARE TELEMETRY (LIVE NIC)
        </h3>
        <div style={{ width: '100%', height: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history}>
              <XAxis dataKey="time" stroke="#4b5563" />
              <YAxis stroke="#4b5563" />
              <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#1e293b' }} />
              <Area type="monotone" dataKey="bandwidth" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.1} name="Traffic Volume %" />
              <Area type="monotone" dataKey="connections" stroke="#a855f7" fill="#a855f7" fillOpacity={0.1} name="Unique Connections %" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}

export default App;