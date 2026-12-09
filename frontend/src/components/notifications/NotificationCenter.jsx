import React, { useState, useEffect } from 'react';
import { Card } from '../ui';
import api from '../../services/api';

const NotificationCenter = () => {
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    fetchNotifications();
    fetchStats();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await api.get('/notifications');
      setNotifications(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch notifications');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/notifications/stats');
      setStats(response.data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      PENDING: 'bg-yellow-100 text-yellow-800 border border-yellow-300',
      SENT: 'bg-blue-100 text-blue-800 border border-blue-300',
      OPENED: 'bg-green-100 text-green-800 border border-green-300',
      FAILED: 'bg-red-100 text-red-800 border border-red-300',
      CLICKED: 'bg-purple-100 text-purple-800 border border-purple-300'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getChannelIcon = (channel) => {
    const icons = {
      EMAIL: '✉️',
      SMS: '📱',
      IN_APP: '🔔'
    };
    return icons[channel] || '📬';
  };

  const filteredNotifications = notifications.filter(notif => {
    if (filter === 'ALL') return true;
    return notif.status === filter;
  });

  if (loading) {
    return <div className="p-6 text-center">Loading notifications...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Notification Center</h1>

      {error && (
        <Card className="bg-red-50 border border-red-200">
          <div className="p-4 text-red-700">{error}</div>
        </Card>
      )}

      {/* Statistics */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <div className="p-4">
              <p className="text-gray-600 text-sm font-medium">Total Sent</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">{stats.totalSent || 0}</p>
            </div>
          </Card>

          <Card>
            <div className="p-4">
              <p className="text-gray-600 text-sm font-medium">Pending</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.pendingCount || 0}</p>
            </div>
          </Card>

          <Card>
            <div className="p-4">
              <p className="text-gray-600 text-sm font-medium">Opened</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{stats.openedCount || 0}</p>
            </div>
          </Card>

          <Card>
            <div className="p-4">
              <p className="text-gray-600 text-sm font-medium">Failed</p>
              <p className="text-3xl font-bold text-red-600 mt-2">{stats.failedCount || 0}</p>
            </div>
          </Card>

          <Card>
            <div className="p-4">
              <p className="text-gray-600 text-sm font-medium">Success Rate</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">
                {stats.totalSent > 0 ? ((stats.openedCount / stats.totalSent) * 100).toFixed(1) : 0}%
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* Filter Tabs */}
      <Card>
        <div className="p-6">
          <div className="flex gap-2 flex-wrap">
            {['ALL', 'PENDING', 'SENT', 'OPENED', 'FAILED'].map(status => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  filter === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Notifications List */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Notifications ({filteredNotifications.length})</h2>

          {filteredNotifications.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">No notifications found</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredNotifications.map((notif) => (
                <div key={notif._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xl">{getChannelIcon(notif.channel)}</span>
                        <span className="font-medium text-gray-900">{notif.type}</span>
                        <span className={`px-2 py-1 rounded text-xs font-bold ${getStatusColor(notif.status)}`}>
                          {notif.status}
                        </span>
                      </div>

                      {notif.subject && (
                        <p className="text-gray-900 font-medium mb-1">{notif.subject}</p>
                      )}

                      {notif.message && (
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">{notif.message}</p>
                      )}

                      <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                        {notif.recipientEmail && (
                          <span>📧 {notif.recipientEmail}</span>
                        )}
                        {notif.recipientPhone && (
                          <span>📱 {notif.recipientPhone}</span>
                        )}
                        {notif.sentAt && (
                          <span>✓ Sent: {new Date(notif.sentAt).toLocaleString()}</span>
                        )}
                        {notif.failureReason && (
                          <span className="text-red-600">❌ {notif.failureReason}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* Channel Breakdown */}
      {stats && (
        <Card>
          <div className="p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Channel Distribution</h2>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">✉️ Email</span>
                  <span className="text-sm font-bold text-gray-900">{stats.emailSent || 0}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${((stats.emailSent || 0) / (stats.totalSent || 1)) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">📱 SMS</span>
                  <span className="text-sm font-bold text-gray-900">{stats.smsSent || 0}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{ width: `${((stats.smsSent || 0) / (stats.totalSent || 1)) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">🔔 In-App</span>
                  <span className="text-sm font-bold text-gray-900">{stats.inAppSent || 0}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-purple-600 h-2 rounded-full"
                    style={{ width: `${((stats.inAppSent || 0) / (stats.totalSent || 1)) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Notification Tips */}
      <Card>
        <div className="p-6 bg-blue-50">
          <h2 className="text-lg font-bold text-gray-900 mb-3">💡 Notification Types</h2>

          <div className="space-y-2 text-sm text-gray-600">
            <p><strong>OFFER</strong> - Promotional discounts and special offers</p>
            <p><strong>FOLLOW_UP</strong> - Reminder messages for pending offers</p>
            <p><strong>ESCALATION</strong> - High-priority messages for support team</p>
            <p><strong>INFORMATIONAL</strong> - General updates and announcements</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default NotificationCenter;
