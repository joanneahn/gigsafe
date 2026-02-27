"use client";

import { useState, useRef, useEffect } from "react";
import { cn, getTrustGradeColor } from "@/lib/utils";

interface VenueOption {
  id: string;
  name: string;
  grade: "S" | "A" | "B" | "C" | "F";
  category: string;
  address: string;
}

// 기존 DB 업장 목록 (실제 구현에서는 Supabase에서 fetch)
const DB_VENUES: VenueOption[] = [
  { id: "1", name: "블루노트 서울", grade: "S", category: "재즈바", address: "마포구 서교동" },
  { id: "2", name: "올댓재즈", grade: "A", category: "재즈바", address: "서대문구 연희동" },
  { id: "3", name: "호텔R 라운지", grade: "A", category: "호텔", address: "중구 을지로" },
  { id: "4", name: "재즈바H", grade: "B", category: "재즈바", address: "용산구 이태원동" },
  { id: "5", name: "라운지M", grade: "C", category: "라운지", address: "강남구 청담동" },
  { id: "6", name: "바K", grade: "C", category: "라이브바", address: "마포구 홍익동" },
  { id: "7", name: "재즈클럽 S", grade: "A", category: "재즈바", address: "강남구 논현동" },
  { id: "8", name: "루프탑 라운지", grade: "B", category: "라운지", address: "마포구 합정동" },
];

interface SelectedVenue {
  id: string;
  name: string;
  grade: string;
}

interface VenueSearchProps {
  value: SelectedVenue | null;
  onChange: (venue: SelectedVenue | null) => void;
}

type Mode = "search" | "add-new";

export function VenueSearch({ value, onChange }: VenueSearchProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<Mode>("search");
  const [newName, setNewName] = useState("");
  const [newAddr, setNewAddr] = useState("");
  const [newCategory, setNewCategory] = useState("재즈바");
  const [naverUrl, setNaverUrl] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = DB_VENUES.filter(
    (v) =>
      v.name.toLowerCase().includes(query.toLowerCase()) ||
      v.address.includes(query) ||
      v.category.includes(query)
  );

  function select(venue: VenueOption) {
    onChange({ id: venue.id, name: venue.name, grade: venue.grade });
    setOpen(false);
    setQuery("");
  }

  function openNaverSearch() {
    const q = query || "재즈바 서울";
    window.open(
      `https://map.naver.com/v5/search/${encodeURIComponent(q)}`,
      "_blank"
    );
  }

  function handleNaverUrl() {
    // 네이버 지도 URL에서 업장 이름 추출 시도
    // https://map.naver.com/v5/entry/place/{placeId} 또는 검색 URL
    try {
      const url = new URL(naverUrl);
      const pathParts = url.pathname.split("/");
      const placeIdx = pathParts.indexOf("place");
      if (placeIdx !== -1 && pathParts[placeIdx + 1]) {
        setNewName(`업장 (ID: ${pathParts[placeIdx + 1]})`);
      }
    } catch {
      // URL 파싱 실패 — 사용자가 직접 이름 입력
    }
  }

  function addNewVenue() {
    if (!newName.trim()) return;
    const newVenue: SelectedVenue = {
      id: `new_${Date.now()}`,
      name: newName.trim(),
      grade: "B", // 새 업장 기본 등급
    };
    onChange(newVenue);
    setOpen(false);
    setMode("search");
    setNewName("");
    setNewAddr("");
    setNaverUrl("");
  }

  // 외부 클릭 닫기
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      {/* 선택된 업장 표시 / 검색 버튼 */}
      {!open ? (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setMode("search");
            setTimeout(() => inputRef.current?.focus(), 50);
          }}
          className="w-full bg-zinc-800 border border-zinc-700 hover:border-zinc-600 rounded-xl px-4 py-3 text-sm text-white flex items-center justify-between transition-colors"
        >
          {value ? (
            <div className="flex items-center gap-2">
              <span>{value.name}</span>
              <span className={cn("text-[10px] px-1.5 py-0.5 rounded font-bold", getTrustGradeColor(value.grade))}>
                {value.grade}
              </span>
            </div>
          ) : (
            <span className="text-zinc-500">업장을 검색하세요</span>
          )}
          <span className="text-zinc-500 text-sm">🔍</span>
        </button>
      ) : (
        <div className="w-full bg-zinc-800 border border-amber-500 rounded-xl overflow-hidden">
          {mode === "search" ? (
            <>
              {/* 검색 입력 */}
              <div className="flex items-center px-3 py-2.5 gap-2">
                <span className="text-zinc-500">🔍</span>
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="업장명 또는 지역 검색..."
                  className="flex-1 bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                />
                {query && (
                  <button onClick={() => setQuery("")} className="text-zinc-500 hover:text-white text-xs">
                    ✕
                  </button>
                )}
              </div>

              {/* 결과 목록 */}
              <div className="border-t border-zinc-700/50 max-h-52 overflow-y-auto">
                {filtered.length > 0 ? (
                  filtered.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => select(v)}
                      className="w-full flex items-center justify-between px-4 py-3 hover:bg-zinc-700/60 text-left transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-white">{v.name}</span>
                          <span className={cn("text-[9px] px-1.5 py-0.5 rounded font-bold", getTrustGradeColor(v.grade))}>
                            {v.grade}
                          </span>
                        </div>
                        <div className="text-[10px] text-zinc-500 mt-0.5">
                          {v.category} · {v.address}
                        </div>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="px-4 py-3 text-xs text-zinc-500">
                    검색 결과가 없습니다
                  </div>
                )}

                {/* 구분선 */}
                <div className="border-t border-zinc-700/50" />

                {/* 네이버지도 검색 */}
                <button
                  type="button"
                  onClick={openNaverSearch}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-zinc-700/50 text-left transition-colors"
                >
                  <span className="text-base">🗺</span>
                  <div>
                    <div className="text-sm text-emerald-400 font-medium">네이버지도에서 검색</div>
                    <div className="text-[10px] text-zinc-500">새 탭에서 업장 확인</div>
                  </div>
                </button>

                {/* 새 업장 직접 추가 */}
                <button
                  type="button"
                  onClick={() => setMode("add-new")}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-zinc-700/50 text-left border-t border-zinc-700/50 transition-colors"
                >
                  <span className="text-base">➕</span>
                  <div>
                    <div className="text-sm text-amber-400 font-medium">새 업장 직접 추가</div>
                    <div className="text-[10px] text-zinc-500">DB에 없는 업장 등록</div>
                  </div>
                </button>
              </div>
            </>
          ) : (
            /* 새 업장 추가 폼 */
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-white">새 업장 추가</span>
                <button
                  type="button"
                  onClick={() => setMode("search")}
                  className="text-zinc-500 hover:text-white text-xs"
                >
                  ← 검색으로
                </button>
              </div>

              {/* 네이버지도 URL 붙여넣기 */}
              <div>
                <label className="text-[10px] text-zinc-500 block mb-1">
                  네이버지도 링크 붙여넣기 (선택)
                </label>
                <div className="flex gap-2">
                  <input
                    value={naverUrl}
                    onChange={(e) => setNaverUrl(e.target.value)}
                    placeholder="https://map.naver.com/..."
                    className="flex-1 bg-zinc-700 border border-zinc-600 rounded-lg px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleNaverUrl}
                    className="px-3 py-2 bg-emerald-500/20 text-emerald-400 text-xs rounded-lg hover:bg-emerald-500/30 whitespace-nowrap"
                  >
                    추출
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-zinc-500 block mb-1">업장명 *</label>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="업장명 입력"
                  className="w-full bg-zinc-700 border border-zinc-600 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] text-zinc-500 block mb-1">주소</label>
                <input
                  value={newAddr}
                  onChange={(e) => setNewAddr(e.target.value)}
                  placeholder="예: 마포구 서교동"
                  className="w-full bg-zinc-700 border border-zinc-600 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] text-zinc-500 block mb-1">업종</label>
                <div className="flex gap-2 flex-wrap">
                  {["재즈바", "라이브바", "호텔", "라운지", "기타"].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNewCategory(cat)}
                      className={cn(
                        "px-2.5 py-1 rounded-full text-xs font-medium transition-all",
                        newCategory === cat
                          ? "bg-amber-500 text-black"
                          : "bg-zinc-700 text-zinc-400 hover:bg-zinc-600"
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={addNewVenue}
                disabled={!newName.trim()}
                className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-black font-bold py-2.5 rounded-xl text-sm transition-all active:scale-95"
              >
                추가하기
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
