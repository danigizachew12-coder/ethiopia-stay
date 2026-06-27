"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface AvailabilityCalendarProps {
  propertyId: string;
  mode?: "host" | "guest" | "view";
  onDatesChange?: (checkIn: string | null, checkOut: string | null) => void;
}

interface AvailabilityRecord {
  date: string;
  is_available: boolean;
}

function addDays(date: Date, days: number) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function formatDateKey(date: Date) {
  return date.toISOString().split("T")[0];
}

function formatMonthLabel(date: Date) {
  return date.toLocaleDateString("en", { month: "long", year: "numeric" });
}

export default function AvailabilityCalendar({
  propertyId,
  mode = "view",
  onDatesChange,
}: AvailabilityCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [availability, setAvailability] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [selectedCheckIn, setSelectedCheckIn] = useState<string | null>(null);
  const [selectedCheckOut, setSelectedCheckOut] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAvailability() {
      setLoading(true);
      const start = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
      const end = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
      const days: string[] = [];
      const cursor = new Date(start);
      while (cursor <= end) {
        days.push(formatDateKey(cursor));
        cursor.setDate(cursor.getDate() + 1);
      }

      const { data, error } = await supabase
        .from("property_availability")
        .select("date,is_available")
        .eq("property_id", propertyId)
        .in("date", days);

      if (!error) {
        const nextAvailability: Record<string, boolean> = {};
        const records = (data || []) as AvailabilityRecord[];
        records.forEach((item) => {
          nextAvailability[item.date] = item.is_available;
        });
        setAvailability(nextAvailability);
      }
      setLoading(false);
    }

    fetchAvailability();
  }, [propertyId, currentMonth]);

  const daysInView = useMemo(() => {
    const start = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const end = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
    const days: Date[] = [];
    const cursor = new Date(start);
    while (cursor <= end) {
      days.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    return days;
  }, [currentMonth]);

  const startDay = useMemo(() => {
    const first = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    return first.getDay();
  }, [currentMonth]);

  const calendarDays = useMemo(() => {
    const leading = Array.from({ length: startDay }, (_, index) => null);
    const cells = [...leading, ...daysInView];
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    return cells;
  }, [daysInView, startDay]);

  const todayKey = useMemo(() => formatDateKey(new Date(new Date().setHours(0, 0, 0, 0))), []);

  const isDateAvailable = (dateKey: string) => {
    return availability[dateKey] !== false;
  };

  const handleDayClick = async (dateKey: string) => {
    const clickedDate = new Date(`${dateKey}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (clickedDate < today) return;

    if (mode === "host") {
      const nextValue = !isDateAvailable(dateKey);
      const { error } = await supabase
        .from("property_availability")
        .upsert(
          {
            property_id: propertyId,
            date: dateKey,
            is_available: nextValue,
          },
          { onConflict: "property_id,date" }
        );

      if (!error) {
        setAvailability((prev) => ({ ...prev, [dateKey]: nextValue }));
      }
      return;
    }

    if (mode === "guest") {
      if (!selectedCheckIn || (selectedCheckIn && selectedCheckOut)) {
        setSelectedCheckIn(dateKey);
        setSelectedCheckOut(null);
        onDatesChange?.(dateKey, null);
        return;
      }

      if (dateKey <= selectedCheckIn) {
        setSelectedCheckIn(dateKey);
        setSelectedCheckOut(null);
        onDatesChange?.(dateKey, null);
        return;
      }

      if (!isDateAvailable(dateKey)) {
        return;
      }

      setSelectedCheckOut(dateKey);
      onDatesChange?.(selectedCheckIn, dateKey);
    }
  };

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const statusText =
    mode === "host"
      ? "Click any day to block or unblock it."
      : "Select a check-in date, then a checkout date.";

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-gray-900">Availability</p>
          <p className="text-xs text-gray-500">{statusText}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goToPreviousMonth}
            className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[8rem] text-center text-sm font-medium text-gray-700">
            {formatMonthLabel(currentMonth)}
          </span>
          <button
            type="button"
            onClick={goToNextMonth}
            className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mb-3 flex items-center gap-2 text-xs text-gray-500">
        <div className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-ethiopia-green" />
          <span>Available</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
          <span>Blocked</span>
        </div>
      </div>

      {loading ? (
        <div className="flex h-44 items-center justify-center text-sm text-gray-500">
          Loading calendar...
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-1">
          {['S','M','T','W','T','F','S'].map((day) => (
            <div key={day} className="text-center text-[11px] font-semibold uppercase text-gray-400">
              {day}
            </div>
          ))}
          {calendarDays.map((day, index) => {
            if (!day) {
              return <div key={`empty-${index}`} className="h-9" />;
            }

            const dayKey = formatDateKey(day);
            const isPast = dayKey < todayKey;
            const available = isDateAvailable(dayKey);
            const isSelected = dayKey === selectedCheckIn || dayKey === selectedCheckOut;
            const isInRange = selectedCheckIn && selectedCheckOut && dayKey > selectedCheckIn && dayKey < selectedCheckOut;
            const isDisabled = isPast || (mode === "guest" && !available);

            return (
              <button
                key={dayKey}
                type="button"
                onClick={() => handleDayClick(dayKey)}
                disabled={isDisabled}
                className={`h-9 rounded-lg text-sm font-medium transition ${
                  isDisabled
                    ? "cursor-not-allowed bg-gray-100 text-gray-300"
                    : available
                      ? isSelected || isInRange
                        ? "bg-ethiopia-green text-white"
                        : "bg-gray-50 text-gray-700 hover:bg-ethiopia-green/10"
                      : "bg-red-50 text-red-600"
                }`}
              >
                {day.getDate()}
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
        <CalendarDays className="h-3.5 w-3.5" />
        <span>
          {mode === "guest"
            ? selectedCheckIn && selectedCheckOut
              ? `Selected ${selectedCheckIn} to ${selectedCheckOut}`
              : selectedCheckIn
                ? `Check-in selected: ${selectedCheckIn}`
                : "Choose your dates"
            : "Host calendar"}
        </span>
      </div>
    </div>
  );
}
