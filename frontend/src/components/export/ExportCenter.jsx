import React, { useState } from 'react';
import { Card } from '../ui';
import api from '../../services/api';

const ExportCenter = () => {
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleExport = async (endpoint, filename) => {
    try {
      setLoading(endpoint);
      setError(null);
      setSuccess(null);

      const response = await api.get(endpoint, {
        responseType: endpoint.includes('csv') ? 'blob' : 'json'
      });

      if (endpoint.includes('csv')) {
        // Handle CSV file download
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
      } else {
        // Handle JSON download
        const dataStr = JSON.stringify(response.data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = window.URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
      }

      setSuccess(`Successfully exported ${filename}`);
    } catch (err) {
      setError(`Failed to export: ${err.message}`);
      console.error(err);
    } finally {
      setLoading(null);
    }
  };

  const exports = [
    {
      category: 'Customer Analysis',
      items: [
        {
          title: 'High-Risk Customers (CSV)',
          description: 'Export all customers with churn probability > 60%',
          endpoint: '/export/high-risk-customers/csv',
          filename: `high-risk-customers-${new Date().toISOString().split('T')[0]}.csv`,
          icon: '⚠️'
        },
        {
          title: 'High-Risk Customers (JSON)',
          description: 'Export high-risk customers in JSON format',
          endpoint: '/export/high-risk-customers/json',
          filename: `high-risk-customers-${new Date().toISOString().split('T')[0]}.json`,
          icon: '⚠️'
        }
      ]
    },
    {
      category: 'Reports & Analytics',
      items: [
        {
          title: 'Churn Report (CSV)',
          description: 'Comprehensive churn analysis with summary statistics',
          endpoint: '/export/churn-report/csv',
          filename: `churn-report-${new Date().toISOString().split('T')[0]}.csv`,
          icon: '📊'
        }
      ]
    },
    {
      category: 'Retention Workflows',
      items: [
        {
          title: 'Retention Actions (CSV)',
          description: 'Export all retention action history and outcomes',
          endpoint: '/export/retention-actions/csv',
          filename: `retention-actions-${new Date().toISOString().split('T')[0]}.csv`,
          icon: '🎯'
        }
      ]
    }
  ];

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Data Export Center</h1>

      {error && (
        <Card className="bg-red-50 border border-red-200">
          <div className="p-4 text-red-700">{error}</div>
        </Card>
      )}

      {success && (
        <Card className="bg-green-50 border border-green-200">
          <div className="p-4 text-green-700">{success}</div>
        </Card>
      )}

      {exports.map((exportGroup, idx) => (
        <div key={idx}>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">{exportGroup.category}</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exportGroup.items.map((item, itemIdx) => (
              <Card key={itemIdx} className="hover:shadow-lg transition">
                <div className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <span className="text-4xl">{item.icon}</span>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900">{item.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleExport(item.endpoint, item.filename)}
                    disabled={loading === item.endpoint}
                    className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition disabled:opacity-50"
                  >
                    {loading === item.endpoint ? 'Exporting...' : 'Download'}
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      ))}

      {/* Export Tips */}
      <Card>
        <div className="p-6 bg-blue-50">
          <h2 className="text-xl font-bold text-gray-900 mb-4">📌 Export Tips</h2>

          <div className="space-y-3">
            <div>
              <p className="font-medium text-gray-900">CSV Format</p>
              <p className="text-sm text-gray-600">Use CSV exports for Excel, Google Sheets, or other spreadsheet applications</p>
            </div>

            <div>
              <p className="font-medium text-gray-900">JSON Format</p>
              <p className="text-sm text-gray-600">Use JSON exports for programmatic access and integrations</p>
            </div>

            <div>
              <p className="font-medium text-gray-900">Data Filters</p>
              <p className="text-sm text-gray-600">All exports are automatically filtered to show only high-risk customers (60%+ churn probability)</p>
            </div>

            <div>
              <p className="font-medium text-gray-900">File Naming</p>
              <p className="text-sm text-gray-600">Files are automatically named with the export date for easy tracking</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Use Cases */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">💡 Common Use Cases</h2>

          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-gray-900">Sales Team Review</h3>
              <p className="text-sm text-gray-600">Export high-risk customers and assign to sales reps for targeted outreach</p>
            </div>

            <div>
              <h3 className="font-bold text-gray-900">Executive Reporting</h3>
              <p className="text-sm text-gray-600">Generate churn reports for stakeholders and board presentations</p>
            </div>

            <div>
              <h3 className="font-bold text-gray-900">CRM Integration</h3>
              <p className="text-sm text-gray-600">Import high-risk customers into your CRM system for campaign management</p>
            </div>

            <div>
              <h3 className="font-bold text-gray-900">Performance Analysis</h3>
              <p className="text-sm text-gray-600">Export retention actions to analyze effectiveness of retention campaigns</p>
            </div>

            <div>
              <h3 className="font-bold text-gray-900">Competitor Analysis</h3>
              <p className="text-sm text-gray-600">Use churn data to compare against industry benchmarks and competitors</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ExportCenter;
