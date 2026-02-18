import { Link } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { authClient } from '@/lib/auth-client'

export default function Version1() {
  const { data: session } = authClient.useSession()

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#f5f0e8] relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="absolute top-0 right-0 w-1/3 h-full bg-[#d4c8b8] skew-x-12 translate-x-20" />
      <div className="absolute top-20 left-0 w-2 h-40 bg-[#8b4513]" />
      <div className="absolute bottom-0 right-40 w-2 h-60 bg-[#8b4513]" />

      <div className="relative z-10 px-6 py-16 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="mb-4">
            <span className="text-[#8b4513] text-sm tracking-[0.3em] uppercase font-medium">
              Streamer Lists
            </span>
          </div>

          <h1 className="text-[clamp(4rem,15vw,12rem)] font-black leading-[0.85] tracking-tight text-[#1a1a1a] mb-8">
            <span className="block">WATCH</span>
            <span className="block text-[#8b4513]">YOUR</span>
            <span className="block">WAY</span>
          </h1>

          <div className="max-w-xl">
            <p className="text-xl text-[#4a4a4a] leading-relaxed mb-10">
              Curate, organize, and watch. Your streams, your rules, your
              perfect viewing experience.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            {session?.user ? (
              <Link
                to="/lists"
                className="group inline-flex items-center gap-4 bg-[#1a1a1a] text-[#f5f0e8] px-10 py-5 text-lg font-bold tracking-wide hover:bg-[#8b4513] transition-colors duration-300"
              >
                <span>VIEW LISTS</span>
                <motion.span
                  className="inline-block"
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  →
                </motion.span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="group inline-flex items-center gap-4 bg-[#8b4513] text-[#f5f0e8] px-10 py-5 text-lg font-bold tracking-wide hover:bg-[#1a1a1a] transition-colors duration-300"
              >
                <svg
                  className="w-6 h-6"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
                </svg>
                <span>CONNECT WITH TWITCH</span>
              </Link>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {[
            {
              num: '01',
              title: 'CREATE',
              desc: 'Build custom lists of your favorite streamers',
            },
            {
              num: '02',
              title: 'ORGANIZE',
              desc: 'Drag, drop, prioritize your viewing queue',
            },
            {
              num: '03',
              title: 'WATCH',
              desc: 'Auto-switch when streams go offline',
            },
          ].map((item, i) => (
            <motion.div
              key={item.num}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + i * 0.1, duration: 0.6 }}
              className="group"
            >
              <div className="flex items-start gap-4">
                <span className="text-5xl font-black text-[#d4c8b8] group-hover:text-[#8b4513] transition-colors duration-300">
                  {item.num}
                </span>
                <div className="pt-2">
                  <h3 className="text-xl font-bold text-[#1a1a1a] mb-2 tracking-wide">
                    {item.title}
                  </h3>
                  <p className="text-[#6a6a6a]">{item.desc}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="mt-20 pt-10 border-t-2 border-[#d4c8b8]"
        >
          <div className="flex flex-wrap gap-16 items-end">
            {[
              { value: '∞', label: 'STREAMERS' },
              { value: '0ms', label: 'LATENCY' },
              { value: '100%', label: 'FREE' },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-6xl font-black text-[#1a1a1a]">
                  {stat.value}
                </div>
                <div className="text-sm tracking-[0.2em] text-[#8b4513] mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
