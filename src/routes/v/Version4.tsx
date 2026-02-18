import { Link } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { authClient } from '@/lib/auth-client'

export default function Version4() {
  const { data: session } = authClient.useSession()

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#0c0c1d] relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,136,0.03) 2px, rgba(0,255,136,0.03) 4px)',
        }}
      />

      <motion.div
        className="absolute inset-0 opacity-20"
        animate={{
          backgroundPosition: ['0% 0%', '100% 100%'],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          repeatType: 'reverse',
        }}
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 80%, rgba(255,0,128,0.3) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(0,255,136,0.3) 0%, transparent 50%),
            radial-gradient(circle at 50% 50%, rgba(0,136,255,0.2) 0%, transparent 50%)
          `,
        }}
      />

      <div className="relative z-10 px-6 py-16">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <motion.div
              className="inline-block mb-6"
              animate={{
                textShadow: [
                  '0 0 10px #00ff88, 0 0 20px #00ff88',
                  '0 0 20px #ff0080, 0 0 40px #ff0080',
                  '0 0 10px #00ff88, 0 0 20px #00ff88',
                ],
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <span className="text-[#00ff88] font-mono text-sm tracking-[0.5em]">
                PRESS START
              </span>
            </motion.div>

            <h1 className="text-[clamp(3rem,10vw,7rem)] font-black leading-[0.9] mb-8 tracking-tight">
              <motion.span
                className="block text-white"
                animate={{
                  textShadow: [
                    '2px 2px 0 #ff0080, -2px -2px 0 #00ff88',
                    '-2px 2px 0 #0088ff, 2px -2px 0 #ff0080',
                    '2px 2px 0 #ff0080, -2px -2px 0 #00ff88',
                  ],
                }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                STREAMER
              </motion.span>
              <span className="block bg-gradient-to-r from-[#00ff88] via-[#0088ff] to-[#ff0080] bg-clip-text text-transparent">
                LISTS
              </span>
            </h1>

            <p className="text-lg text-white/60 max-w-xl mx-auto mb-10 font-mono">
              {`> Create lists. Watch streams. Level up.`}
            </p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              {session?.user ? (
                <Link
                  to="/lists"
                  className="group relative inline-flex items-center gap-3 bg-[#00ff88] text-[#0c0c1d] px-8 py-4 font-bold tracking-wide hover:bg-white transition-colors duration-300"
                  style={{
                    boxShadow:
                      '0 0 20px rgba(0,255,136,0.5), inset 0 0 20px rgba(0,255,136,0.3)',
                  }}
                >
                  <span className="font-mono">{'>'} VIEW LISTS</span>
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="group relative inline-flex items-center gap-3 border-2 border-[#ff0080] text-[#ff0080] px-8 py-4 font-bold tracking-wide hover:bg-[#ff0080] hover:text-white transition-all duration-300"
                  style={{
                    boxShadow: '0 0 20px rgba(255,0,128,0.3)',
                  }}
                >
                  <svg
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
                  </svg>
                  <span className="font-mono">{'>'} CONNECT</span>
                </Link>
              )}
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-16"
          >
            {[
              {
                icon: '🎮',
                title: 'LISTS',
                desc: 'Organize your favorite streamers',
                color: '#00ff88',
              },
              {
                icon: '⚡',
                title: 'AUTO-SWITCH',
                desc: 'Jump to the next live stream',
                color: '#0088ff',
              },
              {
                icon: '📺',
                title: 'MULTI-VIEW',
                desc: 'Watch multiple streams at once',
                color: '#ff0080',
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + i * 0.1, duration: 0.5 }}
                whileHover={{ scale: 1.02 }}
                className="relative group"
              >
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl"
                  style={{ backgroundColor: item.color }}
                />
                <div
                  className="relative bg-white/5 border border-white/10 p-6 backdrop-blur-sm group-hover:border-white/30 transition-colors duration-300"
                  style={{
                    clipPath:
                      'polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 20px 100%, 0 calc(100% - 20px))',
                  }}
                >
                  <div className="text-3xl mb-4">{item.icon}</div>
                  <h3
                    className="text-xl font-bold mb-2 font-mono"
                    style={{ color: item.color }}
                  >
                    {item.title}
                  </h3>
                  <p className="text-white/50 text-sm font-mono">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.8 }}
            className="mt-16 flex justify-center"
          >
            <div className="inline-flex items-center gap-8 bg-white/5 border border-white/10 px-10 py-4 backdrop-blur-sm">
              {[
                { value: '∞', label: 'STREAMS', color: 'text-[#00ff88]' },
                { value: '0ms', label: 'LATENCY', color: 'text-[#0088ff]' },
                { value: 'FREE', label: 'FOREVER', color: 'text-[#ff0080]' },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className={`text-2xl font-bold font-mono ${stat.color}`}>
                    {stat.value}
                  </div>
                  <div className="text-xs text-white/40 mt-1 font-mono">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            className="mt-16 text-center"
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <span className="text-white/30 font-mono text-sm tracking-widest">
              ▼ INSERT COIN TO CONTINUE ▼
            </span>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
