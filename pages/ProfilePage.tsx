import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { authAPI } from '../services/api';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    firstName: user?.first_name || '',
    lastName: user?.last_name || '',
    department: user?.department || '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authAPI.updateProfile(form);
      updateUser(res.data.user);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const initials = `${user?.first_name?.[0] || ''}${user?.last_name?.[0] || ''}`.toUpperCase();

  return (
    <div style={{ maxWidth: 640 }}>
      <h1 style={{ marginBottom: 4 }}>My Profile</h1>
      <p className="text-muted mb-32">Manage your university account information.</p>

      {/* Avatar */}
      <div className="card mb-24">
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%', background: 'var(--navy)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--gold-light)',
            border: '3px solid var(--gold)',
          }}>{initials}</div>
          <div>
            <h2 style={{ marginBottom: 2 }}>{user?.first_name} {user?.last_name}</h2>
            <span className="badge badge-navy" style={{ textTransform: 'capitalize' }}>{user?.role}</span>
            {user?.department && <span className="text-muted text-sm" style={{ marginLeft: 10 }}>{user.department}</span>}
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="card mb-24">
        <h3 className="card-title mb-24">Account details</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            { label: 'Email', value: user?.email },
            { label: 'Role', value: user?.role, capitalize: true },
            { label: 'Student ID', value: (user as any)?.studentId || (user as any)?.student_id || 'N/A' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--gray-50)' }}>
              <span className="text-sm text-muted">{item.label}</span>
              <span style={{ fontWeight: 500, fontSize: '0.9rem', textTransform: item.capitalize ? 'capitalize' : 'none' }}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Edit */}
      <div className="card">
        <h3 className="card-title mb-24">Edit profile</h3>
        {saved && (
          <div style={{ background: 'var(--success-bg)', color: 'var(--success)', padding: '10px 14px', borderRadius: 'var(--radius-md)', marginBottom: 20, fontSize: '0.875rem' }}>
            ✓ Profile updated successfully
          </div>
        )}
        <form onSubmit={handleSave}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">First name</label>
              <input className="form-input" value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Last name</label>
              <input className="form-input" value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Department</label>
            <input className="form-input" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
