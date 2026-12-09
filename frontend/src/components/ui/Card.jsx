import { cn } from '../../utils/helpers'
import { motion } from 'framer-motion'

export function Card({ children, className, animate = true, ...props }) {
  const Comp = animate ? motion.div : 'div'
  const anim = animate ? { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3 } } : {}
  return (
    <Comp className={cn('card p-6', className)} {...anim} {...props}>
      {children}
    </Comp>
  )
}

export function StatCard({ title, value, subtitle, icon: Icon, trend, color = 'brand' }) {
  const colors = {
    brand:   'bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400',
    red:     'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400',
    amber:   'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400',
    emerald: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400',
  }
  return (
    <Card className="flex items-start gap-4">
      {Icon && (
        <div className={cn('p-3 rounded-xl', colors[color])}>
          <Icon size={22} />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{title}</p>
        <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{value}</p>
        {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
      </div>
      {trend !== undefined && (
        <span className={cn('text-xs font-semibold px-2 py-1 rounded-lg',
          trend >= 0 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                     : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400')}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </span>
      )}
    </Card>
  )
}
