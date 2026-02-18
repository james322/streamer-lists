import { Link } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { authClient } from '@/lib/auth-client'

export default function Version3() {
  const { data: session } = authClient.useSession()

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#0a0a0a] text-white relative overflow-hidden">
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage: `radial-gradient(circle at 25% 25%, rgba(212,175,55,0.3) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <motion.div
        className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-transparent via-[#d4af37] to-transparent"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.div
        className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-transparent via-[#d4af37] to-transparent"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 1.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      />

      <div className="relative z-10 min-h-full flex">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="w-1/2 flex flex-col justify-center px-16 py-20"
        >
          <div className="max-w-lg">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-[1px] bg-[#d4af37]" />
              <span className="text-[#d4af37] text-xs tracking-[0.4em] uppercase">
                Streamer Lists
              </span>
            </div>

            <h1 className="text-7xl font-light leading-[1] mb-6 tracking-tight">
              <span className="block text-white/90">The art of</span>
              <span className="block text-[#d4af37] italic">watching</span>
            </h1>

            <p className="text-lg text-white/50 leading-relaxed mb-12 font-light max-w-md">
              An elegant way to curate and watch your favorite streamers.
              Sophisticated, seamless, serene.
            </p>

            <div className="flex flex-col gap-4">
              {session?.user ? (
                <Link
                  to="/lists"
                  className="group inline-flex items-center gap-4 border border-[#d4af37]/30 text-[#d4af37] px-8 py-4 text-sm tracking-widest uppercase hover:bg-[#d4af37] hover:text-[#0a0a0a] transition-all duration-500"
                >
                  <span>Enter Your Lists</span>
                  <motion.span className="inline-block" whileHover={{ x: 5 }}>
                    →
                  </motion.span>
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="group inline-flex items-center gap-4 bg-[#d4af37] text-[#0a0a0a] px-8 py-4 text-sm tracking-widest uppercase hover:bg-white transition-all duration-500"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
                  </svg>
                  <span>Connect with Twitch</span>
                </Link>
              )}
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="w-1/2 relative flex items-center justify-center"
        >
          <div className="absolute inset-0 bg-gradient-to-l from-transparent via-[#0a0a0a] to-[#0a0a0a]" />

          <div className="relative">
            <motion.div
              className="w-[400px] h-[500px] border border-[#d4af37]/10 relative"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7, duration: 1 }}
            >
              <div className="absolute -top-4 -left-4 w-8 h-8 border-t border-l border-[#d4af37]/50" />
              <div className="absolute -top-4 -right-4 w-8 h-8 border-t border-r border-[#d4af37]/50" />
              <div className="absolute -bottom-4 -left-4 w-8 h-8 border-b border-l border-[#d4af37]/50" />
              <div className="absolute -bottom-4 -right-4 w-8 h-8 border-b border-r border-[#d4af37]/50" />

              <div className="p-10 h-full flex flex-col justify-between">
                <div>
                  <div className="text-[#d4af37] text-xs tracking-[0.3em] uppercase mb-4">
                    Features
                  </div>
                  <div className="space-y-6">
                    {[
                      {
                        num: 'I',
                        title: 'Curated Lists',
                        desc: 'Organize your streamers',
                      },
                      {
                        num: 'II',
                        title: 'Auto-Switch',
                        desc: 'Never miss a moment',
                      },
                      {
                        num: 'III',
                        title: 'Multi-View',
                        desc: 'Watch simultaneous',
                      },
                    ].map((item, i) => (
                      <motion.div
                        key={item.num}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1 + i * 0.15, duration: 0.6 }}
                        className="group flex items-start gap-4"
                      >
                        <span className="text-[#d4af37]/50 text-sm font-light">
                          {item.num}
                        </span>
                        <div>
                          <h3 className="text-white/80 font-light text-lg group-hover:text-[#d4af37] transition-colors duration-300">
                            {item.title}
                          </h3>
                          <p className="text-white/30 text-sm">{item.desc}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-end">
                  <div>
                    <div className="text-4xl font-light text-[#d4af37]">∞</div>
                    <div className="text-xs text-white/30 tracking-widest">
                      STREAMERS
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-light text-white/50">
                      Free
                    </div>
                    <div className="text-xs text-white/30 tracking-widest">
                      FOREVER
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
