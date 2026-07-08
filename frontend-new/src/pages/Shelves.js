import React, { useState, useEffect } from 'react';
import { Layers } from 'lucide-react';
import { fetchWithAuth } from '../api';

const Shelves = () => {
  const [shelves, setShelves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWithAuth('/api/shelves')
      .then(res => res.json())
      .then(data => {
        setShelves(data);
        setLoading(false);
      })
      .catch(err => console.error(err));
  }, []);

  if (loading) return <div className="text-muted" style={{ padding: '40px' }}>Loading shelf map...</div>;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Layers className="text-primary" />
          Store Shelf Mapping
        </h2>
        <div className="glass-panel" style={{ padding: '8px 16px', display: 'flex', gap: '12px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}><span className="text-success">●</span> Healthy: 80-100%</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}><span className="text-warning">●</span> Low: 30-79%</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}><span className="text-danger">●</span> Critical: &lt;30%</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px' }}>
        {shelves.length === 0 && <p className="text-muted">No shelf data configured in database.</p>}
        {shelves.map((shelf, i) => {
          const fullness = shelf.fullness_percent;
          let colorClass = "var(--success)";
          let bgClass = "rgba(16, 185, 129, 0.1)";
          if (fullness < 30) {
            colorClass = "var(--danger)";
            bgClass = "rgba(239, 68, 68, 0.1)";
          } else if (fullness < 80) {
            colorClass = "var(--warning)";
            bgClass = "rgba(245, 158, 11, 0.1)";
          }

          return (
            <div key={i} className="glass-panel" style={{ width: 'calc(33.333% - 16px)', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{shelf.shelf}</h3>
                <span style={{ 
                  background: bgClass, color: colorClass, 
                  padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 600
                }}>
                  {fullness}% Full
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span className="text-muted">Current Items:</span>
                  <span style={{ fontWeight: 600 }}>{shelf.items} <span className="text-muted">units</span></span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span className="text-muted">Empty Slots:</span>
                  <span style={{ fontWeight: 600 }}>{shelf.empty_spaces} <span className="text-muted">available</span></span>
                </div>
                {shelf.misplaced_flags > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--warning)', marginTop: '8px' }}>
                    <span>⚠ Misplaced Items:</span>
                    <span style={{ fontWeight: 600 }}>{shelf.misplaced_flags}</span>
                  </div>
                )}
              </div>

              {/* Visual Bar */}
              <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${fullness}%`, background: colorClass, transition: 'width 0.5s ease' }}></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Shelves;
