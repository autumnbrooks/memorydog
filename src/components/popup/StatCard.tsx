import { motion } from "framer-motion"

interface StatCardProps {
  label: string
  value: string | number
  emoji: string
  delay?: number
}

export function StatCard({ label, value, emoji, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="cozy-card p-3 flex flex-col gap-1 dark:bg-cozy-plum/90 dark:border-cozy-bark/40">
      <span className="text-lg">{emoji}</span>
      <span className="text-xl font-extrabold text-cozy-bark dark:text-cozy-cream">
        {value}
      </span>
      <span className="text-xs font-semibold text-cozy-cocoa/80 dark:text-cozy-sand/70">
        {label}
      </span>
    </motion.div>
  )
}
