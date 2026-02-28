import { useState } from 'react';
import { usersApi } from '../../api/users.api.js';
import { useAuthStore } from '../../store/auth.store.js';
import { ResetPasswordModal } from './ResetPasswordModal.jsx';
import './UserTable.css';

const ROLES = ['user', 'moderator', 'admin'];

export function UserTable({ users, onRefresh }) {
  const { user: currentUser } = useAuthStore();
  const [loading, setLoading] = useState({});
  const [resetTarget, setResetTarget] = useState(null);

  async function handleRoleChange(id, role) {
    setLoading((l) => ({ ...l, [id]: true }));
    try {
      await usersApi.updateRole(id, role);
      onRefresh();
    } finally {
      setLoading((l) => ({ ...l, [id]: false }));
    }
  }

  async function handleDelete(id, username) {
    if (!confirm(`Delete user "${username}"? This cannot be undone.`)) return;
    setLoading((l) => ({ ...l, [id]: true }));
    try {
      await usersApi.delete(id);
      onRefresh();
    } finally {
      setLoading((l) => ({ ...l, [id]: false }));
    }
  }

  return (
    <>
      <div className="table-wrapper">
        <table className="user-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className={u.id === currentUser?.id ? 'row-self' : ''}>
                <td className="td-id">#{u.id}</td>
                <td className="td-username">{u.username}</td>
                <td className="td-email">{u.email}</td>
                <td>
                  {u.id === currentUser?.id ? (
                    <span className={`role-badge role-${u.role}`}>{u.role}</span>
                  ) : (
                    <select
                      className="role-select"
                      value={u.role}
                      disabled={loading[u.id]}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  )}
                </td>
                <td className="td-date">{new Date(u.created_at).toLocaleDateString()}</td>
                <td className="td-actions">
                  <button
                    className="btn-reset-pw"
                    disabled={loading[u.id]}
                    onClick={() => setResetTarget(u)}
                  >
                    Reset PW
                  </button>
                  {u.id !== currentUser?.id && (
                    <button
                      className="btn-delete"
                      disabled={loading[u.id]}
                      onClick={() => handleDelete(u.id, u.username)}
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {resetTarget && (
        <ResetPasswordModal user={resetTarget} onClose={() => setResetTarget(null)} />
      )}
    </>
  );
}
