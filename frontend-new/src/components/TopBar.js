import React, { useContext } from 'react';
import { AuthContext, AppDataContext } from '../contexts';
import { LogOut, Bell, Search } from 'lucide-react';

const TopBar = () => {
  const { logout } = useContext(AuthContext);
  const appData = useContext(AppDataContext);

  const stateColors = {
    'initialization': 'var(--text-muted)',
    'baseline': 'var(--warning)',
    'active': 'var(--success)'
  };
  
  const systemState = appData?.inventory?.summary?.system_state || 'unknown';

  return (
    <div style={{
      height: '72px',
      background: 'var(--bg-panel)',
      borderBottom: '1px solid var(--border-color)',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        <h1 style={{ fontSize: '1.25rem', margin: 0, fontWeight: 600 }}>Monitoring Dashboard</h1>
        
        {/* System State Indicator */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 12px',
          borderRadius: '20px',
          background: 'rgba(0,0,0,0.2)',
          border: '1px solid var(--border-color)'
        }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: stateColors[systemState] || 'var(--text-muted)',
            boxShadow: `0 0 8px ${stateColors[systemState] || 'transparent'}`
          }}></div>
          <span style={{ fontSize: '0.85rem', textTransform: 'capitalize', color: 'var(--text-main)', fontWeight: 500 }}>
            {systemState} Mode
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div style={{ position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="Search shelves, products..." 
            className="input-field"
            style={{ paddingLeft: '36px', width: '250px', borderRadius: '20px', background: 'rgba(255,255,255,0.05)' }}
          />
        </div>

        <button style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', position: 'relative' }}>
          <Bell size={20} />
          {appData?.new_alerts?.length > 0 && (
            <span style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              background: 'var(--danger)',
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              border: '2px solid var(--bg-panel)'
            }}></span>
          )}
        </button>

        <div style={{ width: '1px', height: '24px', background: 'var(--border-color)' }}></div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Admin User</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Store Manager</span>
          </div>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--accent))' }}></div>
          <button 
            onClick={() => {
              if(window.confirm('Are you sure you want to log out?')) {
                logout();
              }
            }}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginLeft: '4px' }}
            title="Log Out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TopBar;
