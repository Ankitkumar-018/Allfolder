import { useState, useEffect } from 'react';
import { Edit, Trash2, Users, Save, X, UserCheck, AlertCircle, Loader, MapPin, Shield } from 'lucide-react';
import axios from 'axios';

const AllUserandDeleteuser = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [updateData, setUpdateData] = useState({ username: '', password: '', states: [] });
  const [isUpdating, setIsUpdating] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Available states for selection
  const availableStates = [
    'ANDHRA PRADESH', 'ARUNACHAL PRADESH', 'ASSAM', 'BIHAR', 'CHHATTISGARH', 
    'GOA', 'GUJARAT', 'HARYANA', 'HIMACHAL PRADESH', 'JHARKHAND', 'KARNATAKA',
    'KERALA', 'MADHYA PRADESH', 'MAHARASHTRA', 'MANIPUR', 'MEGHALAYA', 'MIZORAM',
    'NAGALAND', 'ODISHA', 'PUNJAB', 'RAJASTHAN', 'SIKKIM', 'TAMIL NADU', 
    'TELANGANA', 'TRIPURA', 'UTTAR PRADESH', 'UTTARAKHAND', 'WEST BENGAL'
  ];

  // Fetch all users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      // 
      setLoading(true);
      const res = await axios.get('https://testrepoclient.onrender.com/user/getAllUsers');
      setUsers(res.data);
      setError('');
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Failed to fetch users. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      setIsDeleting(true);
      await axios.delete(`https://testrepoclient.onrender.com/user/deleteUser/${id}`);
      await fetchUsers(); // refresh list after delete
      setDeleteConfirm(null);
    } catch (err) {
      console.error('Error deleting user:', err);
      alert('Failed to delete user. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEdit = (user) => {
    setSelectedUser(user._id);
    setUpdateData({
      username: user.username,
      password: '',
      states: user.states || []
    });
  };

  const handleUpdateChange = (e) => {
    setUpdateData({ ...updateData, [e.target.name]: e.target.value });
  };

  const handleStateToggle = (state) => {
    setUpdateData(prev => ({
      ...prev,
      states: prev.states.includes(state)
        ? prev.states.filter(s => s !== state)
        : [...prev.states, state]
    }));
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;
    
    setIsUpdating(true);
    try {
      await axios.put(`https://rct-code-backend.onrender.com/user/updateUser/${selectedUser}`, updateData);
      await fetchUsers(); // refresh list after update
      setSelectedUser(null);
      setUpdateData({ username: '', password: '', states: [] });
    } catch (err) {
      console.error('Error updating user:', err);
      alert('Failed to update user. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <Loader style={styles.spinner} />
        <p style={styles.loadingText}>Loading users...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <AlertCircle style={styles.errorIcon} />
        <p style={styles.errorText}>{error}</p>
        <button onClick={fetchUsers} style={styles.retryButton}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.titleSection}>
          <Users style={styles.titleIcon} />
          <h1 style={styles.title}>User Management</h1>
        </div>
        <div style={styles.stats}>
          <span style={styles.userCount}>{users.length} Users</span>
          <button onClick={fetchUsers} style={styles.refreshButton}>
            <Loader size={16} />
            Refresh
          </button>
        </div>
      </div>

      {users.length === 0 ? (
        <div style={styles.emptyState}>
          <UserCheck style={styles.emptyIcon} />
          <p style={styles.emptyText}>No users found</p>
        </div>
      ) : (
        <div style={styles.userGrid}>
          {users.map((user) => (
            <div key={user._id} style={styles.userCard}>
              {selectedUser === user._id ? (
                <form onSubmit={handleUpdateSubmit} style={styles.updateForm}>
                  <div style={styles.formHeader}>
                    <Shield style={styles.formIcon} />
                    <h3 style={styles.formTitle}>Edit User</h3>
                  </div>
                  
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Username</label>
                    <input
                      type="text"
                      name="username"
                      value={updateData.username}
                      onChange={handleUpdateChange}
                      required
                      style={styles.input}
                      placeholder="Enter username"
                    />
                  </div>
                  
                  <div style={styles.formGroup}>
                    <label style={styles.label}>New Password</label>
                    <input
                      type="password"
                      name="password"
                      placeholder="Leave blank to keep current password"
                      value={updateData.password}
                      onChange={handleUpdateChange}
                      style={styles.input}
                    />
                  </div>
                  
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Assigned States</label>
                    <div style={styles.statesContainer}>
                      {availableStates.map(state => (
                        <label key={state} style={styles.stateCheckbox}>
                          <input
                            type="checkbox"
                            checked={updateData.states.includes(state)}
                            onChange={() => handleStateToggle(state)}
                            style={styles.checkbox}
                          />
                          <span style={styles.checkboxLabel}>{state}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div style={styles.formActions}>
                    <button 
                      type="submit" 
                      disabled={isUpdating}
                      style={{...styles.button, ...styles.saveButton}}
                    >
                      {isUpdating ? (
                        <>
                          <Loader style={styles.buttonSpinner} />
                          Updating...
                        </>
                      ) : (
                        <>
                          <Save size={16} />
                          Save Changes
                        </>
                      )}
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setSelectedUser(null)}
                      style={{...styles.button, ...styles.cancelButton}}
                    >
                      <X size={16} />
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div style={styles.userDetails}>
                  <div style={styles.userHeader}>
                    <div style={styles.avatar}>
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                    <div style={styles.userInfo}>
                      <h3 style={styles.username}>{user.username}</h3>
                      <p style={styles.userId}>ID: {user._id}</p>
                    </div>
                  </div>
                  
                  <div style={styles.statesSection}>
                    <div style={styles.statesHeader}>
                      <MapPin size={16} style={styles.statesIcon} />
                      <span style={styles.statesTitle}>Assigned States ({user.states?.length || 0})</span>
                    </div>
                    <div style={styles.statesList}>
                      {user.states && user.states.length > 0 ? (
                        user.states.map((state, index) => (
                          <span key={index} style={styles.stateTag}>
                            {state}
                          </span>
                        ))
                      ) : (
                        <span style={styles.noStates}>No states assigned</span>
                      )}
                    </div>
                  </div>
                  
                  <div style={styles.userActions}>
                    <button 
                      onClick={() => handleEdit(user)}
                      style={{...styles.button, ...styles.editButton}}
                    >
                      <Edit size={16} />
                      Edit
                    </button>
                    <button 
                      onClick={() => setDeleteConfirm(user._id)}
                      style={{...styles.button, ...styles.deleteButton}}
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <AlertCircle style={styles.modalIcon} />
              <h3 style={styles.modalTitle}>Confirm Delete</h3>
            </div>
            <p style={styles.modalText}>
              Are you sure you want to delete this user? This action cannot be undone.
            </p>
            <div style={styles.modalActions}>
              <button 
                onClick={() => handleDelete(deleteConfirm)}
                disabled={isDeleting}
                style={{...styles.button, ...styles.confirmDeleteButton}}
              >
                {isDeleting ? (
                  <>
                    <Loader style={styles.buttonSpinner} />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Delete User
                  </>
                )}
              </button>
              <button 
                onClick={() => setDeleteConfirm(null)}
                disabled={isDeleting}
                style={{...styles.button, ...styles.cancelButton}}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '100%',
    margin: '0 auto',
    padding: '2rem',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    minHeight: '100vh',
  },
  
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    padding: '1.5rem 2rem',
    borderRadius: '20px',
    border: '1px solid rgba(255, 255, 255, 0.2)',
  },
  
  titleSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  
  titleIcon: {
    color: '#fff',
    width: '2rem',
    height: '2rem',
  },
  
  title: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#fff',
    margin: 0,
  },
  
  stats: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  
  userCount: {
    background: 'rgba(255, 255, 255, 0.2)',
    padding: '0.5rem 1rem',
    borderRadius: '50px',
    color: '#fff',
    fontWeight: '600',
    fontSize: '0.9rem',
    backdropFilter: 'blur(5px)',
  },
  
  refreshButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    background: 'rgba(255, 255, 255, 0.2)',
    border: 'none',
    color: '#fff',
    padding: '0.5rem 1rem',
    borderRadius: '12px',
    cursor: 'pointer',
    fontWeight: '500',
    backdropFilter: 'blur(5px)',
    transition: 'all 0.2s ease',
  },
  
  userGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(450px, 1fr))',
    gap: '1.5rem',
  },
  
  userCard: {
    background: 'rgba(255, 255, 255, 0.95)',
    borderRadius: '20px',
    padding: '2rem',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  },
  
  userDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  
  userHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    paddingBottom: '1rem',
    borderBottom: '2px solid #f0f0f0',
  },
  
  avatar: {
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontSize: '1.5rem',
    fontWeight: '700',
  },
  
  userInfo: {
    flex: 1,
  },
  
  username: {
    fontSize: '1.4rem',
    fontWeight: '600',
    color: '#1a1a1a',
    margin: '0 0 0.25rem 0',
  },
  
  userId: {
    color: '#666',
    margin: 0,
    fontSize: '0.85rem',
    fontFamily: 'monospace',
  },
  
  statesSection: {
    background: '#f8f9fa',
    padding: '1rem',
    borderRadius: '12px',
  },
  
  statesHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '0.75rem',
  },
  
  statesIcon: {
    color: '#667eea',
  },
  
  statesTitle: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: '#333',
  },
  
  statesList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
  },
  
  stateTag: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff',
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: '500',
  },
  
  noStates: {
    color: '#999',
    fontSize: '0.9rem',
    fontStyle: 'italic',
  },
  
  userActions: {
    display: 'flex',
    gap: '0.75rem',
  },
  
  button: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1rem',
    borderRadius: '12px',
    border: 'none',
    fontWeight: '500',
    fontSize: '0.9rem',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  
  editButton: {
    background: 'linear-gradient(135deg, #4CAF50, #45a049)',
    color: '#fff',
    flex: 1,
  },
  
  deleteButton: {
    background: 'linear-gradient(135deg, #f44336, #d32f2f)',
    color: '#fff',
    flex: 1,
  },
  
  saveButton: {
    background: 'linear-gradient(135deg, #2196F3, #1976D2)',
    color: '#fff',
    flex: 1,
  },
  
  cancelButton: {
    background: '#f5f5f5',
    color: '#666',
    flex: 1,
  },
  
  confirmDeleteButton: {
    background: 'linear-gradient(135deg, #f44336, #d32f2f)',
    color: '#fff',
    flex: 1,
  },
  
  retryButton: {
    background: 'linear-gradient(135deg, #2196F3, #1976D2)',
    color: '#fff',
    padding: '0.75rem 1.5rem',
    borderRadius: '12px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: '500',
    marginTop: '1rem',
  },
  
  updateForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  
  formHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    paddingBottom: '1rem',
    borderBottom: '2px solid #f0f0f0',
  },
  
  formIcon: {
    color: '#667eea',
    width: '1.25rem',
    height: '1.25rem',
  },
  
  formTitle: {
    fontSize: '1.25rem',
    fontWeight: '600',
    color: '#1a1a1a',
    margin: 0,
  },
  
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  
  label: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: '#333',
  },
  
  input: {
    padding: '0.75rem',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '1rem',
    transition: 'border-color 0.2s ease',
    fontFamily: 'inherit',
  },
  
  statesContainer: {
    maxHeight: '200px',
    overflowY: 'auto',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    padding: '1rem',
    background: '#f8f9fa',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '0.5rem',
  },
  
  stateCheckbox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    cursor: 'pointer',
    padding: '0.25rem',
    borderRadius: '4px',
    transition: 'background-color 0.2s ease',
  },
  
  checkbox: {
    width: '16px',
    height: '16px',
    cursor: 'pointer',
  },
  
  checkboxLabel: {
    fontSize: '0.8rem',
    color: '#333',
    fontWeight: '500',
  },
  
  formActions: {
    display: 'flex',
    gap: '0.75rem',
    marginTop: '0.5rem',
  },
  
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '400px',
    color: '#fff',
  },
  
  spinner: {
    animation: 'spin 1s linear infinite',
    width: '2rem',
    height: '2rem',
    marginBottom: '1rem',
  },
  
  buttonSpinner: {
    animation: 'spin 1s linear infinite',
    width: '1rem',
    height: '1rem',
  },
  
  loadingText: {
    fontSize: '1.1rem',
    fontWeight: '500',
  },
  
  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '400px',
    color: '#fff',
  },
  
  errorIcon: {
    width: '3rem',
    height: '3rem',
    marginBottom: '1rem',
    color: '#ff6b6b',
  },
  
  errorText: {
    fontSize: '1.1rem',
    fontWeight: '500',
    textAlign: 'center',
  },
  
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '400px',
    color: '#fff',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '20px',
    backdropFilter: 'blur(10px)',
  },
  
  emptyIcon: {
    width: '4rem',
    height: '4rem',
    marginBottom: '1rem',
    opacity: 0.7,
  },
  
  emptyText: {
    fontSize: '1.2rem',
    fontWeight: '500',
    opacity: 0.8,
  },
  
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(5px)',
  },
  
  modal: {
    background: '#fff',
    borderRadius: '20px',
    padding: '2rem',
    maxWidth: '400px',
    width: '90%',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
  },
  
  modalHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '1rem',
  },
  
  modalIcon: {
    color: '#f44336',
    width: '1.5rem',
    height: '1.5rem',
  },
  
  modalTitle: {
    fontSize: '1.25rem',
    fontWeight: '600',
    color: '#1a1a1a',
    margin: 0,
  },
  
  modalText: {
    color: '#666',
    marginBottom: '2rem',
    lineHeight: 1.6,
  },
  
  modalActions: {
    display: 'flex',
    gap: '0.75rem',
  },
};

// Add CSS animation for spinning
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;
document.head.appendChild(styleSheet);

export default AllUserandDeleteuser;