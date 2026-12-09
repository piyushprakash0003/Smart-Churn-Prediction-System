import React, { useState, useRef } from 'react';
import { Card } from '../ui';
import api from '../../services/api';

const DomainDetection = () => {
  const fileInputRef = useRef(null);
  const [columnInput, setColumnInput] = useState('');
  const [columns, setColumns] = useState([]);
  const [detectionResult, setDetectionResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [uploadLoading, setUploadLoading] = useState(false);

  const handleAddColumn = (e) => {
    if (e.key === 'Enter' && columnInput.trim()) {
      setColumns([...columns, columnInput.trim()]);
      setColumnInput('');
    }
  };

  const handleRemoveColumn = (index) => {
    setColumns(columns.filter((_, i) => i !== index));
  };

  const handleCSVUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploadLoading(true);
      setError(null);

      // Read CSV file and extract column names
      const text = await file.text();
      const lines = text.trim().split('\n');
      if (lines.length === 0) {
        setError('CSV file is empty');
        return;
      }

      // Parse header row (first line of CSV)
      const headers = lines[0]
        .split(',')
        .map((col) => col.trim().replace(/^["']|["']$/g, ''))
        .filter((col) => col.length > 0);

      if (headers.length === 0) {
        setError('No columns found in CSV header');
        return;
      }

      // Set columns from CSV
      setColumns(headers);
      setError(null);
    } catch (err) {
      setError('Failed to parse CSV file: ' + err.message);
      console.error(err);
    } finally {
      setUploadLoading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const detectDomain = async () => {
    if (columns.length === 0) {
      setError('Please add at least one column name');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await api.post('/api/domain-detection/detect', {
        columnNames: columns
      });
      setDetectionResult(response.data);
    } catch (err) {
      setError('Failed to detect domain');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getDomainColor = (domain) => {
    const colors = {
      TELECOM: 'bg-blue-50 border-blue-200',
      BANKING: 'bg-green-50 border-green-200',
      ECOMMERCE: 'bg-orange-50 border-orange-200',
      SAAS: 'bg-purple-50 border-purple-200',
      INSURANCE: 'bg-red-50 border-red-200'
    };
    return colors[domain] || 'bg-gray-50 border-gray-200';
  };

  const getDomainIcon = (domain) => {
    const icons = {
      TELECOM: '📱',
      BANKING: '🏦',
      ECOMMERCE: '🛒',
      SAAS: '☁️',
      INSURANCE: '🛡️'
    };
    return icons[domain] || '🏢';
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Automatic Domain Detection</h1>

      {/* Input Card */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Add Dataset Columns</h2>

          <div className="space-y-4">
            {/* CSV Upload Section */}
            <div className="mb-6 pb-6 border-b border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Option 1: Upload CSV File</h3>
              <div className="flex items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleCSVUpload}
                  disabled={uploadLoading}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadLoading}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium rounded-lg flex items-center gap-2"
                >
                  <span>📁</span>
                  {uploadLoading ? 'Parsing...' : 'Upload CSV'}
                </button>
                {columns.length > 0 && (
                  <span className="text-sm text-green-600 font-medium">
                    ✓ {columns.length} columns imported
                  </span>
                )}
              </div>
            </div>

            {/* Manual Entry Section */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Option 2: Manual Entry</h3>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Column Name
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={columnInput}
                  onChange={(e) => setColumnInput(e.target.value)}
                  onKeyPress={handleAddColumn}
                  placeholder="Enter column name and press Enter"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={() => {
                    if (columnInput.trim()) {
                      setColumns([...columns, columnInput.trim()]);
                      setColumnInput('');
                    }
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Columns List */}
            {columns.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Added Columns ({columns.length})</p>
                <div className="flex flex-wrap gap-2">
                  {columns.map((col, idx) => (
                    <div
                      key={idx}
                      className="inline-flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-lg"
                    >
                      <span className="text-sm font-medium text-gray-900">{col}</span>
                      <button
                        onClick={() => handleRemoveColumn(idx)}
                        className="text-red-600 hover:text-red-700 font-bold"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            <button
              onClick={detectDomain}
              disabled={loading || columns.length === 0}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition disabled:opacity-50"
            >
              {loading ? 'Detecting Domain...' : 'Detect Domain'}
            </button>
          </div>
        </div>
      </Card>

      {/* Detection Result */}
      {detectionResult && (
        <>
          <Card className={`border-2 ${getDomainColor(detectionResult.detectedDomain)}`}>
            <div className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <span className="text-6xl">{getDomainIcon(detectionResult.detectedDomain)}</span>
                <div>
                  <p className="text-gray-600 text-sm">Detected Industry Domain</p>
                  <h2 className="text-3xl font-bold text-gray-900">
                    {detectionResult.detectedDomain}
                  </h2>
                </div>
              </div>

              <h3 className="text-lg font-bold text-gray-900 mb-4">Domain Metrics</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(detectionResult.metrics || {}).map(([key, value]) => (
                  <div key={key} className="bg-white bg-opacity-50 rounded-lg p-3">
                    <p className="text-xs text-gray-600 uppercase tracking-wide">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </p>
                    <p className="text-lg font-bold text-gray-900 mt-1">
                      {typeof value === 'object' ? JSON.stringify(value) : value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Domain Information */}
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Domain-Specific Insights</h3>

              <div className="space-y-4">
                {detectionResult.detectedDomain === 'TELECOM' && (
                  <>
                    <div className="border-l-4 border-blue-600 pl-4">
                      <h4 className="font-bold text-gray-900">Key Metrics for Telecom</h4>
                      <ul className="text-sm text-gray-600 mt-2 space-y-1">
                        <li>• Contract types (Month-to-month, One year, Two year)</li>
                        <li>• Internet service types (DSL, Fiber, No)</li>
                        <li>• Monthly and total charges</li>
                        <li>• Tenure and churn indicators</li>
                      </ul>
                    </div>
                    <div className="border-l-4 border-blue-600 pl-4">
                      <h4 className="font-bold text-gray-900">Recommended Actions</h4>
                      <ul className="text-sm text-gray-600 mt-2 space-y-1">
                        <li>• Focus on contract renewal strategies</li>
                        <li>• Target high-value internet service users</li>
                        <li>• Analyze monthly vs annual commitment impact</li>
                      </ul>
                    </div>
                  </>
                )}

                {detectionResult.detectedDomain === 'BANKING' && (
                  <>
                    <div className="border-l-4 border-green-600 pl-4">
                      <h4 className="font-bold text-gray-900">Key Metrics for Banking</h4>
                      <ul className="text-sm text-gray-600 mt-2 space-y-1">
                        <li>• Account balance and credit score</li>
                        <li>• Account age and tenure</li>
                        <li>• Transaction frequency</li>
                        <li>• Account type (checking, savings, investment)</li>
                      </ul>
                    </div>
                    <div className="border-l-4 border-green-600 pl-4">
                      <h4 className="font-bold text-gray-900">Recommended Actions</h4>
                      <ul className="text-sm text-gray-600 mt-2 space-y-1">
                        <li>• Cross-sell investment products</li>
                        <li>• Offer personalized financial planning</li>
                        <li>• Provide premium account features</li>
                      </ul>
                    </div>
                  </>
                )}

                {detectionResult.detectedDomain === 'ECOMMERCE' && (
                  <>
                    <div className="border-l-4 border-orange-600 pl-4">
                      <h4 className="font-bold text-gray-900">Key Metrics for E-commerce</h4>
                      <ul className="text-sm text-gray-600 mt-2 space-y-1">
                        <li>• Purchase frequency and recency</li>
                        <li>• Customer lifetime value (CLV)</li>
                        <li>• Average order value</li>
                        <li>• Product category preferences</li>
                      </ul>
                    </div>
                    <div className="border-l-4 border-orange-600 pl-4">
                      <h4 className="font-bold text-gray-900">Recommended Actions</h4>
                      <ul className="text-sm text-gray-600 mt-2 space-y-1">
                        <li>• Implement loyalty programs</li>
                        <li>• Send personalized product recommendations</li>
                        <li>• Offer exclusive member discounts</li>
                      </ul>
                    </div>
                  </>
                )}

                {detectionResult.detectedDomain === 'SAAS' && (
                  <>
                    <div className="border-l-4 border-purple-600 pl-4">
                      <h4 className="font-bold text-gray-900">Key Metrics for SaaS</h4>
                      <ul className="text-sm text-gray-600 mt-2 space-y-1">
                        <li>• Subscription plan and tier</li>
                        <li>• Feature usage and engagement</li>
                        <li>• API call frequency</li>
                        <li>• Support ticket volume</li>
                      </ul>
                    </div>
                    <div className="border-l-4 border-purple-600 pl-4">
                      <h4 className="font-bold text-gray-900">Recommended Actions</h4>
                      <ul className="text-sm text-gray-600 mt-2 space-y-1">
                        <li>• Upgrade to higher-tier plans</li>
                        <li>• Add advanced features</li>
                        <li>• Provide premium support tiers</li>
                      </ul>
                    </div>
                  </>
                )}

                {detectionResult.detectedDomain === 'INSURANCE' && (
                  <>
                    <div className="border-l-4 border-red-600 pl-4">
                      <h4 className="font-bold text-gray-900">Key Metrics for Insurance</h4>
                      <ul className="text-sm text-gray-600 mt-2 space-y-1">
                        <li>• Policy tenure and coverage type</li>
                        <li>• Premium amount and frequency</li>
                        <li>• Claims history and frequency</li>
                        <li>• Customer segment (individual, business)</li>
                      </ul>
                    </div>
                    <div className="border-l-4 border-red-600 pl-4">
                      <h4 className="font-bold text-gray-900">Recommended Actions</h4>
                      <ul className="text-sm text-gray-600 mt-2 space-y-1">
                        <li>• Bundle additional coverage types</li>
                        <li>• Offer renewal incentives</li>
                        <li>• Provide risk management services</li>
                      </ul>
                    </div>
                  </>
                )}
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  );
};

export default DomainDetection;
