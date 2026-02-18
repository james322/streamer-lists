import { Link } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { authClient } from '@/lib/auth-client'

export default function Version2() {
  const { data: session } = authClient.useSession()

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#fef9f3] relative overflow-hidden">
      <motion.div
        className="absolute w-[600px] h-[600px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(255,182,193,0.4) 0%, transparent 70%)',
          left: '-10%',
          top: '10%',
        }}
        animate={{
          scale: [1, 1.1, 1],
          rotate: [0, 10, 0],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute w-[500px] h-[500px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(173,216,230,0.4) 0%, transparent 70%)',
          right: '-5%',
          bottom: '5%',
        }}
        animate={{
          scale: [1.1, 1, 1.1],
          rotate: [0, -15, 0],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute w-[400px] h-[400px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(255,218,185,0.3) 0%, transparent 70%)',
          left: '30%',
          top: '50%',
        }}
        animate={{
          scale: [1, 1.2, 1],
          x: [0, 30, 0],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="relative z-10 px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.div
              className="inline-flex items-center gap-2 bg-white/60 backdrop-blur-sm px-6 py-3 rounded-full mb-10 shadow-lg shadow-pink-100/50"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <span className="w-2 h-2 bg-pink-400 rounded-full animate-pulse" />
              <span className="text-sm text-gray-600 font-medium">
                Your streams, beautifully organized
              </span>
            </motion.div>

            <h1 className="text-[clamp(3rem,12vw,8rem)] font-thin leading-[1.1] tracking-tight mb-8">
              <span className="block text-gray-800">Stream</span>
              <span className="block bg-gradient-to-r from-pink-400 via-purple-300 to-blue-300 bg-clip-text text-transparent">
                peacefully
              </span>
            </h1>

            <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-12 leading-relaxed font-light">
              Create curated lists of your favorite streamers. Watch them in a
              calm, distraction-free environment.
            </p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              {session?.user ? (
                <Link
                  to="/lists"
                  className="group relative inline-flex items-center gap-3 bg-gradient-to-r from-pink-300 to-purple-300 text-white px-10 py-5 rounded-full text-lg font-medium shadow-xl shadow-pink-200/50 hover:shadow-2xl hover:shadow-pink-300/50 transition-all duration-500"
                >
                  <span>My Lists</span>
                  <motion.span className="inline-block" whileHover={{ x: 5 }}>
                    →
                  </motion.span>
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="group relative inline-flex items-center gap-3 bg-white text-gray-700 px-10 py-5 rounded-full text-lg font-medium shadow-xl hover:shadow-2xl transition-all duration-500 border border-gray-100"
                >
                  <svg
                    className="w-5 h-5 text-purple-400"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
                  </svg>
                  <span>Connect with Twitch</span>
                </Link>
              )}
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 1 }}
            className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {[
              {
                icon: '✨',
                title: 'Curate Lists',
                desc: 'Organize streamers into beautiful collections',
                gradient: 'from-pink-200 to-rose-200',
              },
              {
                icon: '🌸',
                title: 'Auto-Switch',
                desc: 'Seamlessly move to the next live stream',
                gradient: 'from-purple-200 to-pink-200',
              },
              {
                icon: '💫',
                title: 'Multi-View',
                desc: 'Watch multiple streams at once',
                gradient: 'from-blue-200 to-purple-200',
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + i * 0.1, duration: 0.6 }}
                whileHover={{ y: -5, scale: 1.02 }}
                className="group"
              >
                <div className="bg-white/80 backdrop-blur-sm p-8 rounded-3xl shadow-lg shadow-gray-100/50 border border-white/50">
                  <div
                    className={`w-16 h-16 bg-gradient-to-br ${item.gradient} rounded-2xl flex items-center justify-center text-2xl mb-5 shadow-lg`}
                  >
                    {item.icon}
                  </div>
                  <h3 className="text-xl font-medium text-gray-800 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-gray-500 font-light">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 1 }}
            className="mt-20"
          >
            <div className="inline-flex items-center gap-8 bg-white/60 backdrop-blur-sm px-10 py-6 rounded-full shadow-lg">
              {[
                { value: '∞', label: 'Streamers', color: 'text-pink-400' },
                { value: '0ms', label: 'Delay', color: 'text-purple-400' },
                { value: 'Free', label: 'Forever', color: 'text-blue-400' },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className={`text-3xl font-medium ${stat.color}`}>
                    {stat.value}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
