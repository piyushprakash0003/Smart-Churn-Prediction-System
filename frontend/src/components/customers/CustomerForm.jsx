import { useState } from 'react'
import { customerApi } from '../../services/api'
import { Button, Input, Select } from '../ui'
import toast from 'react-hot-toast'

const DEFAULTS = {
  name: '', email: '', phone: '', customerId: '',
  tenure: '', monthlyCharges: '', totalCharges: '',
  contract: '0', internetService: '0'
}

export default function CustomerForm({ initial, onSuccess }) {
  const [form, setForm] = useState(initial ? {
    ...initial,
    contract: String(initial.contract),
    internetService: String(initial.internetService),
  } : DEFAULTS)
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const payload = {
      ...form,
      tenure: Number(form.tenure),
      monthlyCharges: Number(form.monthlyCharges),
      totalCharges: Number(form.totalCharges),
      contract: Number(form.contract),
      internetService: Number(form.internetService),
    }
    try {
      if (initial?.id) {
        await customerApi.update(initial.id, payload)
        toast.success('Customer updated & re-predicted!')
      } else {
        await customerApi.create(payload)
        toast.success('Customer added & predicted!')
      }
      onSuccess()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Full Name *" value={form.name} onChange={set('name')} required />
        <Input label="Customer ID" value={form.customerId} onChange={set('customerId')} placeholder="Auto-generated" />
        <Input label="Email" type="email" value={form.email} onChange={set('email')} />
        <Input label="Phone" value={form.phone} onChange={set('phone')} />
      </div>

      <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Billing & Service Details</p>
        <div className="grid grid-cols-3 gap-4">
          <Input label="Tenure (months) *" type="number" min="0" value={form.tenure} onChange={set('tenure')} required />
          <Input label="Monthly Charges ($) *" type="number" min="0" step="0.01" value={form.monthlyCharges} onChange={set('monthlyCharges')} required />
          <Input label="Total Charges ($) *" type="number" min="0" step="0.01" value={form.totalCharges} onChange={set('totalCharges')} required />
        </div>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <Select label="Contract Type *" value={form.contract} onChange={set('contract')}>
            <option value="0">Month-to-month</option>
            <option value="1">One year</option>
            <option value="2">Two year</option>
          </Select>
          <Select label="Internet Service *" value={form.internetService} onChange={set('internetService')}>
            <option value="0">DSL</option>
            <option value="1">Fiber optic</option>
            <option value="2">No Internet</option>
          </Select>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" loading={loading}>
          {initial ? 'Update & Re-predict' : 'Add & Predict Churn'}
        </Button>
      </div>
    </form>
  )
}
