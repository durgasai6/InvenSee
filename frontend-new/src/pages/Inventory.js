import React, { useState, useEffect } from 'react';
import { Package, Save, RefreshCw } from 'lucide-react';
import { fetchWithAuth } from '../api';

const Inventory = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);

  const fetchInventory = () => {
    setLoading(true);
    fetchWithAuth('/api/inventory')
      .then(res => res.json())
      .then(data => {
        setItems(data.map(i => ({ ...i, draftThreshold: i.threshold, draftStock: i.count })));
        setLoading(false);
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleUpdate = async (product) => {
    setSaving(product.id);
    try {
      await fetchWithAuth(`/api/inventory/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          threshold: Number(product.draftThreshold) || 0,
          current_stock: Number(product.draftStock) || 0
        })
      });
      // Optionally re-fetch to ensure sync
      setTimeout(() => setSaving(null), 500);
    } catch (e) {
      console.error(e);
      setSaving(null);
    }
  };

  const handleInputChange = (id, field, value) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  if (loading && items.length === 0) return <div className="text-muted" style={{ padding: '40px' }}>Loading inventory...</div>;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Package className="text-primary" />
          Stock Items & Threshold Management
        </h2>
        <button className="btn-outline" onClick={fetchInventory} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <RefreshCw size={16} /> Sync Latest
        </button>
      </div>

      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--border-color)' }}>
              <th style={{ padding: '16px', color: 'var(--text-muted)', fontWeight: 600 }}>ID</th>
              <th style={{ padding: '16px', color: 'var(--text-muted)', fontWeight: 600 }}>Product Name</th>
              <th style={{ padding: '16px', color: 'var(--text-muted)', fontWeight: 600 }}>Shelf Zone</th>
              <th style={{ padding: '16px', color: 'var(--text-muted)', fontWeight: 600, width: '120px' }}>Current Stock</th>
              <th style={{ padding: '16px', color: 'var(--text-muted)', fontWeight: 600, width: '120px' }}>Alert Threshold</th>
              <th style={{ padding: '16px', color: 'var(--text-muted)', fontWeight: 600, width: '100px', textAlign: 'center' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.2s' }} className="hover:bg-[rgba(255,255,255,0.02)]">
                <td style={{ padding: '16px' }} className="text-muted">#{item.id}</td>
                <td style={{ padding: '16px', fontWeight: 500 }}>{item.name}</td>
                <td style={{ padding: '16px' }}>
                  <span style={{ padding: '4px 8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', fontSize: '0.85rem' }}>
                    {item.expected_zone || 'Unknown'}
                  </span>
                </td>
                <td style={{ padding: '16px' }}>
                  <input 
                    type="number" 
                    value={item.draftStock} 
                    onChange={(e) => handleInputChange(item.id, 'draftStock', e.target.value)}
                    className="input-field"
                    style={{ padding: '6px 10px', width: '80px', textAlign: 'center' }}
                  />
                </td>
                <td style={{ padding: '16px' }}>
                  <input 
                    type="number" 
                    value={item.draftThreshold} 
                    onChange={(e) => handleInputChange(item.id, 'draftThreshold', e.target.value)}
                    className="input-field"
                    style={{ padding: '6px 10px', width: '80px', textAlign: 'center' }}
                  />
                </td>
                <td style={{ padding: '16px', textAlign: 'center' }}>
                  <button 
                    className="btn-primary" 
                    style={{ padding: '6px 12px', background: saving === item.id ? 'var(--success)' : 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', margin: '0 auto' }}
                    onClick={() => handleUpdate(item)}
                    disabled={saving === item.id}
                  >
                    <Save size={16} />
                    {saving === item.id ? 'Saved' : 'Save'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Inventory;
