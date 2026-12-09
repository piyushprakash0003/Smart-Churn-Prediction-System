import React, { useState } from 'react';
import { Card } from '../ui';
import api from '../../services/api';

const SimulationEngine = () => {
  const [simulationType, setSimulationType] = useState('discount-impact');
  const [formData, setFormData] = useState({
    currentChurnProbability: 0.75,
    discountPercentage: 20,
    customerSegment: 'STANDARD',
    priceIncreasePercentage: 0,
    totalCustomersAtRisk: 1000,
    averageChurnProbability: 0.65,
    campaignType: 'DISCOUNT_OFFER'
  });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: isNaN(value) ? value : parseFloat(value)
    }));
  };

  const runSimulation = async () => {
    try {
      setLoading(true);
      setError(null);
      let response;

      switch (simulationType) {
        case 'discount-impact':
          response = await api.post('/api/simulation/discount-impact', {
            currentChurnProbability: formData.currentChurnProbability,
            discountPercentage: formData.discountPercentage,
            customerSegment: formData.customerSegment
          });
          break;

        case 'price-increase':
          response = await api.post('/api/simulation/price-increase-impact', {
            currentChurnProbability: formData.currentChurnProbability,
            priceIncreasePercentage: formData.priceIncreasePercentage,
            customerSegment: formData.customerSegment
          });
          break;

        case 'campaign':
          response = await api.post('/api/simulation/campaign-effectiveness', {
            totalCustomersAtRisk: formData.totalCustomersAtRisk,
            averageChurnProbability: formData.averageChurnProbability,
            campaignType: formData.campaignType
          });
          break;

        default:
          break;
      }

      setResults(response?.data);
    } catch (err) {
      setError('Failed to run simulation');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">What-If Simulation Engine</h1>

      {/* Simulation Type Selection */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Select Simulation Type</h2>
          
          <div className="space-y-3">
            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                value="discount-impact"
                checked={simulationType === 'discount-impact'}
                onChange={(e) => setSimulationType(e.target.value)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="ml-3 text-gray-700 font-medium">Discount Impact Analysis</span>
            </label>

            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                value="price-increase"
                checked={simulationType === 'price-increase'}
                onChange={(e) => setSimulationType(e.target.value)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="ml-3 text-gray-700 font-medium">Price Increase Impact</span>
            </label>

            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                value="campaign"
                checked={simulationType === 'campaign'}
                onChange={(e) => setSimulationType(e.target.value)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="ml-3 text-gray-700 font-medium">Campaign Effectiveness</span>
            </label>
          </div>
        </div>
      </Card>

      {/* Input Form */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Simulation Parameters</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {simulationType === 'discount-impact' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Churn Probability (0.0 - 1.0)
                  </label>
                  <input
                    type="number"
                    name="currentChurnProbability"
                    min="0"
                    max="1"
                    step="0.01"
                    value={formData.currentChurnProbability}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Discount Percentage (%)
                  </label>
                  <input
                    type="number"
                    name="discountPercentage"
                    min="0"
                    max="100"
                    value={formData.discountPercentage}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Customer Segment
                  </label>
                  <select
                    name="customerSegment"
                    value={formData.customerSegment}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="PREMIUM">Premium</option>
                    <option value="STANDARD">Standard</option>
                    <option value="BUDGET">Budget</option>
                  </select>
                </div>
              </>
            )}

            {simulationType === 'price-increase' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Churn Probability
                  </label>
                  <input
                    type="number"
                    name="currentChurnProbability"
                    min="0"
                    max="1"
                    step="0.01"
                    value={formData.currentChurnProbability}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price Increase Percentage (%)
                  </label>
                  <input
                    type="number"
                    name="priceIncreasePercentage"
                    min="0"
                    max="100"
                    value={formData.priceIncreasePercentage}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Customer Segment
                  </label>
                  <select
                    name="customerSegment"
                    value={formData.customerSegment}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="PREMIUM">Premium</option>
                    <option value="STANDARD">Standard</option>
                    <option value="BUDGET">Budget</option>
                  </select>
                </div>
              </>
            )}

            {simulationType === 'campaign' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total Customers at Risk
                  </label>
                  <input
                    type="number"
                    name="totalCustomersAtRisk"
                    min="0"
                    value={formData.totalCustomersAtRisk}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Average Churn Probability
                  </label>
                  <input
                    type="number"
                    name="averageChurnProbability"
                    min="0"
                    max="1"
                    step="0.01"
                    value={formData.averageChurnProbability}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Campaign Type
                  </label>
                  <select
                    name="campaignType"
                    value={formData.campaignType}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="DISCOUNT_OFFER">Discount Offer</option>
                    <option value="PERSONALIZED_MESSAGE">Personalized Message</option>
                    <option value="PREMIUM_FEATURES">Premium Features</option>
                    <option value="CUSTOMER_SERVICE">Customer Service</option>
                    <option value="COMBINED">Combined</option>
                  </select>
                </div>
              </>
            )}
          </div>

          <button
            onClick={runSimulation}
            disabled={loading}
            className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Running Simulation...' : 'Run Simulation'}
          </button>
        </div>
      </Card>

      {/* Error Message */}
      {error && (
        <Card className="bg-red-50 border border-red-200">
          <div className="p-4 text-red-700">{error}</div>
        </Card>
      )}

      {/* Results */}
      {results && (
        <Card>
          <div className="p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Simulation Results</h2>

            {simulationType === 'discount-impact' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-gray-600 text-sm">Original Churn Probability</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {(results.originalChurnProbability * 100).toFixed(2)}%
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Simulated Churn Probability</p>
                  <p className="text-2xl font-bold text-green-600 mt-1">
                    {(results.simulatedChurnProbability * 100).toFixed(2)}%
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Churn Reduction</p>
                  <p className="text-2xl font-bold text-blue-600 mt-1">
                    {results.percentageReduction?.toFixed(2)}%
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Recommendation</p>
                  <p className="text-lg font-semibold text-purple-600 mt-1">
                    {results.recommendation}
                  </p>
                </div>
              </div>
            )}

            {simulationType === 'campaign' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-gray-600 text-sm">Estimated Retained Customers</p>
                  <p className="text-2xl font-bold text-green-600 mt-1">
                    {results.estimatedRetainedCustomers}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Effectiveness Rate</p>
                  <p className="text-2xl font-bold text-blue-600 mt-1">
                    {results.effectivenessRate?.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Total Campaign Cost</p>
                  <p className="text-2xl font-bold text-orange-600 mt-1">
                    ${results.totalCampaignCost?.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Estimated ROI</p>
                  <p className="text-2xl font-bold text-purple-600 mt-1">
                    {results.estimatedROI}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-gray-600 text-sm">Revenue Saved</p>
                  <p className="text-2xl font-bold text-green-600 mt-1">
                    ${results.estimatedRevenueSaved?.toLocaleString()}
                  </p>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};

export default SimulationEngine;
