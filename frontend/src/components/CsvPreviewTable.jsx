import { motion } from 'framer-motion'
import { Card } from './ui/Card'

const CsvPreviewTable = ({ headers, rows, types }) => {
  const maxRows = Math.min(rows.length, 10)

  return (
    <Card animate={false} className="mt-6">
      <div className="p-4">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4">
          Preview ({maxRows} of {rows.length} rows)
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                {headers.map((header, idx) => (
                  <th key={idx} className="px-3 py-2 text-left font-medium text-slate-600 dark:text-slate-400">
                    <div className="font-semibold text-slate-900 dark:text-white">{header}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-500">
                      {types[idx] || 'unknown'}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, maxRows).map((row, ridx) => (
                <motion.tr
                  key={ridx}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: ridx * 0.05 }}
                  className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  {row.map((cell, cidx) => (
                    <td key={cidx} className="px-3 py-2 text-slate-700 dark:text-slate-300 truncate max-w-xs">
                      {String(cell || '').substring(0, 50)}
                    </td>
                  ))}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 text-xs text-slate-600 dark:text-slate-400">
          Total: {headers.length} columns × {rows.length} rows
        </div>
      </div>
    </Card>
  )
}

export default CsvPreviewTable
