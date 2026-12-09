import axios from 'axios'
import { useAuthStore } from '../store'

const api = axios.create({ baseURL: '/api' })
export const mlUploadApi = axios.create({ baseURL: '/ml' })

const attachAuth = (client, { logoutOn403 = false } = {}) => {
  client.interceptors.request.use((config) => {
    const token = useAuthStore.getState().token
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  })

  client.interceptors.response.use(
    (res) => res,
    (err) => {
      const status = err.response?.status
      if (status === 401 || (logoutOn403 && status === 403)) {
        useAuthStore.getState().logout()
      }
      return Promise.reject(err)
    }
  )
}

attachAuth(api)
attachAuth(mlUploadApi)

export const authApi = {
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getCountries: () => api.get('/localization/countries'),
  getRegions: (countryCode) => api.get(`/localization/regions/${countryCode}`),
  getLanguages: () => api.get('/localization/languages'),
  detectLocation: (ipAddress) => api.post('/localization/detect-location', { ipAddress }),
}

export const customerApi = {
  getAll:   ()       => api.get('/customers'),
  getOne:   (id)     => api.get(`/customers/${id}`),
  create:   (data)   => api.post('/customers', data),
  update:   (id, d)  => api.put(`/customers/${id}`, d),
  updateStatus: (id, data) => api.patch(`/customers/${id}`, data),
  bulkImport: (data) => api.post('/customers/bulk-import', data),
  remove:   (id)     => api.delete(`/customers/${id}`),
  stats:    ()       => api.get('/dashboard/stats'),
  advancedAnalytics: (params) => api.get('/analytics/advanced', { params }),
}

export const alertApi = {
  getAll:      ()   => api.get('/alerts'),
  getUnread:   ()   => api.get('/alerts/unread'),
  markRead:    (id) => api.put(`/alerts/${id}/read`),
  markAllRead: ()   => api.put('/alerts/mark-all-read'),
  dismiss:     (id) => api.delete(`/alerts/${id}`),
}

export const chatbotApi = {
  sendMessage: (data) => api.post('/chatbot/message', data),
}

export const mlApi = {
  predict: (data) => api.post('/ml/predict/single', data),
}

export const datasetApi = {
  getMyDatasets: () => api.get('/datasets/my-datasets'),
  deleteDataset: (id) => api.delete(`/datasets/${id}`),
}

export default api
