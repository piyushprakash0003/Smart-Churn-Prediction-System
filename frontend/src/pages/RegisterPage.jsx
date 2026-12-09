import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, MapPin } from 'lucide-react'
import PhoneInput from 'react-phone-number-input'
import 'react-phone-number-input/style.css'
import { authApi } from '../services/api'
import { useAuthStore } from '../store'
import { Button, Input, Select } from '../components/ui'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const [form, setForm] = useState({
    email: '',
    password: '',
    fullName: '',
    company: '',
    role: 'ROLE_USER',
    country: '',
    region: '',
    preferredLanguage: 'en',
    mobileNumber: '',
    autoDetectLocation: true
  })
  const [countries, setCountries] = useState([])
  const [regions, setRegions] = useState([])
  const [languages, setLanguages] = useState({})
  const [loading, setLoading] = useState(false)
  const [detectingLocation, setDetectingLocation] = useState(false)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    loadCountries()
    loadLanguages()
    if (form.autoDetectLocation) {
      detectLocation()
    }
  }, [])

  useEffect(() => {
    if (form.country) {
      loadRegions(form.country)
    }
  }, [form.country])

  const loadCountries = async () => {
    try {
      const { data } = await authApi.getCountries()
      setCountries(data)
    } catch (err) {
      console.error('Failed to load countries:', err)
    }
  }

  const loadRegions = async (countryCode) => {
    try {
      const { data } = await authApi.getRegions(countryCode)
      setRegions(data)
    } catch (err) {
      console.error('Failed to load regions:', err)
    }
  }

  const loadLanguages = async () => {
    try {
      const { data } = await authApi.getLanguages()
      setLanguages(data)
    } catch (err) {
      console.error('Failed to load languages:', err)
    }
  }

  const detectLocation = async () => {
    setDetectingLocation(true)
    try {
      const { data } = await authApi.detectLocation()
      setForm(prev => ({
        ...prev,
        country: data.country,
        region: data.region
      }))
    } catch (err) {
      console.error('Failed to detect location:', err)
    } finally {
      setDetectingLocation(false)
    }
  }

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await authApi.register(form)
      setAuth(data, data.token)
      toast.success('Account created! Welcome to RetainAI.')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-brand-900 to-slate-900 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-600 mb-4">
            <Zap size={28} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">RetainAI</h1>
          <p className="text-slate-400 mt-1">Start retaining customers with AI</p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 shadow-2xl border border-slate-200 dark:border-slate-800">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Create your account</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Full Name" placeholder="Jane Smith" value={form.fullName} onChange={set('fullName')} required />

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Mobile Number</label>
              <PhoneInput
                international
                countryCallingCodeEditable={false}
                defaultCountry="US"
                value={form.mobileNumber}
                onChange={(value) => setForm(p => ({ ...p, mobileNumber: value }))}
                className="phone-input"
              />
            </div>

            <Input label="Email" type="email" placeholder="you@company.com" value={form.email} onChange={set('email')} required />

            <div className="grid grid-cols-2 gap-4">
              <Select label="Country" value={form.country} onChange={(e) => {
                set('country')(e)
                setForm(p => ({ ...p, region: '' }))
              }} required>
                <option value="">Select Country</option>
                {countries.map(country => (
                  <option key={country.code} value={country.code}>
                    {country.flag} {country.name}
                  </option>
                ))}
              </Select>

              <Select label="Language" value={form.preferredLanguage} onChange={set('preferredLanguage')} required>
                {Object.entries(languages).map(([code, name]) => (
                  <option key={code} value={code}>{name}</option>
                ))}
              </Select>
            </div>

            {form.country && (
              <Select label="Region/State" value={form.region} onChange={set('region')}>
                <option value="">Select Region</option>
                {regions.map(region => (
                  <option key={region} value={region}>{region}</option>
                ))}
              </Select>
            )}

            <Input label="Company" placeholder="Acme Corp" value={form.company} onChange={set('company')} />
            <Input label="Password" type="password" placeholder="Min 6 characters" value={form.password} onChange={set('password')} required />

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="autoDetect"
                checked={form.autoDetectLocation}
                onChange={(e) => setForm(p => ({ ...p, autoDetectLocation: e.target.checked }))}
                className="rounded border-slate-300"
              />
              <label htmlFor="autoDetect" className="text-sm text-slate-600 dark:text-slate-400 flex items-center gap-1">
                <MapPin size={14} />
                Auto-detect my location
              </label>
              {detectingLocation && <span className="text-xs text-slate-500">Detecting...</span>}
            </div>

            <Button type="submit" className="w-full" loading={loading}>
              Create Account
            </Button>
          </form>

          <p className="text-center text-sm text-slate-600 dark:text-slate-400 mt-6">
            Already have an account? <Link to="/login" className="text-brand-600 hover:text-brand-700 font-medium">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
