// src/UserManagement.tsx
import React, { useState } from 'react';
import { User, UserFormData, UserRole } from './types';
import './UserManagement.css';

const UserManagement: React.FC = () => {
  // Initial users to match wireframe
  const [users, setUsers] = useState<User[]>([
    { id: 1, name: 'User Name', email: 'Email', role: 'Admin' },
    { id: 2, name: 'User Name', email: 'Email', role: 'User' }
  ]);

  // Form state
  const [formData, setFormData] = useState<UserFormData>({
    name: '',
    email: '',
    role: 'Admin'
  });

  // Handle input changes with proper typing
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Add new user with validation
  const handleAddUser = (): void => {
    if (formData.name.trim() && formData.email.trim()) {
      const newUser: User = {
        id: users.length + 1,
        name: formData.name.trim(),
        email: formData.email.trim(),
        role: formData.role
      };
      setUsers([...users, newUser]);
      // Reset form
      setFormData({ name: '', email: '', role: 'Admin' });
    }
  };

  // Edit user (placeholder with proper typing)
  const handleEdit = (id: number): void => {
    console.log('Edit user with id:', id);
    // Add edit functionality here
  };

  // Delete user with proper typing
  const handleDelete = (id: number): void => {
    setUsers(users.filter(user => user.id !== id));
  };

  return (
    <div className="user-management-container">
      <div className="wireframe-container">
        {/* Add User Section */}
        <div className="add-user-section">
          <h3 className="section-title">Add User</h3>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Name:</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="form-input"
                placeholder=""
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email:</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="form-input"
                placeholder=""
              />
            </div>

            <div className="form-group">
              <label className="form-label">Role:</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleInputChange}
                className="form-select"
              >
                <option value="Admin">Admin</option>
                <option value="User">User</option>
                <option value="Editor">Editor</option>
                <option value="Manager">Manager</option>
              </select>
            </div>

            <button onClick={handleAddUser} className="add-user-btn">
              Add User
            </button>
          </div>
        </div>

        {/* User List Section */}
        <div className="user-list-section">
          <h3 className="section-title">User List</h3>

          <div className="user-table">
            {/* Table Header */}
            <div className="table-header">
              <div className="header-cell header-number">#</div>
              <div className="header-cell header-name">User Name</div>
              <div className="header-cell header-email">Email</div>
              <div className="header-cell header-role">Role</div>
              <div className="header-cell header-actions">Actions</div>
            </div>

            {/* Table Rows */}
            {users.map((user: User, index: number) => (
              <div key={user.id} className="table-row">
                <div className="table-cell cell-number">{index + 1}.</div>
                <div className="table-cell cell-name">{user.name}</div>
                <div className="table-cell cell-email">{user.email}</div>
                <div className="table-cell cell-role">{user.role}</div>
                <div className="table-cell cell-actions">
                  <button 
                    onClick={() => handleEdit(user.id)} 
                    className="edit-btn"
                    type="button"
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(user.id)} 
                    className="delete-btn"
                    type="button"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
