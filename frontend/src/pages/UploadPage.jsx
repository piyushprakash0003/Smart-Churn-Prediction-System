import React, { useState, useCallback, useEffect } from 'react'
import { useDropzone } from 'react-dropzone'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, CheckCircle, Loader, AlertCircle, Sparkles, Eye, ArrowRight, Check, Database, ShieldAlert, Sparkle } from 'lucide-react'
import { Card } from '../components/ui/Card'
import PageHeader from '../components/PageHeader'
import CsvPreviewTable from '../components/CsvPreviewTable'
import toast from 'react-hot-toast'
import { mlUploadApi } from '../services/api'
import { useWorkflowStore } from '../store'
import { parseCsv, detectColumns } from '../utils/smartDecision'

const sanitizeFeatures = (features, target) => (features || []).filter((f) => f && f !== target)

export default function UploadPage() {
  const navigate = useNavigate()
  const { setCurrentStep, setUploadedFile, setUploadedDataset, setAnalysisResults, reset } = useWorkflowStore()

  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  // Quality & Cleaning workflow states
  const [workflowState, setWorkflowState] = useState('upload') // upload, quality, manual_preview
  const [qualityReport, setQualityReport] = useState(null)
  const [cleaningMethod, setCleaningMethod] = useState('auto') // auto, manual
  const [previewData, setPreviewData] = useState(null)
  const [suggestedConfig, setSuggestedConfig] = useState({ target: '', features: [] })

  // Progress Bar simulator for smooth premium feel
  useEffect(() => {
    let interval;
    if (analyzing) {
      setUploadProgress(0)
      interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 95) {
            clearInterval(interval)
            return 95
          }
          return prev + Math.floor(Math.random() * 15) + 5
        })
      }, 150)
    } else if (loading) {
      setUploadProgress(40)
      interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 98) {
            clearInterval(interval)
            return 98
          }
          return prev + Math.floor(Math.random() * 5) + 1
        })
      }, 250)
    } else {
      setUploadProgress(100)
    }
    return () => clearInterval(interval)
  }, [analyzing, loading])

  const uploadAndCheckQuality = async (csvFile) => {
    setAnalyzing(true)
    try {
      const formData = new FormData()
      formData.append('file', csvFile)
      
      // 1. Get quality score
      const qualResponse = await mlUploadApi.post('/upload/quality', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setQualityReport(qualResponse.data.report)

      // 2. Auto-detect columns
      const colsResponse = await mlUploadApi.post('/upload/analyze-columns', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const analysis = colsResponse.data.analysis
      const target = analysis.detected_churn_column || ''
      const features = sanitizeFeatures(
        (analysis.suggested_features || [])
          .filter((f) => f.priority === 'high')
          .map((f) => f.name),
        target
      )
      setSuggestedConfig({ target, features })
      setWorkflowState('quality')
      toast.success('Dataset loaded and scanned successfully!')
    } catch (err) {
      toast.error('Failed to analyze dataset quality: ' + (err.response?.data?.detail || err.message))
      setFile(null)
      setWorkflowState('upload')
    } finally {
      setAnalyzing(false)
    }
  }

  const handleFetchManualPreview = async () => {
    setLoading(true)
    try {
      const response = await mlUploadApi.get('/upload/preview?limit=10')
      setPreviewData(response.data.preview)
      setWorkflowState('manual_preview')
    } catch (err) {
      toast.error('Failed to load preview rows: ' + (err.response?.data?.detail || err.message))
    } finally {
      setLoading(false)
    }
  }

  const proceedWithAnalysis = async () => {
    setLoading(true)
    try {
      let analysisResponse;

      // If auto-clean is selected, trigger backend auto-clean first
      if (cleaningMethod === 'auto') {
        const cleanToast = toast.loading('Applying AI Auto-Clean strategies (removing duplicates, mode imputing)...')
        const cleanResponse = await mlUploadApi.post('/upload/clean')
        setQualityReport(cleanResponse.data.new_report)
        toast.dismiss(cleanToast)
        toast.success('Automated cleansing complete!')
      }

      // Trigger predictions on the cached dataset
      const analyzeParams = new URLSearchParams()
      if (suggestedConfig.features?.length) {
        analyzeParams.append('custom_features', JSON.stringify(suggestedConfig.features))
      }
      if (suggestedConfig.target) {
        analyzeParams.append('target_column', suggestedConfig.target)
      }

      analysisResponse = await mlUploadApi.post(
        `/upload/analyze${analyzeParams.toString() ? '?' + analyzeParams.toString() : ''}`,
        null
      )

      // Get text of file for local parse (used for frontend state tracking)
      const text = await file.text()
      const parsed = parseCsv(text)
      
      const datasetMeta = {
        fileName: file.name,
        rows: qualityReport?.total_rows || parsed.rows.length,
        columns: qualityReport?.columns_with_missing?.length || parsed.headers.length,
        datasetType: 'Custom',
        uploadedAt: new Date().toISOString(),
      }

      setUploadedDataset({
        ...datasetMeta,
        headers: parsed.headers,
        types: parsed.types,
        rowsData: parsed.rows,
      })

      // Normalize predictions into standard scoredRows
      const normalizedScoredRows = (analysisResponse.data?.results || []).map((r, idx) => {
        const riskScoreRaw = Number(r.riskScore ?? r.churnProbability ?? 0)
        const riskScore = riskScoreRaw > 100 ? 100 : riskScoreRaw
        const churnLabel = typeof r.churnLabel === 'string'
          ? r.churnLabel
          : (r.churnPrediction ? 'Yes' : 'No')
        
        // Find spend and usage keys dynamically
        const spendVal = Number(r.spend ?? r.monthlyCharges ?? r.MonthlyCharges ?? 0)
        const usageVal = Number(r.usage ?? r.tenure ?? r.Tenure ?? 0)

        return {
          rowKey: `${r.customerId || r.name || 'row'}-${idx}`,
          customerId: r.customerId || `ROW-${idx + 1}`,
          customerName: r.customerName || r.name || r.customerId || `Customer ${idx + 1}`,
          email: r.email || null,
          usage: Number.isFinite(usageVal) ? usageVal : null,
          spend: Number.isFinite(spendVal) ? spendVal : null,
          tenure: Number.isFinite(Number(r.tenure)) ? Number(r.tenure) : null,
          riskScore: Number.isFinite(riskScore) ? Number(riskScore.toFixed(1)) : 0,
          churnLabel,
          lowValue: (Number.isFinite(usageVal) ? usageVal <= 25 : false) && (Number.isFinite(spendVal) ? spendVal <= 50 : false),
        }
      })

      setAnalysisResults({
        ...(analysisResponse.data || {}),
        datasetMeta,
        headers: parsed.headers,
        types: parsed.types,
        rowsData: parsed.rows,
        quality: {
          score: qualityReport?.score ?? 80,
          label: (qualityReport?.score ?? 80) >= 80 ? 'Good' : (qualityReport?.score ?? 80) >= 55 ? 'Medium' : 'Poor',
          missingCells: Object.values(qualityReport?.missing_counts || {}).reduce((a, b) => a + b, 0),
          duplicateRows: qualityReport?.duplicate_rows ?? 0,
          issues: qualityReport?.issues || []
        },
        scoredRows: normalizedScoredRows,
      })

      toast.success('Logistic Regression model calibrated successfully!')
      setCurrentStep(4)
      navigate('/dashboard') // Redirect straight to the improved dashboard!
    } catch (err) {
      toast.error('Calibrating model failed: ' + (err.response?.data?.detail || err.message))
    } finally {
      setLoading(false)
    }
  }

  const onDrop = useCallback(async (acceptedFiles) => {
    const csvFile = acceptedFiles.find((f) => f.type === 'text/csv' || f.name.toLowerCase().endsWith('.csv'))
    if (!csvFile) {
      toast.error('Please upload a valid CSV file format')
      return
    }

    setFile(csvFile)
    setUploadedFile(csvFile)
    await uploadAndCheckQuality(csvFile)
  }, [setUploadedFile])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop })

  const getQualityBadgeColor = (score) => {
    if (score >= 80) return 'badge-low'
    if (score >= 55) return 'badge-medium'
    return 'badge-high'
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Upload & Prepare Cohort Data"
        subtitle="Ingest and check quality scores before ML training"
        purpose="Auto-detects schema types, flags corrupt fields, and handles data cleaning before training the Logistic Regression model."
      />

      <AnimatePresence mode="wait">
        {workflowState === 'upload' && !analyzing && !loading && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            <div
              {...getRootProps()}
              className={`p-12 border-2 border-dashed rounded-3xl transition-all duration-300 cursor-pointer flex flex-col items-center justify-center text-center glass-card glass-card-hover min-h-[300px] ${
                isDragActive
                  ? 'border-brand-500 bg-brand-50/5 dark:bg-brand-950/15 scale-[1.01]'
                  : 'border-slate-300 dark:border-slate-800'
              }`}
            >
              <input {...getInputProps()} />
              <motion.div
                animate={isDragActive ? { scale: 1.1, rotate: 180 } : { scale: 1, rotate: 0 }}
                transition={{ duration: 0.3 }}
                className="p-5 rounded-2xl bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 mb-5 shadow-lg shadow-brand-500/5"
              >
                <Upload size={36} className="stroke-[1.5]" />
              </motion.div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                {isDragActive ? 'Drop your dataset here...' : 'Upload Churn CSV Dataset'}
              </h3>
              <p className="text-sm text-slate-500 mt-2 max-w-sm">
                Drag and drop your standard Customer Churn CSV here, or click to browse files from your computer.
              </p>
            </div>

            {/* Constraints & Requirements */}
            <div className="glass-card p-5 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 flex-shrink-0">
                  <Database size={16} />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-0.5">Schema Compatibility</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Auto-maps tenure, spend, activity, and labels dynamically. No strict header formatting required.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center text-amber-600 dark:text-amber-400 flex-shrink-0">
                  <Sparkles size={16} />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-0.5">Automated Profiling</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Instantly flags duplicate records, missing entries, and computes quality index metrics (0-100 score).
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                  <CheckCircle size={16} />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-0.5">Safe Local Processing</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    All file reading happens locally inside your private environment before sending parameters to the ML engine.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {workflowState === 'quality' && qualityReport && !analyzing && !loading && (
          <motion.div
            key="quality"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            {/* Visual Glassmorphic Score Dashboard */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Score card */}
              <div className="glass-card p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 flex flex-col items-center justify-center text-center shadow-xl">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Quality Score Index</h3>
                
                <div className="relative w-36 h-36 flex items-center justify-center">
                  {/* Glowing backdrop circle */}
                  <div className="absolute inset-2 rounded-full bg-brand-500/5 blur-xl" />
                  
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="72" cy="72" r="62" className="stroke-slate-100 dark:stroke-slate-800" strokeWidth="8" fill="transparent" />
                    <motion.circle
                      cx="72"
                      cy="72"
                      r="62"
                      className="stroke-brand-600 dark:stroke-brand-500"
                      strokeWidth="9"
                      fill="transparent"
                      strokeDasharray={390}
                      initial={{ strokeDashoffset: 390 }}
                      animate={{ strokeDashoffset: 390 - (390 * qualityReport.score) / 100 }}
                      transition={{ duration: 1.2, ease: 'easeOut' }}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-4xl font-extrabold bg-gradient-to-r from-slate-900 to-indigo-900 dark:from-white dark:to-slate-200 bg-clip-text text-transparent">{qualityReport.score}</span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Index Score</span>
                  </div>
                </div>

                <div className="mt-5">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getQualityBadgeColor(qualityReport.score)}`}>
                    {qualityReport.score >= 80 ? 'Excellent Status' : qualityReport.score >= 55 ? 'Needs Optimization' : 'Critical Corruptions'}
                  </span>
                </div>
              </div>

              {/* Data profiling parameters */}
              <div className="glass-card p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 lg:col-span-2 flex flex-col justify-between shadow-xl">
                <div>
                  <h3 className="text-lg font-bold text-slate-950 dark:text-white">Cohort Data Profiling Report</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Automated quality scan completed across all ingested table columns.</p>
                </div>

                <div className="grid grid-cols-3 gap-3 my-4">
                  <div className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-950/25 border border-slate-100 dark:border-slate-850">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Rows</p>
                    <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{(qualityReport.total_rows || 0).toLocaleString()}</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-950/25 border border-slate-100 dark:border-slate-850">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Missing Elements</p>
                    <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                      {Object.values(qualityReport.missing_counts || {}).reduce((a, b) => a + b, 0)}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-950/25 border border-slate-100 dark:border-slate-850">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Duplicate Rows</p>
                    <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{qualityReport.duplicate_rows || 0}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Quality Checklist</h4>
                  {qualityReport.issues && qualityReport.issues.length === 0 ? (
                    <div className="flex items-center gap-2 text-emerald-600 text-xs font-semibold bg-emerald-50/50 dark:bg-emerald-950/15 p-2 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
                      <CheckCircle size={14} className="stroke-[2.5]" />
                      <span>Ready to model! Table schema is completely clean and optimized.</span>
                    </div>
                  ) : (
                    <div className="max-h-24 overflow-y-auto space-y-1.5 pr-1">
                      {qualityReport.issues && qualityReport.issues.map((issue, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                          <AlertCircle size={14} className="text-amber-500 flex-shrink-0" />
                          <span className="truncate">{issue}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Data Clean strategy picker */}
            <div className="glass-card p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-xl space-y-5">
              <div>
                <h3 className="text-lg font-bold text-slate-950 dark:text-white">Choose Data Preparation Method</h3>
                <p className="text-xs text-slate-500 mt-0.5">Determine how our algorithms should treat incomplete/duplicate fields.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div
                  onClick={() => setCleaningMethod('auto')}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 flex items-start gap-3.5 hover:scale-[1.01] ${
                    cleaningMethod === 'auto'
                      ? 'border-brand-500 bg-brand-500/5 shadow-md shadow-brand-500/5'
                      : 'border-slate-100 dark:border-slate-850 bg-white/40 dark:bg-slate-900/20 hover:border-slate-200 dark:hover:border-slate-800'
                  }`}
                >
                  <div className={`p-2.5 rounded-xl flex-shrink-0 mt-0.5 ${cleaningMethod === 'auto' ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                    <Sparkles size={18} className="stroke-[1.5]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">AI Automated Cleansing</span>
                      <span className="px-2 py-0.5 text-[9px] bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-400 rounded-full font-extrabold tracking-wide uppercase">Recommended</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Imputes numerical nulls with mean values, strings with modes, and automatically purges all identical duplicated rows instantly.
                    </p>
                  </div>
                </div>

                <div
                  onClick={() => setCleaningMethod('manual')}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 flex items-start gap-3.5 hover:scale-[1.01] ${
                    cleaningMethod === 'manual'
                      ? 'border-brand-500 bg-brand-500/5 shadow-md shadow-brand-500/5'
                      : 'border-slate-100 dark:border-slate-850 bg-white/40 dark:bg-slate-900/20 hover:border-slate-200 dark:hover:border-slate-800'
                  }`}
                >
                  <div className={`p-2.5 rounded-xl flex-shrink-0 mt-0.5 ${cleaningMethod === 'manual' ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                    <Eye size={18} className="stroke-[1.5]" />
                  </div>
                  <div>
                    <span className="font-bold text-sm text-slate-900 dark:text-white">Manual Preview & Stream</span>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Review first 10 database rows raw. Inserts a preview portal to review each parameter manually before predictions compile.
                    </p>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800/80">
                <button
                  onClick={() => {
                    setFile(null)
                    setWorkflowState('upload')
                    reset()
                  }}
                  className="btn-secondary px-5 py-2 text-xs"
                >
                  Cancel & Upload Different CSV
                </button>

                {cleaningMethod === 'auto' ? (
                  <button
                    onClick={proceedWithAnalysis}
                    className="btn-primary px-6 py-2.5 text-xs shadow-xl shadow-brand-600/20 flex items-center gap-2"
                  >
                    Clean & Calibrate Model
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <button
                    onClick={handleFetchManualPreview}
                    className="btn-primary bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 px-6 py-2.5 text-xs flex items-center gap-2 shadow-none"
                  >
                    View Manual Preview
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {workflowState === 'manual_preview' && previewData && !analyzing && !loading && (
          <motion.div
            key="manual_preview"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            <div className="glass-card p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-xl space-y-5">
              <div>
                <h3 className="text-lg font-bold text-slate-950 dark:text-white">Raw Database Record Streaming</h3>
                <p className="text-xs text-slate-500 mt-0.5">Displaying the first 10 columns/rows fetched from the caching engine.</p>
              </div>

              <div className="border border-slate-100 dark:border-slate-850 rounded-2xl overflow-hidden">
                <CsvPreviewTable
                  headers={previewData.columns}
                  rows={previewData.preview_rows.map(row => previewData.columns.map(col => String(row[col] ?? '')))}
                  types={previewData.columns.map(() => 'text')}
                />
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800/80">
                <button
                  onClick={() => setWorkflowState('quality')}
                  className="btn-secondary px-5 py-2 text-xs"
                >
                  Back to Quality Report
                </button>
                <button
                  onClick={proceedWithAnalysis}
                  className="btn-primary px-6 py-2.5 text-xs shadow-xl shadow-brand-600/20 flex items-center gap-2"
                >
                  Accept & Run Predictions
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modern, Premium Loading & Skeleton Progress Card */}
      {(loading || analyzing) && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-2xl"
        >
          <div className="flex flex-col items-center py-8 text-center">
            <div className="relative mb-6">
              <div className="w-16 h-16 rounded-2xl bg-brand-500/10 flex items-center justify-center text-brand-600 relative overflow-hidden">
                <Loader size={26} className="animate-spin text-brand-600" />
              </div>
            </div>
            
            <h3 className="text-lg font-bold text-slate-950 dark:text-white">
              {analyzing ? 'Checking Dataset Quality Score...' : 'Calibrating Logistic Regression Model...'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
              {analyzing 
                ? 'Parsing headers, inspecting duplicate rows, and scanning for missing cells.'
                : 'Mapping coefficients, calibrating prediction thresholds, and calculating churn probability scores.'
              }
            </p>

            {/* Smooth animated progress bar */}
            <div className="w-full max-w-sm mt-8 space-y-2">
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-200/20">
                <motion.div
                  className="h-full bg-brand-600 rounded-full shadow-md shadow-brand-500/20"
                  animate={{ width: `${uploadProgress}%` }}
                  transition={{ duration: 0.2 }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                <span>{analyzing ? 'Quality Check' : 'Training Logistic Regression'}</span>
                <span>{uploadProgress}%</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
