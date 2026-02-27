"use client";

import { useRouter } from "next/navigation";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";
import { cn } from "@/lib/utils";

interface MenuItemProps {
  icon: string;
  label: string;
  description?: string;
  onClick: () => void;
  badge?: string;
  danger?: boolean;
}

function MenuItem({ icon, label, description, onClick, badge, danger }: MenuItemProps) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-zinc-800/60 active:bg-zinc-800 transition-colors rounded-xl text-left"
    >
      <span className="text-xl w-7 flex-shrink-0">{icon}</span>
      <div className="flex-1 min-w-0">
        <div className={cn("text-sm font-medium", danger ? "text-red-400" : "text-white")}>
          {label}
        </div>
        {description && (
          <div className="text-xs text-zinc-500 mt-0.5 truncate">{description}</div>
        )}
      </div>
      {badge && (
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-medium flex-shrink-0">
          {badge}
        </span>
      )}
      <span className="text-zinc-600 flex-shrink-0">›</span>
    </button>
  );
}

export default function MorePage() {
  const router = useRouter();

  return (
    <MobileContainer>
      <Header title="더보기" />

      <main className="px-4 pb-28 pt-4 space-y-4">
        {/* 프로필 카드 */}
        <div className="bg-gradient-to-br from-amber-500/15 to-zinc-800/60 border border-amber-500/20 rounded-2xl p-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 flex items-center justify-center text-2xl">
              🎹
            </div>
            <div className="flex-1">
              <div className="text-lg font-bold text-white">조현진</div>
              <div className="text-xs text-zinc-400 mt-0.5">피아니스트 · 뮤지션</div>
              <div className="text-xs text-amber-400/70 mt-1">공연 142회 · 정산 100%</div>
            </div>
            <button
              onClick={() => {}}
              className="text-xs text-zinc-400 bg-zinc-800 px-3 py-1.5 rounded-lg hover:bg-zinc-700 transition-colors"
            >
              편집
            </button>
          </div>
        </div>

        {/* 내 계정 */}
        <div className="bg-zinc-900/50 rounded-2xl overflow-hidden border border-zinc-800/50">
          <div className="px-4 py-2.5 border-b border-zinc-800/50">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">내 계정</span>
          </div>
          <MenuItem
            icon="👤"
            label="프로필 편집"
            description="이름, 악기, 연락처"
            onClick={() => {}}
          />
          <MenuItem
            icon="🏦"
            label="계좌 관리"
            description="정산받을 계좌 설정"
            onClick={() => {}}
          />
          <MenuItem
            icon="📜"
            label="나의 이력"
            description="공연 참여 이력 관리"
            onClick={() => {}}
          />
        </div>

        {/* 알림 설정 */}
        <div className="bg-zinc-900/50 rounded-2xl overflow-hidden border border-zinc-800/50">
          <div className="px-4 py-2.5 border-b border-zinc-800/50">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">알림</span>
          </div>
          <MenuItem
            icon="🔔"
            label="알림 설정"
            description="카카오톡 · 푸시 알림"
            onClick={() => {}}
            badge="ON"
          />
          <MenuItem
            icon="📱"
            label="카카오 연동"
            description="카카오 계정 연결됨"
            onClick={() => {}}
          />
        </div>

        {/* 서비스 */}
        <div className="bg-zinc-900/50 rounded-2xl overflow-hidden border border-zinc-800/50">
          <div className="px-4 py-2.5 border-b border-zinc-800/50">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">서비스</span>
          </div>
          <MenuItem
            icon="📋"
            label="서비스 이용약관"
            onClick={() => {}}
          />
          <MenuItem
            icon="🔒"
            label="개인정보 처리방침"
            onClick={() => {}}
          />
          <MenuItem
            icon="💬"
            label="고객센터"
            description="문의 및 제안"
            onClick={() => {}}
          />
          <MenuItem
            icon="⭐"
            label="앱 평가하기"
            description="GigSafe가 도움이 됐나요?"
            onClick={() => {}}
          />
        </div>

        {/* 프리미엄 */}
        <div className="bg-gradient-to-br from-amber-500/20 to-orange-600/10 border border-amber-500/20 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">👑</span>
            <span className="text-sm font-bold text-amber-400">GigSafe 프리미엄</span>
          </div>
          <div className="text-xs text-zinc-400 mb-3 space-y-1">
            <div>• 연간 소득 리포트 (종합소득세용)</div>
            <div>• 우선 업장 매칭</div>
            <div>• 광고 제거</div>
          </div>
          <button className="w-full bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold py-2.5 rounded-xl transition-colors active:scale-95">
            월 ₩9,900 · 프리미엄 시작
          </button>
        </div>

        {/* 버전 / 로그아웃 */}
        <div className="bg-zinc-900/50 rounded-2xl overflow-hidden border border-zinc-800/50">
          <MenuItem
            icon="🚪"
            label="로그아웃"
            onClick={() => {}}
            danger
          />
        </div>

        <div className="text-center text-[10px] text-zinc-700 pb-2">
          GigSafe v1.0.0 · Made with ♪ for musicians
        </div>
      </main>

      <BottomNav />
    </MobileContainer>
  );
}
