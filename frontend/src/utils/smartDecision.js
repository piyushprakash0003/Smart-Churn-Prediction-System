const toNum = (v) => {
  if (v === null || v === undefined) return NaN
  const cleaned = String(v).replace(/[$,%\s]/g, '')
  const n = Number(cleaned)
  return Number.isFinite(n) ? n : NaN
}

const toDate = (v) => {
  if (v === null || v === undefined || String(v).trim() === '') return null
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? null : d
}

const inferType = (values) => {
  const sample = values.filter((v) => v !== '' && v !== null && v !== undefined).slice(0, 120)
  if (!sample.length) return 'unknown'
  const numeric = sample.filter((v) => Number.isFinite(toNum(v))).length
  const dated = sample.filter((v) => toDate(v) !== null).length
  if (dated / sample.length > 0.8) return 'date'
  if (numeric / sample.length > 0.8) return 'number'
  return 'text'
}

export const parseCsv = (text) => {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
  if (!lines.length) return { headers: [], rows: [], types: {} }
  const headers = lines[0].split(',').map((h) => h.trim())
  const rows = lines.slice(1).map((line, idx) => {
    const cols = line.split(',')
    const row = { _rowId: idx + 1 }
    headers.forEach((h, i) => { row[h] = (cols[i] || '').trim() })
    return row
  })

  const types = {}
  headers.forEach((h) => { types[h] = inferType(rows.map((r) => r[h])) })
  return { headers, rows, types }
}

export const dataQuality = (rows, headers) => {
  const totalCells = Math.max(1, rows.length * Math.max(1, headers.length))
  let missing = 0
  for (const row of rows) {
    for (const h of headers) {
      const val = row[h]
      if (val === null || val === undefined || String(val).trim() === '') missing += 1
    }
  }

  const seen = new Set()
  let duplicateRows = 0
  for (const row of rows) {
    const key = headers.map((h) => String(row[h] ?? '')).join('|')
    if (seen.has(key)) duplicateRows += 1
    else seen.add(key)
  }

  const missingRatio = missing / totalCells
  const duplicateRatio = rows.length ? duplicateRows / rows.length : 0
  const score = Math.max(0, Math.round(100 - (missingRatio * 60 + duplicateRatio * 40) * 100))
  const label = score >= 80 ? 'Good' : score >= 55 ? 'Medium' : 'Poor'

  return {
    score,
    label,
    missingCells: missing,
    duplicateRows,
    issues: [
      missing ? `${missing} missing values found` : null,
      duplicateRows ? `${duplicateRows} duplicate rows found` : null,
    ].filter(Boolean),
  }
}

export const autoClean = (rows, headers, types) => {
  const dedup = []
  const seen = new Set()
  for (const row of rows) {
    const key = headers.map((h) => String(row[h] ?? '')).join('|')
    if (seen.has(key)) continue
    seen.add(key)
    dedup.push({ ...row })
  }

  const fillByHeader = {}
  for (const h of headers) {
    const vals = dedup.map((r) => r[h]).filter((v) => String(v ?? '').trim() !== '')
    if (types[h] === 'number') {
      const nums = vals.map(toNum).filter(Number.isFinite)
      const avg = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0
      fillByHeader[h] = String(Number(avg.toFixed(2)))
    } else {
      const freq = new Map()
      vals.forEach((v) => freq.set(v, (freq.get(v) || 0) + 1))
      fillByHeader[h] = [...freq.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || 'Unknown'
    }
  }

  return dedup.map((r) => {
    const row = { ...r }
    headers.forEach((h) => {
      if (String(row[h] ?? '').trim() === '') row[h] = fillByHeader[h]
    })
    return row
  })
}

export const detectColumns = (headers, types) => {
  const byName = (needles) => headers.find((h) => needles.some((n) => h.toLowerCase().includes(n)))
  const numeric = headers.filter((h) => types[h] === 'number')

  const id = byName(['customerid', 'customer_id', 'id']) || headers[0]
  const name = byName(['name', 'customer']) || headers[0]
  const usage = byName(['usage', 'activity', 'login', 'session']) || numeric[0] || null
  const spend = byName(['spend', 'monthly', 'charge', 'revenue', 'amount']) || numeric[1] || numeric[0] || null
  const tenure = byName(['tenure', 'month', 'lifetime']) || numeric[2] || numeric[1] || null
  const date = byName(['date', 'time', 'created', 'signup', 'joined']) || headers.find((h) => types[h] === 'date') || null
  const churn = byName(['churn', 'attrition', 'left', 'cancel']) || null

  return { id, name, usage, spend, tenure, date, churn }
}

const normalizeChurnValue = (v) => {
  const t = String(v ?? '').trim().toLowerCase()
  if (['yes', 'y', '1', 'true', 'churn', 'left'].includes(t)) return 'Yes'
  if (['no', 'n', '0', 'false', 'retain', 'stayed'].includes(t)) return 'No'
  return null
}

export const predictLogistic = (rows, mapping, thresholds) => {
  const enriched = rows.map((r, idx) => {
    const usage = Number(toNum(r[mapping.usage]))
    const spend = Number(toNum(r[mapping.spend]))
    const tenure = Number(toNum(r[mapping.tenure]))

    const usageN = Number.isFinite(usage) ? Math.max(0, Math.min(1, usage / 100)) : 0.35
    const spendN = Number.isFinite(spend) ? Math.max(0, Math.min(1, spend / 500)) : 0.35
    const tenureN = Number.isFinite(tenure) ? Math.max(0, Math.min(1, tenure / 72)) : 0.35

    // Raw risk signal before calibration.
    const rawScore = (1.9 * (1 - usageN)) + (1.2 * (1 - spendN)) + (0.9 * (1 - tenureN))

    return { r, idx, usage, spend, tenure, rawScore }
  })

  const rawValues = enriched.map((x) => x.rawScore)
  const mean = rawValues.reduce((a, b) => a + b, 0) / Math.max(1, rawValues.length)
  const variance = rawValues.reduce((acc, v) => acc + ((v - mean) ** 2), 0) / Math.max(1, rawValues.length)
  const std = Math.max(Math.sqrt(variance), 0.12)

  return enriched.map(({ r, idx, usage, spend, tenure, rawScore }) => {
    // Center to dataset mean so not everyone is classified as churn.
    const z = (rawScore - mean) / std
    const p = 1 / (1 + Math.exp(-z))
    const riskScore = Math.round(p * 100)

    const actualChurn = mapping.churn ? normalizeChurnValue(r[mapping.churn]) : null
    const churnLabel = actualChurn || (riskScore >= 55 ? 'Yes' : 'No')

    const lowValue = (Number.isFinite(usage) ? usage <= thresholds.usage : true)
      && (Number.isFinite(spend) ? spend <= thresholds.spend : true)

    return {
      ...r,
      _idx: idx,
      rowKey: `${r[mapping.id] || `ROW-${idx + 1}`}-${idx}`,
      customerId: r[mapping.id] || `ROW-${idx + 1}`,
      customerName: r[mapping.name] || `Customer ${idx + 1}`,
      usage: Number.isFinite(usage) ? usage : null,
      spend: Number.isFinite(spend) ? spend : null,
      tenure: Number.isFinite(tenure) ? tenure : null,
      eventDate: mapping.date ? r[mapping.date] : null,
      riskScore,
      churnLabel,
      lowValue,
      churnSource: actualChurn ? 'actual' : 'predicted',
    }
  })
}

export const confidenceLevel = (dataQualityScore, modelAccuracy = 0.78) => {
  const confidenceScore = Math.round((modelAccuracy * 100 * 0.6) + (dataQualityScore * 0.4))
  const level = confidenceScore >= 80 ? 'High' : confidenceScore >= 60 ? 'Medium' : 'Low'
  return { confidenceScore, level, modelAccuracy }
}

export const metricsFromRows = (rows) => {
  const HIGH_RISK_THRESHOLD = 60
  const total = rows.length
  const churnCount = rows.filter((r) => r.churnLabel === 'Yes').length
  const nonChurnCount = total - churnCount
  const highRisk = rows.filter((r) => r.riskScore >= HIGH_RISK_THRESHOLD).length
  const medRisk = rows.filter((r) => r.riskScore > 40 && r.riskScore < HIGH_RISK_THRESHOLD).length
  const lowRisk = rows.filter((r) => r.riskScore <= 40).length
  const lowValue = rows.filter((r) => r.lowValue).length
  const churnPct = total ? Number(((churnCount / total) * 100).toFixed(1)) : 0
  return { total, churnCount, nonChurnCount, highRisk, medRisk, lowRisk, lowValue, churnPct }
}

export const trendByDate = (rows) => {
  const dated = rows.filter((r) => toDate(r.eventDate))
  if (!dated.length) return null

  const map = new Map()
  dated.forEach((r) => {
    const d = toDate(r.eventDate)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    if (!map.has(key)) map.set(key, { period: key, total: 0, churn: 0 })
    const curr = map.get(key)
    curr.total += 1
    if (r.churnLabel === 'Yes') curr.churn += 1
  })

  return [...map.values()]
    .map((x) => ({ period: x.period, churnPct: Number(((x.churn / x.total) * 100).toFixed(1)), total: x.total }))
    .sort((a, b) => a.period.localeCompare(b.period))
}

export const generateInsights = (rows, metrics) => {
  if (!rows.length) return []
  const lowUsage = rows.filter((r) => Number.isFinite(r.usage) && r.usage <= 25).length
  const lowUsagePct = Number(((lowUsage / rows.length) * 100).toFixed(1))
  const churnLowActivity = rows.filter((r) => r.churnLabel === 'Yes' && Number.isFinite(r.usage) && r.usage <= 25).length
  const churnLowActivityPct = metrics.churnCount ? Number(((churnLowActivity / metrics.churnCount) * 100).toFixed(1)) : 0

  return [
    `${lowUsagePct}% users have low usage based on the uploaded dataset.`,
    `${churnLowActivityPct}% of churn users show low activity patterns.`,
    `${metrics.highRisk} users are high-risk (>=60 score), ${metrics.medRisk} medium-risk, ${metrics.lowRisk} low-risk.`,
  ]
}

export const summaryText = (metrics, insights) => {
  const mainReason = insights[1] ? insights[1].replace('.', '') : 'current risk distribution'
  return `Out of ${metrics.total.toLocaleString()} customers, ${metrics.churnCount.toLocaleString()} (${metrics.churnPct}%) are churn users based on uploaded data labels/predictions. Main pattern: ${mainReason}.`
}

export const toCsv = (rows, fields) => {
  const header = fields.join(',')
  const body = rows.map((r) => fields.map((f) => {
    const raw = String(r[f] ?? '').replaceAll('"', '""')
    return /[",\n]/.test(raw) ? `"${raw}"` : raw
  }).join(','))
  return [header, ...body].join('\n')
}
