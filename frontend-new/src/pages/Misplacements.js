import React, { useState, useEffect } from 'react';
import { AlertTriangle, MapPin, Clock } from 'lucide-react';
import { fetchWithAuth } from '../api';

const Misplacements = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWithAuth('/api/misplacements/sessions')
      .then(res => res.json())
      .then(data => {
        setSessions(data);
        setLoading(false);
      })
      .catch(err => console.error(err));
  }, []);

  if (loading) return <div className="text-muted" style={{ padding: '40px' }}>Loading sessions...</div>;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
          <AlertTriangle className="text-warning" />
          Hourly Misplacement Tracking
        </h2>
        
        <div className="glass-panel" style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={16} className="text-muted" />
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Tracking Window: 1-hour sessions</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {sessions.length === 0 && (
          <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
            <p className="text-muted">No misplacement events recorded in the last 24 hours.</p>
          </div>
        )}

        {sessions.map((session, idx) => (
          <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--warning)' }}></div>
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Session: {session.session}</h3>
              <span style={{ 
                background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)', 
                padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600
              }}>
                {session.events.length} Events
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
              {session.events.map((evt, eIdx) => (
                <div key={eIdx} className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px', borderLeft: '3px solid var(--warning)' }}>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <MapPin size={16} className="text-danger" />
                      {evt.product || 'Unknown Product'}
                    </h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{evt.timestamp.split(' ')[1]}</span>
                  </div>
                  
                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '8px', fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    {evt.message || "Misplaced product detected outside expected zone."}
                  </div>
                  
                  <button className="btn-outline" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.85rem', width: '100%' }}>
                    Investigate Physical Shelf
                  </button>
                  
                </div>
              ))}
            </div>
            
            {idx < sessions.length - 1 && <div style={{ height: '1px', background: 'var(--border-color)', margin: '16px 0' }}></div>}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Misplacements;
