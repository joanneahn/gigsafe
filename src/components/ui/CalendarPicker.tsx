"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

const DAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

interface CalendarPickerProps {
  value: string; // "YYYY.MM.DD"
  onChange: (date: string) => void;
  onClose: () => void;
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number) {
  return new Date(year, month, 1).getDay(); // 0=일
}

function parseDate(str: string): { year: number; month: number; day: number } | null {
  const match = str.match(/^(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})$/);
  if (!match) return null;
  const year = parseInt(match[1]);
  const month = parseInt(match[2]) - 1;
  const day = parseInt(match[3]);
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function formatDate(year: number, month: number, day: number) {
  return `${year}.${String(month + 1).padStart(2, "0")}.${String(day).padStart(2, "0")}`;
}

export function CalendarPicker({ value, onChange, onClose }: CalendarPickerProps) {
  const today = new Date();
  const parsed = parseDate(value);

  const [viewYear, setViewYear] = useState(parsed?.year ?? today.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed?.month ?? today.getMonth());
  const [selectedYear, setSelectedYear] = useState(parsed?.year ?? today.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(parsed?.month ?? today.getMonth());
  const [selectedDay, setSelectedDay] = useState(parsed?.day ?? today.getDate());
  const [inputText, setInputText] = useState(value);
  const [inputError, setInputError] = useState("");

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDayOffset = getFirstDayOfWeek(viewYear, viewMonth);

  const isSelected = (day: number) =>
    day === selectedDay && viewMonth === selectedMonth && viewYear === selectedYear;

  const isToday = (day: number) =>
    day === today.getDate() &&
    viewMonth === today.getMonth() &&
    viewYear === today.getFullYear();

  function selectDay(day: number) {
    setSelectedYear(viewYear);
    setSelectedMonth(viewMonth);
    setSelectedDay(day);
    setInputText(formatDate(viewYear, viewMonth, day));
    setInputError("");
  }

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value;
    setInputText(raw);
    setInputError("");
    const p = parseDate(raw);
    if (p) {
      setSelectedYear(p.year);
      setSelectedMonth(p.month);
      setSelectedDay(p.day);
      setViewYear(p.year);
      setViewMonth(p.month);
    }
  }

  function handleConfirm() {
    const p = parseDate(inputText);
    if (!p) {
      setInputError("날짜 형식: YYYY.MM.DD");
      return;
    }
    onChange(formatDate(p.year, p.month, p.day));
    onClose();
  }

  // Grid: blanks + days
  const totalCells = Math.ceil((firstDayOffset + daysInMonth) / 7) * 7;
  const cells: (number | null)[] = Array.from({ length: totalCells }, (_, i) => {
    const d = i - firstDayOffset + 1;
    return d >= 1 && d <= daysInMonth ? d : null;
  });

  return (
    <>
      {/* 배경 */}
      <div
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* 바텀 시트 */}
      <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pointer-events-none">
        <div className="w-full max-w-[430px] bg-zinc-900 border-t border-zinc-800 rounded-t-3xl pb-safe pointer-events-auto">
          {/* 핸들 */}
          <div className="flex justify-center pt-3 pb-1">
            <div className="w-10 h-1 bg-zinc-600 rounded-full" />
          </div>

          <div className="px-5 pb-6 space-y-4">
            {/* 헤더: 월 네비게이션 */}
            <div className="flex items-center justify-between">
              <button
                onClick={prevMonth}
                className="w-9 h-9 rounded-xl bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-white transition-colors"
              >
                ‹
              </button>
              <span className="text-base font-bold text-white">
                {viewYear}년 {viewMonth + 1}월
              </span>
              <button
                onClick={nextMonth}
                className="w-9 h-9 rounded-xl bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-white transition-colors"
              >
                ›
              </button>
            </div>

            {/* 요일 헤더 */}
            <div className="grid grid-cols-7 text-center">
              {DAY_LABELS.map((d, i) => (
                <div
                  key={d}
                  className={cn(
                    "text-xs font-medium py-1",
                    i === 0 ? "text-red-400" : i === 6 ? "text-blue-400" : "text-zinc-500"
                  )}
                >
                  {d}
                </div>
              ))}
            </div>

            {/* 날짜 그리드 */}
            <div className="grid grid-cols-7 gap-y-1">
              {cells.map((day, idx) => {
                if (!day) return <div key={idx} />;
                const col = idx % 7;
                return (
                  <button
                    key={idx}
                    onClick={() => selectDay(day)}
                    className={cn(
                      "mx-auto w-9 h-9 rounded-full flex items-center justify-center text-sm transition-all",
                      isSelected(day)
                        ? "bg-amber-500 text-black font-bold"
                        : isToday(day)
                        ? "border border-amber-500/50 text-amber-400"
                        : col === 0
                        ? "text-red-400 hover:bg-zinc-800"
                        : col === 6
                        ? "text-blue-400 hover:bg-zinc-800"
                        : "text-zinc-200 hover:bg-zinc-800"
                    )}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {/* 직접 입력 */}
            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">직접 입력</label>
              <input
                value={inputText}
                onChange={handleInputChange}
                placeholder="YYYY.MM.DD"
                className={cn(
                  "w-full bg-zinc-800 border rounded-xl px-4 py-3 text-sm text-white focus:outline-none transition-colors",
                  inputError ? "border-red-500" : "border-zinc-700 focus:border-amber-500"
                )}
              />
              {inputError && (
                <p className="text-xs text-red-400 mt-1">{inputError}</p>
              )}
            </div>

            {/* 확인 버튼 */}
            <button
              onClick={handleConfirm}
              className="w-full bg-amber-500 hover:bg-amber-400 active:scale-95 text-black font-bold py-3.5 rounded-xl transition-all"
            >
              {selectedYear}.{String(selectedMonth + 1).padStart(2, "0")}.{String(selectedDay).padStart(2, "0")} 선택
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
