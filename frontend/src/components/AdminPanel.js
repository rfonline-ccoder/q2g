import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { adminAPI } from '../services/api';

const AdminPanel = () => {
  const { user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Добавляем логирование для отладки
  useEffect(() => {
    console.log('🔍 AdminPanel: useEffect triggered');
    console.log('🔍 AdminPanel: user =', user);
    console.log('🔍 AdminPanel: isAdmin() =', isAdmin());
    console.log('🔍 AdminPanel: user.role =', user?.role);
    
    if (isAdmin()) {
      console.log('🔍 AdminPanel: Loading dashboard data...');
      loadDashboardData();
    } else {
      console.log('🔍 AdminPanel: User is not admin, showing access denied');
    }
  }, [isAdmin, user]);

  const loadDashboardData = async () => {
    console.log('🔍 AdminPanel: loadDashboardData started');
    setLoading(true);
    setError('');
    
    try {
      console.log('🔍 AdminPanel: Making API calls...');
      const [dashboardResult, usersResult, statsResult] = await Promise.all([
        adminAPI.getDashboard(),
        adminAPI.getUsers(),
        adminAPI.getStats()
      ]);

      console.log('🔍 AdminPanel: API results:', {
        dashboard: dashboardResult,
        users: usersResult,
        stats: statsResult
      });

      if (dashboardResult.success) {
        // Dashboard data will be used for charts
        console.log('🔍 AdminPanel: Dashboard data loaded successfully');
      }
      
      if (usersResult.success) {
        setUsers(usersResult.users);
        console.log('🔍 AdminPanel: Users data loaded successfully');
      }
      
      if (statsResult.success) {
        setStats(statsResult.stats);
        console.log('🔍 AdminPanel: Stats data loaded successfully');
      }
    } catch (error) {
      console.error('❌ AdminPanel: Error loading data:', error);
      setError('Ошибка загрузки данных: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      const result = await adminAPI.updateUserRole(userId, newRole);
      if (result.success) {
        setUsers(users.map(u => 
          u.id === userId ? { ...u, role: newRole } : u
        ));
        alert('Роль пользователя изменена');
      }
    } catch (error) {
      alert('Ошибка изменения роли: ' + error.message);
    }
  };

  const handleStatusChange = async (userId, newStatus) => {
    try {
      const result = await adminAPI.updateUserStatus(userId, newStatus);
      if (result.success) {
        setUsers(users.map(u => 
          u.id === userId ? { ...u, isActive: newStatus } : u
        ));
        alert('Статус пользователя изменен');
      }
    } catch (error) {
      alert('Ошибка изменения статуса: ' + error.message);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Вы уверены, что хотите удалить этого пользователя?')) {
      return;
    }

    try {
      const result = await adminAPI.deleteUser(userId);
      if (result.success) {
        setUsers(users.filter(u => u.id !== userId));
        alert('Пользователь удален');
      }
    } catch (error) {
      alert('Ошибка удаления пользователя: ' + error.message);
    }
  };

  if (!isAdmin()) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Доступ запрещен</h2>
          <p className="text-gray-600">У вас нет прав для доступа к админ панели.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <h1 className="text-xl font-semibold text-gray-900">Админ панель</h1>
              </div>
            </div>
            <div className="flex items-center">
              <span className="text-sm text-gray-500">
                Администратор: {user?.firstName || user?.username}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'dashboard', name: 'Дашборд' },
              { id: 'users', name: 'Пользователи' },
              { id: 'stats', name: 'Статистика' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {loading && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Загрузка...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Обзор системы</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="text-sm font-medium text-blue-800">Всего пользователей</h4>
                  <p className="text-2xl font-bold text-blue-900">{stats.totalUsers || 0}</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="text-sm font-medium text-green-800">Активных пользователей</h4>
                  <p className="text-2xl font-bold text-green-900">{stats.activeUsers || 0}</p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <h4 className="text-sm font-medium text-purple-800">Администраторов</h4>
                  <p className="text-2xl font-bold text-purple-900">{stats.adminUsers || 0}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg font-medium text-gray-900">Управление пользователями</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Пользователь
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Роль
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Статус
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Дата регистрации
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Действия
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((userItem) => (
                    <tr key={userItem.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {userItem.firstName || userItem.username}
                          </div>
                          <div className="text-sm text-gray-500">{userItem.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <select
                          value={userItem.role}
                          onChange={(e) => handleRoleChange(userItem.id, e.target.value)}
                          className="text-sm border-gray-300 rounded-md"
                          disabled={userItem.id === user.id} // Нельзя изменить свою роль
                        >
                          <option value="user">Пользователь</option>
                          <option value="moderator">Модератор</option>
                          <option value="admin">Администратор</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <select
                          value={userItem.isActive ? 'active' : 'inactive'}
                          onChange={(e) => handleStatusChange(userItem.id, e.target.value === 'active')}
                          className="text-sm border-gray-300 rounded-md"
                          disabled={userItem.id === user.id} // Нельзя деактивировать себя
                        >
                          <option value="active">Активный</option>
                          <option value="inactive">Неактивный</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(userItem.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleDeleteUser(userItem.id)}
                          className="text-red-600 hover:text-red-900"
                          disabled={userItem.id === user.id} // Нельзя удалить себя
                        >
                          Удалить
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Stats Tab */}
        {activeTab === 'stats' && (
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Детальная статистика</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-800">Пользователи по ролям</h4>
                  <div className="mt-2 space-y-2">
                    {stats.usersByRole?.map((role) => (
                      <div key={role.role} className="flex justify-between">
                        <span className="text-sm text-gray-600 capitalize">{role.role}</span>
                        <span className="text-sm font-medium text-gray-900">{role.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-800">Последние регистрации</h4>
                  <div className="mt-2 space-y-2">
                    {stats.recentUsers?.slice(0, 5).map((userItem) => (
                      <div key={userItem.id} className="flex justify-between">
                        <span className="text-sm text-gray-600">{userItem.username}</span>
                        <span className="text-sm text-gray-500">
                          {new Date(userItem.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
