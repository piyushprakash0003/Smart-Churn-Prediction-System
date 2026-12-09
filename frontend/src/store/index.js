import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  hasHydrated: true,
  localization: {
    country: null,
    region: null,
    preferredLanguage: 'en',
    timezone: null,
    currency: 'USD',
    dateFormat: 'MM/dd/yyyy',
    mobileNumber: null,
    autoDetectLocation: true,
  },
  setAuth: (user, token) => set({
    user,
    token,
    isAuthenticated: true,
    localization: {
      country: user.country,
      region: user.region,
      preferredLanguage: user.preferredLanguage,
      timezone: user.timezone,
      currency: user.currency,
      dateFormat: user.dateFormat,
      mobileNumber: user.mobileNumber,
      autoDetectLocation: user.autoDetectLocation,
    }
  }),
  logout: () => set({
    user: null,
    token: null,
    isAuthenticated: false,
    localization: {
      country: null,
      region: null,
      preferredLanguage: 'en',
      timezone: null,
      currency: 'USD',
      dateFormat: 'MM/dd/yyyy',
      mobileNumber: null,
      autoDetectLocation: true,
    }
  }),
}))

export const useThemeStore = create(
  persist(
    (set) => ({
      theme: 'light',
      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      init: () => {}
    }),
    { name: 'theme-storage' }
  )
)

export const useWorkflowStore = create(
  persist(
    (set) => ({
      currentStep: 1,
      uploadedFile: null,
      uploadedDataset: null,
      detectedDomain: null,
      selectedFeatures: [],
      selectedHighRiskUserIds: [],
      retentionStats: null,
      analysisResults: null,
      
      setCurrentStep: (step) => set({ currentStep: step }),
      setUploadedFile: (file) => set({ uploadedFile: file }),
      setUploadedDataset: (dataset) => set({ uploadedDataset: dataset }),
      setDetectedDomain: (domain) => set({ detectedDomain: domain }),
      setSelectedFeatures: (features) => set({ selectedFeatures: features }),
      setSelectedHighRiskUserIds: (ids) => set({ selectedHighRiskUserIds: ids }),
      setRetentionStats: (stats) => set({ retentionStats: stats }),
      setAnalysisResults: (results) => set({ analysisResults: results }),
      
      nextStep: () => set((s) => ({ currentStep: Math.min(s.currentStep + 1, 9) })),
      reset: () => set({
        currentStep: 1,
        uploadedFile: null,
        uploadedDataset: null,
        detectedDomain: null,
        selectedFeatures: [],
        selectedHighRiskUserIds: [],
        retentionStats: null,
        analysisResults: null,
      }),
    }),
    { name: 'workflow-storage' }
  )
)

export const useAnalyticsStore = create(
  persist(
    (set) => ({
      previousDataset: null,
      currentDataset: null,
      customColumns: [],
      userFeedback: [],
      selectedChartType: 'line',
      tableData: [],
      insights: [],
      
      setPreviousDataset: (dataset) => set({ previousDataset: dataset }),
      setCurrentDataset: (dataset) => set({ currentDataset: dataset }),
      addCustomColumn: (column) => set((s) => ({ customColumns: [...s.customColumns, column] })),
      removeCustomColumn: (columnId) => set((s) => ({ customColumns: s.customColumns.filter(c => c.id !== columnId) })),
      addFeedback: (feedback) => set((s) => ({ userFeedback: [...s.userFeedback, { ...feedback, id: Date.now(), date: new Date().toISOString() }] })),
      setSelectedChartType: (type) => set({ selectedChartType: type }),
      setTableData: (data) => set({ tableData: data }),
      setInsights: (insights) => set({ insights }),
      clearAnalytics: () => set({
        previousDataset: null,
        currentDataset: null,
        customColumns: [],
        userFeedback: [],
        selectedChartType: 'line',
        tableData: [],
        insights: [],
      }),
    }),
    { name: 'analytics-storage' }
  )
)
