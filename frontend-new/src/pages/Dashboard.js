import React, { useContext, useState, useEffect } from 'react';
import { AppDataContext } from '../contexts';
import { Camera, AlertCircle, TrendingDown, Box, RefreshCw, Activity, Power, MapPin, Target, AlertTriangle, BarChart3 } from 'lucide-react';
import API_BASE_URL from '../config';
import { fetchWithAuth } from '../api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const appData = useContext(AppDataContext);
  const [stageLoading, setStageLoading] = useState(false);
  const [trendData, setTrendData] = useState([]);

  useEffect(() => {
    fetchWithAuth('/api/analytics/trend')
      .then(res => res.json())
      .then(data => setTrendData(data))
      .catch(console.error);
  }, []);

  const handleStageChange = async (newState) => {
    setStageLoading(true);
    try {
      if (newState === 'baseline') {
        const resp = await fetchWithAuth('/api/system/state', {
          method: 'POST',
          body: JSON.stringify({ state: 'baseline' })
        });
        if (resp.ok) {
          setTimeout(async () => {
            await fetchWithAuth('/api/system/state', {
              method: 'POST',
              body: JSON.stringify({ state: 'active' })
            });
          }, 30000);
        }
      } else {
        await fetchWithAuth('/api/system/state', {
          method: 'POST',
          body: JSON.stringify({ state: newState })
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setStageLoading(false);
    }
  };

  if (!appData) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', flexDirection: 'column', gap: '16px' }}>
        <RefreshCw size={32} className="text-primary" style={{ animation: 'spin 1.5s linear infinite' }} />
        <h3 className="text-muted">Connecting to SmartShelf AI...</h3>
        <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const { summary } = appData.inventory;
  const sysState = summary.system_state || 'initialization';
  const insights = summary.manager_insights || {};
  
  const metricCards = [
    { label: "Overall Fullness", value: `${summary.overall_fullness_percent}%`, icon: <Activity className="text-primary" />, trend: "Store-wide" },
    { label: "Empty Space", value: `${summary.total_empty_spaces} slots`, icon: <Box className="text-warning" />, trend: "Opportunity" },
    { label: "Low Stock Items", value: summary.low_stock, icon: <TrendingDown className="text-danger" />, trend: "Act now" },
    { label: "Out of Stock", value: summary.out_of_stock, icon: <AlertCircle className="text-danger" />, trend: "Critical loss" },
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: 'var(--bg-panel-solid)', padding: '12px', border: '1px solid var(--border-color)', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}>
          <p style={{ margin: '0 0 8px 0', fontWeight: 600, color: 'var(--text-main)' }}>{label}</p>
          <p style={{ margin: 0, color: 'var(--primary)', fontSize: '0.9rem' }}>Detected: {payload[0].value} items</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* AI Manager Insights Row */}
      <h3 style={{ margin: '0 0 -12px 0', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <BarChart3 className="text-accent" size={20} />
        Retail Intelligence Insights
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        <div className="glass-card" style={{ borderTop: '3px solid var(--danger)' }}>
          <span className="text-muted" style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}><Target size={14}/> Highest Risk Item</span>
          <h4 style={{ margin: '8px 0 4px', fontSize: '1.1rem' }}>{insights.highest_risk?.product || 'None'}</h4>
          <span style={{ fontSize: '0.85rem', color: 'var(--danger)', fontWeight: 600 }}>Score: {insights.highest_risk?.score}/100</span>
        </div>
        <div className="glass-card" style={{ borderTop: '3px solid var(--warning)' }}>
          <span className="text-muted" style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}><MapPin size={14}/> Repeated Anomaly Zone</span>
          <h4 style={{ margin: '8px 0 4px', fontSize: '1.1rem' }}>{insights.attention_zone?.zone || 'None'}</h4>
          <span style={{ fontSize: '0.85rem', color: 'var(--warning)', fontWeight: 600 }}>{insights.attention_zone?.alert_count || 0} recent flags</span>
        </div>
        <div className="glass-card" style={{ borderTop: '3px solid var(--secondary)' }}>
          <span className="text-muted" style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}><RefreshCw size={14}/> Top Misplaced Product</span>
          <h4 style={{ margin: '8px 0 4px', fontSize: '1.1rem' }}>{insights.top_misplaced?.product || 'None'}</h4>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{insights.top_misplaced?.count || 0} unresolved incidents</span>
        </div>
        <div className="glass-card" style={{ borderTop: '3px solid var(--primary)' }}>
          <span className="text-muted" style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}><AlertTriangle size={14}/> Total System Alerts</span>
          <h4 style={{ margin: '8px 0 4px', fontSize: '1.3rem' }}>{insights.total_alerts_24h || 0}</h4>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>over last 24 hours</span>
        </div>
      </div>

      {/* Top Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginTop: '8px' }}>
        {metricCards.map((mc, i) => (
          <div key={i} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="text-muted" style={{ fontWeight: 500, fontSize: '0.95rem' }}>{mc.label}</span>
              <div style={{ padding: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                {mc.icon}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <h2 style={{ fontSize: '2rem', margin: 0 }}>{mc.value}</h2>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{mc.trend}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '24px' }}>
        
        {/* Main Camera View & Analytics */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: 0 }}>
                <Camera className="text-primary" />
                Live Monitoring Feed
              </h3>
              <span style={{ 
                background: 'rgba(16, 185, 129, 0.2)', color: 'var(--success)', 
                padding: '6px 12px', borderRadius: '16px', fontSize: '0.85rem', fontWeight: 600,
                display: 'flex', alignItems: 'center', gap: '6px'
              }}>
                <span className="pulse-dot" style={{ background: 'var(--success)', width: '6px', height: '6px' }}></span>
                HQ Stream
              </span>
            </div>
            
            <div style={{ 
              width: '100%', height: '450px', 
              background: '#000', borderRadius: '12px', overflow: 'hidden', 
              position: 'relative', border: '1px solid var(--border-color)' 
            }}>
              <img 
                src={`${API_BASE_URL}/api/video_feed`} 
                alt="Live Monitor" 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '24px', height: '300px' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '1.1rem' }}>Overall Detection Trend (Last 12 snapshots)</h3>
            <ResponsiveContainer width="100%" height="85%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={12} tickMargin={10} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="detected" stroke="var(--primary)" strokeWidth={3} dot={{ r: 4, fill: 'var(--bg-dark)', strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3-Stage Alert Control Panel & Alert Feed */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
              <Power className="text-primary" />
              <h3 style={{ margin: 0, fontSize: '1.2rem' }}>State Engine</h3>
            </div>
            <p className="text-muted" style={{ fontSize: '0.85rem', lineHeight: 1.5 }}>
              Control the alert pipeline. Anomalies are muted during Init & Baseline.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
              <button 
                className={`btn-outline ${sysState === 'initialization' ? 'active-state' : ''}`}
                style={{ 
                  textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  background: sysState === 'initialization' ? 'rgba(255,255,255,0.1)' : 'transparent',
                  borderColor: sysState === 'initialization' ? 'var(--text-muted)' : 'var(--border-color)'
                }}
                onClick={() => handleStageChange('initialization')}
                disabled={stageLoading}
              >
                <span>Initialization</span>
                {sysState === 'initialization' && <span className="text-muted">●</span>}
              </button>

              <button 
                className={`btn-outline ${sysState === 'baseline' ? 'active-state' : ''}`}
                style={{ 
                  textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  background: sysState === 'baseline' ? 'rgba(245, 158, 11, 0.2)' : 'transparent',
                  borderColor: sysState === 'baseline' ? 'var(--warning)' : 'var(--border-color)'
                }}
                onClick={() => handleStageChange('baseline')}
                disabled={stageLoading}
              >
                <span>Baseline Learning</span>
                {sysState === 'baseline' && <span className="text-warning">●</span>}
              </button>

              <button 
                className={`btn-outline ${sysState === 'active' ? 'active-state' : ''}`}
                style={{ 
                  textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  background: sysState === 'active' ? 'rgba(16, 185, 129, 0.2)' : 'transparent',
                  borderColor: sysState === 'active' ? 'var(--success)' : 'var(--border-color)'
                }}
                onClick={() => handleStageChange('active')}
                disabled={stageLoading}
              >
                <span>Active Monitoring</span>
                {sysState === 'active' && <span className="text-success">●</span>}
              </button>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <h3 style={{ margin: 0, marginBottom: '16px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              Active Intelligence Feed
              <span style={{ fontSize: '0.8rem', background: 'var(--danger)', color: 'white', padding: '2px 8px', borderRadius: '12px' }}>
                {appData.new_alerts?.length || 0}
              </span>
            </h3>
            
            {sysState !== 'active' ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '20px' }}>
                <p className="text-muted" style={{ fontSize: '0.9rem' }}>Alert inferences are paused until system enters Active Monitoring mode.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', paddingRight: '4px', flex: 1 }}>
                {appData.new_alerts.length === 0 ? (
                  <p className="text-muted" style={{ fontSize: '0.9rem', textAlign: 'center', marginTop: '20px' }}>No active alerts detected.</p>
                ) : (
                  appData.new_alerts.map(a => (
                    <div key={a.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderLeft: `3px solid ${a.severity === 'critical' ? 'var(--danger)' : 'var(--warning)'}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: '0.95rem', color: a.severity === 'critical' ? 'var(--danger)' : 'var(--warning)' }}>{a.type}</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{a.timestamp.substring(11, 16)}</span>
                      </div>
                      
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>{a.message}</div>
                      
                      {a.reason && (
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.03)', padding: '6px', borderRadius: '4px' }}>
                          <span style={{color: 'var(--accent)', fontWeight: 600}}>AI Diagnosis:</span> {a.reason}
                        </div>
                      )}
                      
                      {a.suggested_action && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--success)', fontWeight: 600 }}>Action: {a.suggested_action}</span>
                          {a.risk_score && <span style={{ fontSize: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '2px 6px', borderRadius: '4px' }}>Risk: {a.risk_score}</span>}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
