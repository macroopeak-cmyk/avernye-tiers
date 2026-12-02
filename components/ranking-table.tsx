"use client"

import { useState } from "react"
import { RankedPlayer, Mode, Player } from "@/lib/tiers-data"
import { PlayerModal } from "./player-modal"
import { RankBadge, TierChip, getTierItems, getTitleInfo, regionStyle, skinOf } from "./mc-ui"

interface RankingTableProps {
  players: RankedPlayer[]
  selectedMode: Mode | "overall" | string
  compact?: boolean // для маленьких блоков (Home): без колонки тиров
}

export function RankingTable({ players, compact = false }: RankingTableProps) {
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null)
  const [skinErrors, setSkinErrors] = useState<Record<string, boolean>>({})

  return (
    <div className={`w-full flex flex-col ${compact ? "gap-2.5" : "gap-2"}`}>
      {!compact && (
        <div className="hidden md:flex items-center px-px text-[11px] font-bold tracking-[0.2em] text-zinc-600 uppercase select-none">
          <span className="w-[148px] shrink-0 pl-4">#</span>
          <span className="flex-1 pl-2.5">Player</span>
          <span className="w-[65px] shrink-0 text-center">Region</span>
          <span className="w-[360px] shrink-0 text-center">Tiers</span>
        </div>
      )}

      {players.map((player, index) => {
        const rank = index + 1
        const title = getTitleInfo(player.points)
        const region = regionStyle(player.region)
        const items = getTierItems(player.tiers)
        const skinUrl = skinErrors[player.id]
          ? "https://visage.surgeplay.com/bust/100/MHF_Steve"
          : skinOf(player, 100)

        if (compact) {
          // Карточка как на главной MCTiers: «выдвигается» при наведении
          return (
            <div
              key={player.id}
              onClick={() => setSelectedPlayer(player)}
              className="group relative rounded-2xl bg-[#141b26] border border-[#18202a] hover:bg-[#1b2538] hover:border-[#26334a] hover:scale-[1.026] hover:z-10 hover:shadow-xl hover:shadow-black/30 transition-all duration-200 ease-out cursor-pointer pb-3"
            >
              <div className="flex items-stretch min-h-[52px]">
                <RankBadge
                  rank={rank}
                  skinUrl={skinUrl}
                  size="md"
                  radius="rounded-tl-2xl"
                  onSkinError={() => setSkinErrors((p) => ({ ...p, [player.id]: true }))}
                />
                <div className="flex-1 min-w-0 flex flex-col justify-center pl-3 pr-2 py-1">
                  <span className="text-[22px] leading-tight font-semibold text-[#e8edf5] truncate">{player.username}</span>
                  <div className="flex items-center gap-1.5 text-[13px] text-[#c5cddb] min-w-0">
                    <img src={title.icon} alt="" className="w-[18px] h-[18px] object-contain shrink-0" />
                    <span className="truncate">{title.name}</span>
                    <span className="text-[#5d6a80] whitespace-nowrap">({player.points} points)</span>
                  </div>
                </div>
                <div className="flex items-center pr-4">
                  <span className={`min-w-[38px] text-center px-1.5 py-2 rounded-md text-[15px] font-extrabold ${region.box}`}>
                    {player.region || "EU"}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap items-start gap-x-1.5 gap-y-3 px-2.5 pt-3">
                {items.map((item) => (
                  <TierChip key={item.mode} item={item} />
                ))}
              </div>
            </div>
          )
        }

        return (
          <div
            key={player.id}
            onClick={() => setSelectedPlayer(player)}
            className="group relative flex items-stretch min-h-[72px] rounded-[10px] bg-[#141b26] border border-[#18202a] hover:bg-[#1a2434] hover:border-[#2b3a54] hover:-translate-x-3 transition-all duration-200 ease-out cursor-pointer"
          >
            <RankBadge
              rank={rank}
              skinUrl={skinUrl}
              size="md"
              onSkinError={() => setSkinErrors((p) => ({ ...p, [player.id]: true }))}
            />

            <div className="flex-1 min-w-0 flex flex-col justify-center gap-0.5 pl-2.5 pr-3 py-2">
              <span className="text-[20px] leading-tight font-semibold text-[#e3e8f0] truncate">{player.username}</span>
              <div className="flex items-center gap-1.5 text-[14px] text-[#c5cddb] min-w-0">
                <img src={title.icon} alt="" className="w-[20px] h-[20px] object-contain shrink-0" />
                <span className="truncate">{title.name}</span>
                <span className="text-[#5d6a80] whitespace-nowrap">({player.points} points)</span>
              </div>
            </div>

            <div className="flex items-center justify-center w-[65px] shrink-0 bg-[#171f2b]">
              <span className={`min-w-[36px] h-[30px] flex items-center justify-center px-2 rounded-md text-[14px] font-extrabold ${region.box}`}>
                {player.region || "EU"}
              </span>
            </div>

            <div className="hidden md:flex items-center justify-center gap-0 w-[360px] shrink-0 px-2 rounded-r-[10px]">
              {items.map((item) => (
                <TierChip key={item.mode} item={item} />
              ))}
            </div>
          </div>
        )
      })}

      {selectedPlayer && (
        <PlayerModal player={selectedPlayer} isOpen={!!selectedPlayer} onClose={() => setSelectedPlayer(null)} />
      )}
    </div>
  )
}
