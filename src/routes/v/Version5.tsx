import { Link } from '@tanstack/react-router'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { authClient } from '@/lib/auth-client'

export default function Version5() {
  const { data: session } = authClient.useSession()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })

  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%'])
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])

  return (
    <div
      ref={ref}
      className="min-h-[calc(100vh-64px)] bg-[#faf9f6] relative overflow-hidden"
    >
      <motion.div
        style={{ y, opacity }}
        className="absolute top-20 right-10 w-96 h-96"
      >
        <div className="w-full h-full bg-[#e8e4dd] rounded-full opacity-50" />
      </motion.div>

      <motion.div
        style={{ y }}
        className="absolute bottom-20 left-20 w-64 h-64"
      >
        <div className="w-full h-full border-2 border-[#1a1a1a] rounded-full opacity-20" />
      </motion.div>

      <div className="relative z-10 px-6 md:px-16 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-12 gap-4 items-start">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="col-span-12 md:col-span-7"
            >
              <div className="mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-[1px] bg-[#1a1a1a]" />
                  <span className="text-xs tracking-[0.3em] text-[#666] uppercase">
                    Streamer Lists
                  </span>
                </div>
              </div>

              <h1 className="text-[clamp(2.5rem,8vw,6rem)] font-light leading-[1] tracking-tight text-[#1a1a1a] mb-8">
                Watch
                <br />
                <span className="italic text-[#888]">beautifully</span>
              </h1>

              <p className="text-lg text-[#666] max-w-md leading-relaxed mb-12">
                Curate your streaming experience with elegant lists. Auto-switch
                between live streams, watch multiple at once.
              </p>

              <div className="flex flex-col gap-4">
                {session?.user ? (
                  <Link
                    to="/lists"
                    className="group inline-flex items-center gap-4 text-[#1a1a1a] w-fit"
                  >
                    <span className="text-lg tracking-wide">
                      View your lists
                    </span>
                    <motion.div
                      className="w-10 h-10 border border-[#1a1a1a] rounded-full flex items-center justify-center group-hover:bg-[#1a1a1a] group-hover:text-white transition-all duration-300"
                      whileHover={{ scale: 1.1 }}
                    >
                      →
                    </motion.div>
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="group inline-flex items-center gap-4 bg-[#1a1a1a] text-white px-8 py-4 w-fit hover:bg-[#333] transition-colors duration-300"
                  >
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
                    </svg>
                    <span className="tracking-wide">Connect with Twitch</span>
                  </Link>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="col-span-12 md:col-span-5 md:pl-8"
            >
              <div className="relative">
                <div className="absolute -top-4 -left-4 text-8xl font-light text-[#e8e4dd]">
                  01
                </div>
                <div className="relative bg-white p-8 shadow-lg border border-[#eee]">
                  <div className="space-y-8">
                    {[
                      {
                        title: 'Curate',
                        desc: 'Create beautiful lists of streamers',
                      },
                      { title: 'Watch', desc: 'Auto-switch to live streams' },
                      {
                        title: 'Multi-view',
                        desc: 'Watch several streams at once',
                      },
                    ].map((item, i) => (
                      <motion.div
                        key={item.title}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 + i * 0.1, duration: 0.6 }}
                        className="group"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-6 h-[1px] bg-[#1a1a1a]" />
                          <h3 className="text-lg font-medium text-[#1a1a1a]">
                            {item.title}
                          </h3>
                        </div>
                        <p className="text-[#888] text-sm pl-9">{item.desc}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 1 }}
            className="mt-32 grid grid-cols-3 gap-8 border-t border-[#e8e4dd] pt-16"
          >
            {[
              { value: '∞', label: 'Streamers', align: 'text-left' },
              { value: '0ms', label: 'Delay', align: 'text-center' },
              { value: 'Free', label: 'Forever', align: 'text-right' },
            ].map((stat) => (
              <div key={stat.label} className={stat.align}>
                <div className="text-5xl font-light text-[#1a1a1a]">
                  {stat.value}
                </div>
                <div className="text-xs tracking-[0.2em] text-[#888] mt-2 uppercase">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 1 }}
            className="mt-24 flex items-center justify-between text-xs tracking-widest text-[#888] uppercase"
          >
            <span>© 2025 Streamer Lists</span>
            <span>Designed for viewers</span>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
