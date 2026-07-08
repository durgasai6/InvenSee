import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Layers, Package, AlertTriangle, Settings } from 'lucide-react';

const Sidebar = () => {
  const links = [
    { to: "/", icon: <LayoutDashboard size={20} />, label: "Dashboard" },
    { to: "/shelves", icon: <Layers size={20} />, label: "Shelves Map" },
    { to: "/inventory", icon: <Package size={20} />, label: "Inventory" },
    { to: "/misplacements", icon: <AlertTriangle size={20} />, label: "Misplacements" },
  ];

  return (
    <div style={{
      width: '260px',
      background: 'var(--bg-panel)',
      borderRight: '1px solid var(--border-color)',
      padding: '24px',
      display: 'flex',
      flexDirection: 'column',
      gap: '32px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ width: '40px', height: '40px', background: 'var(--primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
          IN
        </div>
        <h2 style={{ fontSize: '1.2rem', color: 'var(--text-main)', margin: 0 }}>INVEN<span style={{ color: 'var(--primary)' }}>SEE</span></h2>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
        {links.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === "/"}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              borderRadius: '8px',
              textDecoration: 'none',
              color: isActive ? 'white' : 'var(--text-muted)',
              background: isActive ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
              border: isActive ? '1px solid rgba(59, 130, 246, 0.4)' : '1px solid transparent',
              transition: 'all 0.2s ease',
              fontWeight: isActive ? '600' : '500'
            })}
          >
            {link.icon}
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-muted)', padding: '12px', cursor: 'pointer' }}>
          <Settings size={20} />
          <span>Settings</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
