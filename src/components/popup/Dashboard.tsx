import { motion } from "framer-motion"

import { StatCard } from "~components/popup/StatCard"
import { DogSprite } from "~components/dog/DogSprite"
import { useDashboard } from "~hooks/useDashboard"

const STAGE_LABELS = {
  puppy: "Puppy",
  smart: "Smart Dog",
  wizard: "Wizard Dog",
  cyber: "Cyber Dog"
}

export function Dashboard() {
  const { stats, loading } = useDashboard()

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-48 text-cozy-cocoa font-semibold">
        Waking up the dog…
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="cozy-card p-4 flex items-center gap-4 dark:bg-cozy-plum/90">
        <DogSprite mood="happy" stage={stats.dogStage} size={64} />
        <div>
          <h2 className="text-lg font-extrabold text-cozy-bark dark:text-cozy-cream">
            {STAGE_LABELS[stats.dogStage]}
          </h2>
          <p className="text-xs text-cozy-cocoa dark:text-cozy-sand/80 font-semibold">
            {stats.xp} XP · Level up by studying daily
          </p>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 gap-2">
        <StatCard label="Day streak" value={stats.streak} emoji="🔥" delay={0.05} />
        <StatCard
          label="Due reviews"
          value={stats.dueReviews}
          emoji="📚"
          delay={0.1}
        />
        <StatCard
          label="Memories"
          value={stats.memoriesCount}
          emoji="🧠"
          delay={0.15}
        />
        <StatCard label="XP" value={stats.xp} emoji="✨" delay={0.2} />
      </div>

      {stats.recentTopics.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="cozy-card p-3 dark:bg-cozy-plum/90">
          <h3 className="text-xs font-bold uppercase text-cozy-cocoa mb-2">
            Recent topics
          </h3>
          <ul className="space-y-1">
            {stats.recentTopics.map((topic, i) => (
              <li
                key={i}
                className="text-xs font-semibold text-cozy-bark dark:text-cozy-cream truncate">
                · {topic}
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      <p className="text-center text-xs text-cozy-cocoa/60 font-medium px-2">
        Highlight text on any page → Save to Dog Memory
      </p>
    </div>
  )
}
