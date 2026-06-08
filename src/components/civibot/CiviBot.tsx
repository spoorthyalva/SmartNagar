import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface CiviBotProps {
  message?: string
  size?: 'sm' | 'md' | 'lg'
  animate?: boolean
  className?: string
  mood?: 'happy' | 'thinking' | 'celebrate' | 'tip'
}

export function CiviBot({ message, size = 'md', animate = true, className, mood = 'happy' }: CiviBotProps) {
  const sizes = { sm: 'w-12 h-12', md: 'w-20 h-20', lg: 'w-28 h-28' }
  const textSizes = { sm: 'text-xs', md: 'text-sm', lg: 'text-base' }

  const eyes = {
    happy: '😊',
    thinking: '🤔',
    celebrate: '🎉',
    tip: '💡',
  }

  return (
    <div className={cn('flex items-start gap-4', className)}>
      <motion.div
        animate={animate ? { y: [0, -6, 0] } : undefined}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        className={cn('relative flex-shrink-0', sizes[size])}
      >
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-teal-400 to-civic-600 opacity-20 blur-lg" />
        <div className="relative flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-civic-700 to-teal-500 shadow-lg shadow-teal-500/30">
          <svg viewBox="0 0 80 80" className="h-[70%] w-[70%]" fill="none">
            <rect x="20" y="25" width="40" height="30" rx="8" fill="white" fillOpacity="0.9" />
            <circle cx="32" cy="38" r="4" fill="#1E3A5F" />
            <circle cx="48" cy="38" r="4" fill="#1E3A5F" />
            <path d="M30 48 Q40 54 50 48" stroke="#1E3A5F" strokeWidth="2" fill="none" strokeLinecap="round" />
            <rect x="35" y="15" width="10" height="12" rx="3" fill="white" fillOpacity="0.8" />
            <circle cx="40" cy="12" r="4" fill="#14B8A6" />
            <rect x="12" y="30" width="8" height="16" rx="4" fill="white" fillOpacity="0.7" />
            <rect x="60" y="30" width="8" height="16" rx="4" fill="white" fillOpacity="0.7" />
          </svg>
        </div>
        {mood !== 'happy' && (
          <span className="absolute -right-1 -top-1 text-lg">{eyes[mood]}</span>
        )}
      </motion.div>

      {message && (
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card max-w-sm px-4 py-3"
        >
          <p className={cn('font-medium text-civic-800', textSizes[size])}>
            <span className="font-sora text-teal-600">CiviBot: </span>
            {message}
          </p>
        </motion.div>
      )}
    </div>
  )
}

export function CiviBotFloating({ tip }: { tip: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed bottom-6 right-6 z-50 hidden md:block"
    >
      <CiviBot message={tip} size="sm" mood="tip" />
    </motion.div>
  )
}
