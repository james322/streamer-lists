import { Link, createFileRoute } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { List, Radio, Sparkles, Users, Zap } from 'lucide-react'
import { authClient } from '@/lib/auth-client'

export const Route = createFileRoute('/')({
  component: HomePage,
  head: () => ({
    meta: [
      {
        title: 'Streamer Lists',
      },
    ],
  }),
})

// Glitch text component for cyberpunk effect
function GlitchText({ children }: { children: string }) {
  return (
    <div className="relative inline-block">
      <span className="relative z-10">{children}</span>
      <span
        className="absolute top-0 left-0 -z-10 text-cyan-400 opacity-70 animate-pulse"
        style={{
          clipPath: 'inset(0 0 50% 0)',
          transform: 'translate(-2px, 0)',
        }}
      >
        {children}
      </span>
      <span
        className="absolute top-0 left-0 -z-10 text-fuchsia-500 opacity-70"
        style={{ clipPath: 'inset(50% 0 0 0)', transform: 'translate(2px, 0)' }}
      >
        {children}
      </span>
    </div>
  )
}

// Animated gradient mesh background
function MeshBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Base dark gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" />

      {/* Animated gradient orbs */}
      <motion.div
        className="absolute w-[800px] h-[800px] rounded-full opacity-20 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(6,182,212,0.4) 0%, transparent 70%)',
          left: '10%',
          top: '20%',
        }}
        animate={{
          x: [0, 50, 0],
          y: [0, -30, 0],
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      <motion.div
        className="absolute w-[600px] h-[600px] rounded-full opacity-20 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(236,72,153,0.4) 0%, transparent 70%)',
          right: '5%',
          bottom: '10%',
        }}
        animate={{
          x: [0, -40, 0],
          y: [0, 40, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Scan line effect */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
        }}
      />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(6,182,212,0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(6,182,212,0.3) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
        }}
      />
    </div>
  )
}

// Neon card component
function NeonCard({
  icon: Icon,
  title,
  description,
  color,
  delay,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  color: string
  delay: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
      className="group relative"
    >
      {/* Glow effect */}
      <div
        className={`absolute -inset-0.5 rounded-2xl opacity-0 group-hover:opacity-100 transition duration-500 blur ${color}`}
      />

      {/* Card content */}
      <div className="relative p-8 bg-slate-950/80 backdrop-blur-sm border border-slate-800 rounded-2xl overflow-hidden">
        {/* Animated border gradient */}
        <div
          className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: `linear-gradient(90deg, transparent, ${color.replace('bg-', '').replace('500', '500')}, transparent)`,
            backgroundSize: '200% 100%',
            animation: 'shimmer 2s infinite',
          }}
        />

        <div className="relative z-10">
          <div
            className={`w-14 h-14 rounded-xl ${color.replace('bg-', 'bg-').replace('500', '500/20')} flex items-center justify-center mb-5 border ${color.replace('bg-', 'border-').replace('500', '500/30')}`}
          >
            <Icon className={`w-7 h-7 ${color.replace('bg-', 'text-')}`} />
          </div>

          <h3 className="text-xl font-bold text-white mb-3 tracking-tight">
            {title}
          </h3>
          <p className="text-slate-400 leading-relaxed">{description}</p>
        </div>

        {/* Corner accent */}
        <div
          className={`absolute top-0 right-0 w-20 h-20 ${color} opacity-10 blur-2xl rounded-full -translate-y-1/2 translate-x-1/2`}
        />
      </div>
    </motion.div>
  )
}

// Floating badge component
function FloatingBadge({
  children,
  icon: Icon,
  className,
}: {
  children: React.ReactNode
  icon: React.ComponentType<{ className?: string }>
  className?: string
}) {
  return (
    <motion.div
      className={`flex items-center gap-2 px-4 py-2 rounded-full border backdrop-blur-sm ${className}`}
      animate={{ y: [0, -5, 0] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    >
      <Icon className="w-4 h-4" />
      <span className="text-sm font-medium">{children}</span>
    </motion.div>
  )
}

function HomePage() {
  const { data: session } = authClient.useSession()

  return (
    <div className="relative min-h-[calc(100vh-64px)] overflow-hidden">
      <MeshBackground />

      {/* Hero Section */}
      <section className="relative px-6 pt-24 pb-20">
        <div className="max-w-6xl mx-auto">
          {/* Floating badges */}
          <div className="flex justify-center gap-4 mb-12">
            <FloatingBadge
              icon={Radio}
              className="border-cyan-500/30 bg-cyan-950/30 text-cyan-400"
            >
              Live Now
            </FloatingBadge>
            <FloatingBadge
              icon={Users}
              className="border-fuchsia-500/30 bg-fuchsia-950/30 text-fuchsia-400"
            >
              Multi-Stream
            </FloatingBadge>
            <FloatingBadge
              icon={Sparkles}
              className="border-amber-500/30 bg-amber-950/30 text-amber-400"
            >
              Auto-Switch
            </FloatingBadge>
          </div>

          {/* Main heading with glitch effect */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-8"
          >
            <h1 className="text-6xl md:text-8xl font-black tracking-tight mb-6">
              <span className="block text-white mb-2">
                <GlitchText>STREAM</GlitchText>
              </span>
              <span
                className="block bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-amber-400 bg-clip-text text-transparent"
                style={{
                  filter: 'drop-shadow(0 0 30px rgba(236,72,153,0.5))',
                }}
              >
                CENTER
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Curate your perfect viewing experience. Create lists, watch
              multiple streams, and never miss a moment.
            </p>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20"
          >
            {session?.user ? (
              <Link
                to="/lists"
                className="group relative inline-flex items-center gap-3 px-8 py-4 font-bold text-white overflow-hidden rounded-xl"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-fuchsia-500 transition-all duration-300 group-hover:scale-105" />
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-fuchsia-500 to-cyan-500" />
                <span className="relative flex items-center gap-2">
                  <List className="w-5 h-5" />
                  View My Lists
                </span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="group relative inline-flex items-center gap-3 px-8 py-4 font-bold text-white overflow-hidden rounded-xl"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-fuchsia-500 transition-all duration-300 group-hover:scale-105" />
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-fuchsia-500 to-cyan-500" />
                <svg
                  className="relative w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
                </svg>
                <span className="relative">Connect with Twitch</span>
              </Link>
            )}
          </motion.div>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <NeonCard
              icon={List}
              title="Smart Lists"
              description="Organize streamers into custom categories. Gaming, art, music, IRL—create the perfect lineup for any mood."
              color="bg-cyan-500"
              delay={0.3}
            />
            <NeonCard
              icon={Radio}
              title="Live Switching"
              description="Never stare at an offline screen. Automatically jump to the next live streamer in your queue."
              color="bg-fuchsia-500"
              delay={0.4}
            />
            <NeonCard
              icon={Zap}
              title="Dual View"
              description="Watch the stream and chat side-by-side. No more juggling browser tabs or missing the action."
              color="bg-amber-500"
              delay={0.5}
            />
          </div>

          {/* Stats section */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="mt-24 pt-12 border-t border-slate-800/50"
          >
            <div className="flex flex-wrap justify-center gap-12 md:gap-20">
              {[
                { value: '∞', label: 'Streamers' },
                { value: '0ms', label: 'Switch Delay' },
                { value: '100%', label: 'Free' },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="text-4xl md:text-5xl font-black text-white mb-2">
                    {stat.value}
                  </div>
                  <div className="text-sm text-slate-500 uppercase tracking-wider">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Add keyframes for shimmer animation */}
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </div>
  )
}
