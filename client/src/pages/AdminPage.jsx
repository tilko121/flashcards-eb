import { useState, useEffect } from 'react';
import { usersApi } from '../api/users.api.js';
import { UserTable } from '../components/admin/UserTable.jsx';
import { CreateUserModal } from '../components/admin/CreateUserModal.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import './AdminPage.css';

export function AdminPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  async function fetchUsers() {
    try {
      setUsers(await usersApi.list());
    } catch {
      setError('Failed to load users.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchUsers(); }, []);

  if (loading) return <div className="page-loading"><Spinner size="lg" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Panel</h1>
          <p className="page-sub">Manage users and roles — {users.length} users total</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          + Create User
        </button>
      </div>

      {error && <div className="admin-error">{error}</div>}

      <div className="admin-section">
        <h2 className="section-title">Users</h2>
        <UserTable users={users} onRefresh={fetchUsers} />
      </div>

      {showCreate && (
        <CreateUserModal
          onSuccess={fetchUsers}
          onClose={() => setShowCreate(false)}
        />
      )}
    </div>
  );
}
