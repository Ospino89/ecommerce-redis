export default function LatencyBadge({ source, responseTime }) {
    if (!source || source === 'mock') return null

    const isRedis = source === 'redis'

    return (
        <div className={`flex items-center justify-between px-4 py-2 text-xs border-b
      ${isRedis
                ? 'bg-green-50 border-green-100'
                : 'bg-amber-50 border-amber-100'}`}
        >
            <div className={`flex items-center gap-2 font-semibold
        ${isRedis ? 'text-green-700' : 'text-amber-700'}`}
            >
                <span className={`w-2 h-2 rounded-full animate-pulse
          ${isRedis ? 'bg-green-500' : 'bg-amber-500'}`}
                />
                {isRedis ? '⚡ Redis cache' : '🗄️ PostgreSQL'}
            </div>
            <div className="text-right">
                <span className={`font-mono font-bold text-sm
          ${isRedis ? 'text-green-700' : 'text-amber-700'}`}
                >
                    {responseTime} ms
                </span>
                <span className={`ml-1 text-[10px] opacity-60
          ${isRedis ? 'text-green-600' : 'text-amber-600'}`}
                >
                    respuesta
                </span>
            </div>
        </div>
    )
}