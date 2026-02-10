import React, { useState, useEffect } from 'react';
import { getStats, listUsers, createUser } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#0071e3', '#34c759', '#ff9f0a', '#ff3b30', '#af52de'];

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [newUser, setNewUser] = useState({ username: '', password: '', role: 'Engineer', email: '' });
    const [loading, setLoading] = useState(true);
    const [success, setSuccess] = useState('');

    const fetchData = async () => {
        try {
            const [statsRes, usersRes] = await Promise.all([getStats(), listUsers()]);
            setStats(statsRes.data);
            setUsers(usersRes.data);
        } catch (err) {
            console.error("Failed to fetch admin data", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setSuccess('');
        try {
            await createUser(newUser);
            setNewUser({ username: '', password: '', role: 'Engineer', email: '' });
            setSuccess(`User "${newUser.username}" created successfully.`);
            fetchData();
        } catch (err) {
            alert("Error: " + (err.response?.data?.detail || 'Unknown error'));
        }
    };

    if (loading) {
        return (
            <div className="admin-container">
                <p style={{ color: 'var(--mid-gray)', fontSize: '0.9rem' }}>Loading dashboard…</p>
            </div>
        );
    }

    return (
        <div className="admin-container">
            <h1 className="admin-header">Overview</h1>

            {/* ─── Stat Cards ─── */}
            <div className="admin-grid admin-grid-2" style={{ marginBottom: '1.25rem' }}>
                <div className="admin-card">
                    <div className="stat-label">Total Users</div>
                    <div className="stat-value">{stats?.total_users || 0}</div>
                </div>
                <div className="admin-card">
                    <div className="stat-label">Total Queries</div>
                    <div className="stat-value">{stats?.total_queries || 0}</div>
                </div>
            </div>

            {/* ─── Charts ─── */}
            <div className="admin-grid admin-grid-charts" style={{ marginBottom: '1.25rem' }}>
                <div className="admin-card" style={{ height: '340px' }}>
                    <div className="card-title">Users by Role</div>
                    <ResponsiveContainer width="100%" height="85%">
                        <PieChart>
                            <Pie
                                data={stats?.user_distribution || []}
                                cx="50%"
                                cy="50%"
                                innerRadius={55}
                                outerRadius={85}
                                paddingAngle={4}
                                dataKey="count"
                                nameKey="role"
                                stroke="none"
                            >
                                {(stats?.user_distribution || []).map((_, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    background: '#fff',
                                    border: '1px solid #d2d2d7',
                                    borderRadius: '8px',
                                    fontSize: '0.8rem',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                                }}
                            />
                            <Legend
                                wrapperStyle={{ fontSize: '0.75rem', color: '#86868b' }}
                                iconType="circle"
                                iconSize={8}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                <div className="admin-card" style={{ height: '340px' }}>
                    <div className="card-title">Queries by Department</div>
                    <ResponsiveContainer width="100%" height="85%">
                        <BarChart data={stats?.query_analytics || []} barSize={28}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f2" vertical={false} />
                            <XAxis
                                dataKey="role"
                                stroke="#86868b"
                                tick={{ fontSize: 12, fill: '#86868b' }}
                                axisLine={{ stroke: '#d2d2d7' }}
                                tickLine={false}
                            />
                            <YAxis
                                stroke="#86868b"
                                tick={{ fontSize: 12, fill: '#86868b' }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <Tooltip
                                cursor={{ fill: 'rgba(0,0,0,0.03)' }}
                                contentStyle={{
                                    background: '#fff',
                                    border: '1px solid #d2d2d7',
                                    borderRadius: '8px',
                                    fontSize: '0.8rem',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                                }}
                            />
                            <Bar dataKey="count" fill="#0071e3" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* ─── User Management ─── */}
            <div className="admin-grid admin-grid-manage">
                {/* Create User */}
                <div className="admin-card">
                    <div className="card-title">Create User</div>
                    <form onSubmit={handleCreateUser}>
                        <div className="form-group">
                            <label>Username</label>
                            <input
                                className="form-input"
                                required
                                value={newUser.username}
                                onChange={e => setNewUser({ ...newUser, username: e.target.value })}
                                placeholder="john_doe"
                            />
                        </div>
                        <div className="form-group">
                            <label>Password</label>
                            <input
                                className="form-input"
                                type="password"
                                required
                                value={newUser.password}
                                onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                                placeholder="••••••••"
                            />
                        </div>
                        <div className="form-group">
                            <label>Access Level</label>
                            <select
                                className="form-input"
                                value={newUser.role}
                                onChange={e => setNewUser({ ...newUser, role: e.target.value })}
                            >
                                <option value="Engineer">Engineer</option>
                                <option value="Support">Support</option>
                                <option value="Ops">Ops</option>
                                <option value="Security">Security</option>
                                <option value="Admin">Admin</option>
                            </select>
                        </div>
                        {success && <p style={{ color: 'var(--green)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>{success}</p>}
                        <button type="submit" className="login-btn">Create User</button>
                    </form>
                </div>

                {/* Users Table */}
                <div className="admin-card" style={{ overflowY: 'auto', maxHeight: '460px' }}>
                    <div className="card-title">Registered Users</div>
                    <table className="user-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Username</th>
                                <th>Role</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(u => (
                                <tr key={u.id}>
                                    <td style={{ color: 'var(--mid-gray)' }}>#{u.id}</td>
                                    <td style={{ fontWeight: 500 }}>{u.username}</td>
                                    <td>
                                        <span className={`role-badge role-${u.role}`}>{u.role}</span>
                                    </td>
                                    <td><span className="status-active">Active</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
