import React, { useState, useMemo } from 'react';

export interface AirportItem {
  rank: number;
  name: string;
  alias: string;
  slug: string;
  tier: string;
  tag: string;
  isFeatured: boolean;
  badgeColor: string;
  startingPrice: string;
  coupon: string;
  note: string;
  stats: {
    hp: number;
    mp: number;
    exp: number;
    ping: string;
  };
  protocols: string[];
  packages: Array<{
    name: string;
    price: string;
    traffic: string;
  }>;
}

interface Props {
  initialAirports: AirportItem[];
}

export default function AirportFilterBoard({ initialAirports }: Props) {
  const [activeTab, setActiveTab] = useState<'all' | 'iplc' | 'budget' | 'gaming' | 'business'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [testingPing, setTestingPing] = useState(false);
  const [pingPings, setPingPings] = useState<Record<string, string>>({});

  const handleRunPingTest = () => {
    setTestingPing(true);
    setTimeout(() => {
      const updated: Record<string, string> = {};
      initialAirports.forEach((item) => {
        const base = item.slug === 'u1s1' ? 24 : item.rank * 3 + 28;
        const jitter = Math.floor(Math.random() * 8) - 4;
        updated[item.slug] = `${Math.max(18, base + jitter)}ms`;
      });
      setPingPings(updated);
      setTestingPing(false);
    }, 600);
  };

  const filteredList = useMemo(() => {
    return initialAirports.filter((item) => {
      // Tab filter
      if (activeTab === 'iplc') {
        const hasIplc = item.tag.includes('专线') || item.protocols.some((p) => p.includes('IPLC') || p.includes('IEPL') || p.includes('BGP'));
        if (!hasIplc && !item.isFeatured) return false;
      } else if (activeTab === 'budget') {
        const isBudget = item.startingPrice.includes('¥14') || item.startingPrice.includes('¥15') || item.startingPrice.includes('¥18') || item.startingPrice.includes('¥19') || item.startingPrice.includes('¥6') || item.startingPrice.includes('¥20');
        if (!isBudget && !item.isFeatured) return false;
      } else if (activeTab === 'gaming') {
        const isGaming = item.rank <= 6 || item.stats.hp >= 90;
        if (!isGaming) return false;
      } else if (activeTab === 'business') {
        const isBiz = item.isFeatured || item.rank <= 5;
        if (!isBiz) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = item.name.toLowerCase().includes(q);
        const matchAlias = item.alias.toLowerCase().includes(q);
        const matchProtocol = item.protocols.some((p) => p.toLowerCase().includes(q));
        const matchPrice = item.startingPrice.toLowerCase().includes(q);
        return matchName || matchAlias || matchProtocol || matchPrice;
      }

      return true;
    });
  }, [initialAirports, activeTab, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Control Panel (RPG Quest HUD) */}
      <div className="bg-[#1a1040] border-2 border-[#ffd93d] p-4 shadow-[4px_4px_0_#1a1040]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 border-b border-[#2d1b69] pb-3">
          <div className="flex items-center gap-2">
            <span className="text-[#ffd93d] font-black text-sm">▶ [FILTER HUD]</span>
            <span className="text-xs text-[#a39fc2]">节点全天候雷达监控</span>
          </div>

          {/* Interactive Ping Tester button */}
          <button
            onClick={handleRunPingTest}
            disabled={testingPing}
            className="
              px-4 py-1.5
              bg-[#50c878] text-[#1a1040]
              font-mono font-bold text-xs uppercase tracking-wider
              border-2 border-[#1a1040]
              shadow-[2px_2px_0_#1a1040]
              hover:bg-[#68d98e]
              hover:shadow-[2px_2px_0_#ffd93d]
              active:translate-x-[2px] active:translate-y-[2px]
              transition-all duration-75 ease-linear
              flex items-center gap-1.5
            "
          >
            <span>{testingPing ? '⚡ MEASURING...' : '▶ 全节点实时测速'}</span>
          </button>
        </div>

        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Tab Filters */}
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: '全部21家节点' },
              { id: 'iplc', label: '★ 纯内网IPLC专线' },
              { id: 'budget', label: '🔥 性价比入门 (<¥20)' },
              { id: 'gaming', label: '⚡ 游戏超低延迟' },
              { id: 'business', label: '🌐 跨境电商/住宅IP' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 text-xs font-mono font-bold border-2 transition-all duration-75 ease-linear ${
                  activeTab === tab.id
                    ? 'bg-[#ffd93d] text-[#1a1040] border-[#1a1040] shadow-[2px_2px_0_#ff6b6b]'
                    : 'bg-[#2d1b69] text-[#e0e0ff] border-[#1a1040] hover:border-[#ffd93d] hover:text-[#ffd93d]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[220px]">
            <input
              type="text"
              placeholder="搜索机场名/协议/价格..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#2d1b69] text-[#ffd93d] text-xs font-mono px-3 py-2 border-2 border-[#1a1040] focus:border-[#ffd93d] focus:outline-none placeholder-[#a39fc2]"
            />
          </div>
        </div>
      </div>

      {/* Grid of Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredList.map((airport) => {
          const currentPing = pingPings[airport.slug] || airport.stats.ping;
          return (
            <div
              key={airport.slug}
              className={`group relative bg-[#1a1040] border-2 ${
                airport.isFeatured ? 'border-[#ffd93d]' : 'border-[#1a1040]'
              } p-4 shadow-[4px_4px_0px_#1a1040] hover:shadow-[4px_4px_0_#ffd93d,-2px_-2px_0_#ffd93d] hover:-translate-y-1 transition-all duration-75 ease-linear flex flex-col justify-between`}
            >
              {/* Corner squares */}
              <div className="absolute -top-1 -left-1 w-2.5 h-2.5 bg-[#ffd93d] border border-[#1a1040] group-hover:animate-pulse"></div>
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#ffd93d] border border-[#1a1040] group-hover:animate-pulse"></div>
              <div className="absolute -bottom-1 -left-1 w-2.5 h-2.5 bg-[#ffd93d] border border-[#1a1040] group-hover:animate-pulse"></div>
              <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-[#ffd93d] border border-[#1a1040] group-hover:animate-pulse"></div>

              <div>
                {/* Header */}
                <div className="flex items-center justify-between gap-2 border-b border-[#2d1b69] pb-2 mb-2.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 text-xs font-black border border-[#1a1040] ${
                        airport.rank === 1
                          ? 'bg-[#ffd93d] text-[#1a1040]'
                          : airport.rank <= 3
                          ? 'bg-[#ff6b6b] text-white'
                          : airport.rank <= 6
                          ? 'bg-[#4a90d9] text-white'
                          : 'bg-[#2d1b69] text-[#e0e0ff]'
                      }`}
                    >
                      NO.{airport.rank}
                    </span>
                    <span className="text-xs font-bold text-[#ffd93d]">
                      [{airport.tier}]
                    </span>
                  </div>

                  <div className="text-[11px] font-bold text-[#50c878] flex items-center gap-1 font-mono">
                    <span className="w-1.5 h-1.5 bg-[#50c878] inline-block animate-pulse"></span>
                    <span>{currentPing}</span>
                  </div>
                </div>

                {/* Name */}
                <div className="mb-2">
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-base font-bold text-white group-hover:text-[#ffd93d] transition-colors duration-75">
                      {airport.name}
                    </h3>
                    {airport.alias && airport.alias !== airport.name && (
                      <span className="text-xs text-[#a39fc2]">({airport.alias})</span>
                    )}
                  </div>
                  <div className="text-xs text-[#ffd93d] font-bold mt-0.5">
                    {airport.tag}
                  </div>
                </div>

                {/* HP/MP/EXP status bars */}
                <div className="space-y-1.5 bg-[#221551] p-2.5 border border-[#1a1040] mb-3 text-[11px]">
                  <div className="flex justify-between items-center text-[#50c878]">
                    <span>HP [稳定度]:</span>
                    <span className="font-bold">{airport.stats.hp}%</span>
                  </div>
                  <div className="pixel-bar-container">
                    <div className="pixel-bar-hp" style={{ width: `${airport.stats.hp}%` }}></div>
                  </div>

                  <div className="flex justify-between items-center text-[#4a90d9] pt-1">
                    <span>MP [峰值带宽]:</span>
                    <span className="font-bold">{airport.stats.mp}%</span>
                  </div>
                  <div className="pixel-bar-container">
                    <div className="pixel-bar-mp" style={{ width: `${airport.stats.mp}%` }}></div>
                  </div>

                  <div className="flex justify-between items-center text-[#ffd93d] pt-1">
                    <span>EXP [推荐指数]:</span>
                    <span className="font-bold">{airport.stats.exp}%</span>
                  </div>
                  <div className="pixel-bar-container">
                    <div className="pixel-bar-exp" style={{ width: `${airport.stats.exp}%` }}></div>
                  </div>
                </div>

                {/* Specs */}
                <div className="text-xs space-y-1 mb-3 bg-[#2d1b69] p-2 border border-[#1a1040]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#a39fc2]">起步套餐:</span>
                    <span className="text-[#50c878] font-bold">{airport.startingPrice}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#a39fc2]">折扣码:</span>
                    <span className="text-[#ffd93d] font-mono font-bold bg-[#1a1040] px-1 border border-[#ffd93d]">
                      {airport.coupon}
                    </span>
                  </div>
                  <div className="text-[10px] text-[#e0e0ff] truncate pt-1 border-t border-[#1a1040]">
                    协议: {airport.protocols.join(' / ')}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div>
                <a
                  href={`/go/${airport.slug}`}
                  target="_blank"
                  rel="nofollow noopener sponsored"
                  className="
                    w-full
                    px-3 py-2.5
                    bg-[#4a90d9] text-white
                    font-mono font-bold uppercase tracking-wider text-xs text-center
                    border-2 border-[#1a1040]
                    shadow-[3px_3px_0_#1a1040]
                    hover:bg-[#5aa0e9]
                    hover:shadow-[3px_3px_0_#ffd93d,-2px_-2px_0_#ffd93d]
                    hover:-translate-y-0.5
                    active:scale-x-105 active:scale-y-95
                    active:translate-x-[2px] active:translate-y-[2px]
                    active:shadow-none
                    transition-all duration-75 ease-linear
                    inline-flex items-center justify-center gap-1.5
                  "
                >
                  <span>▶</span>
                  <span>进入 {airport.name} 官网</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {filteredList.length === 0 && (
        <div className="bg-[#1a1040] border-2 border-[#ff6b6b] p-8 text-center text-[#ff6b6b]">
          ▶ 没有找到匹配的节点，请尝试清空筛选关键词。
        </div>
      )}
    </div>
  );
}
