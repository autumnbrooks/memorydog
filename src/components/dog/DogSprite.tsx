import { motion } from "framer-motion"

import type { DogMood, DogStage } from "~types"

interface DogSpriteProps {
  mood: DogMood
  stage: DogStage
  size: number
}

const STAGE_COLORS: Record<DogStage, { body: string; accent: string; hat?: string }> = {
  puppy: { body: "#E8C4A0", accent: "#8B5E3C" },
  smart: { body: "#D4A574", accent: "#5C3D2E" },
  wizard: { body: "#B8A0D4", accent: "#4A3F55", hat: "#6B5B95" },
  cyber: { body: "#A8D8EA", accent: "#2D4A5E", hat: "#00F5D4" }
}

export function DogSprite({ mood, stage, size }: DogSpriteProps) {
  const colors = STAGE_COLORS[stage]
  const scale = size / 72

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 72 72"
      style={{ overflow: "visible" }}
      animate={
        mood === "walk"
          ? { x: [0, 4, 0, -4, 0] }
          : mood === "excited" || mood === "happy"
            ? { y: [0, -6, 0] }
            : mood === "sad"
              ? { y: [0, 2, 0], rotate: [0, -3, 0] }
              : {}
      }
      transition={{
        repeat: mood === "walk" || mood === "excited" ? Infinity : 0,
        duration: mood === "walk" ? 0.8 : 0.5
      }}>
      {/* Shadow */}
      <ellipse cx="36" cy="68" rx="20" ry="4" fill="rgba(92,61,46,0.15)" />

      {/* Tail */}
      <motion.g
        style={{ originX: "54px", originY: "48px" }}
        animate={
          mood === "idle" || mood === "happy" || mood === "excited"
            ? { rotate: [-12, 12, -12] }
            : mood === "sleep"
              ? { rotate: -20 }
              : {}
        }
        transition={{ repeat: Infinity, duration: 0.5 }}>
        <ellipse cx="54" cy="48" rx="6" ry="10" fill={colors.body} />
      </motion.g>

      {/* Body — pixel-rounded */}
      <rect x="22" y="36" width="28" height="24" rx="8" fill={colors.body} />
      <rect x="26" y="40" width="20" height="16" rx="4" fill={colors.accent} opacity="0.15" />

      {/* Head */}
      <rect x="20" y="14" width="32" height="28" rx="10" fill={colors.body} />

      {/* Ears */}
      <rect x="16" y="12" width="10" height="14" rx="4" fill={colors.accent} />
      <rect x="46" y="12" width="10" height="14" rx="4" fill={colors.accent} />

      {/* Wizard / Cyber hat */}
      {stage === "wizard" && (
        <>
          <polygon points="36,4 20,18 52,18" fill={colors.hat ?? "#6B5B95"} />
          <rect x="32" y="2" width="8" height="6" rx="2" fill="#FFD700" opacity="0.8" />
        </>
      )}
      {stage === "cyber" && (
        <>
          <rect x="18" y="8" width="36" height="8" rx="2" fill={colors.hat ?? "#00F5D4"} opacity="0.9" />
          <rect x="24" y="6" width="6" height="4" fill="#FF006E" />
          <rect x="42" y="6" width="6" height="4" fill="#00F5D4" />
        </>
      )}
      {stage === "smart" && (
        <rect x="22" y="10" width="28" height="6" rx="2" fill="#5C3D2E" opacity="0.3" />
      )}

      {/* Eyes */}
      {mood === "sleep" ? (
        <>
          <line x1="28" y1="28" x2="34" y2="28" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" />
          <line x1="38" y1="28" x2="44" y2="28" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="30" cy="26" r="3" fill={colors.accent} />
          <circle cx="42" cy="26" r="3" fill={colors.accent} />
          {(mood === "excited" || mood === "happy" || mood === "asking") && (
            <circle cx="31" cy="25" r="1" fill="white" />
          )}
        </>
      )}

      {/* Nose & mouth */}
      <circle cx="36" cy="32" r="2.5" fill={colors.accent} />
      {mood === "happy" || mood === "excited" ? (
        <path d="M 32 36 Q 36 40 40 36" stroke={colors.accent} strokeWidth="1.5" fill="none" />
      ) : mood === "sad" ? (
        <path d="M 32 38 Q 36 34 40 38" stroke={colors.accent} strokeWidth="1.5" fill="none" />
      ) : (
        <line x1="34" y1="36" x2="38" y2="36" stroke={colors.accent} strokeWidth="1.5" />
      )}

      {/* Legs */}
      <motion.g
        animate={mood === "walk" ? { y: [0, -2, 0] } : {}}
        transition={{ repeat: Infinity, duration: 0.3 }}>
        <rect x="24" y="56" width="8" height="10" rx="3" fill={colors.accent} />
        <rect x="40" y="56" width="8" height="10" rx="3" fill={colors.accent} />
      </motion.g>

      {/* Sleep Zzz */}
      {mood === "sleep" && (
        <motion.text
          x="48"
          y="16"
          fontSize="10"
          fill={colors.accent}
          fontWeight="bold"
          animate={{ opacity: [0.3, 1, 0.3], y: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}>
          zzz
        </motion.text>
      )}

      {/* Scale wrapper for cyber glow */}
      {stage === "cyber" && (
        <rect
          x="18"
          y="12"
          width="36"
          height="48"
          rx="12"
          fill="none"
          stroke="#00F5D4"
          strokeWidth="1"
          opacity="0.3"
          transform={`scale(${scale})`}
        />
      )}
    </motion.svg>
  )
}
