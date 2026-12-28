import toast from 'react-hot-toast';
import React from 'react';

export const confirmDialog = (message) => {
  return new Promise((resolve) => {
    toast((t) => (
      <div className="confirm-toast">
        <p style={{ margin: '0 0 12px 0', fontWeight: '500' }}>{message}</p>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <button 
            className="btn-cancel"
            style={{ padding: '6px 12px', background: 'transparent', border: '1px solid #30363d', color: 'var(--text-primary)', borderRadius: '6px', cursor: 'pointer' }} 
            onClick={() => { toast.dismiss(t.id); resolve(false); }}>
            Cancel
          </button>
          <button 
            className="btn-danger"
            style={{ padding: '6px 12px', background: 'var(--danger)', border: 'none', color: 'white', borderRadius: '6px', cursor: 'pointer' }} 
            onClick={() => { toast.dismiss(t.id); resolve(true); }}>
            Confirm
          </button>
        </div>
      </div>
    ), { 
      duration: Infinity, 
      style: { background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid #30363d', minWidth: '300px' } 
    });
  });
};
