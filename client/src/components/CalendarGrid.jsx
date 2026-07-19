import React, { useMemo } from "react";
import { useAppSelector } from "../hooks/useAppDispatch";
import SlotCell from "./SlotCell";

const CalendarGrid = ({ slots, loading }) => {
  const { selectedDate } = useAppSelector((state) => state.ui);

  // Format time for display
  const formatTime = (date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    return `${hours}:${String(minutes).padStart(2, "0")} ${ampm}`;
  };

  // Sort slots by start time
  const sortedSlots = useMemo(() => {
    if (!slots || slots.length === 0) return [];
    return [...slots].sort(
      (a, b) => new Date(a.startUtc).getTime() - new Date(b.startUtc).getTime()
    );
  }, [slots]);

  // Get display date
  const displayDate = useMemo(() => {
    if (selectedDate) {
      const date = new Date(selectedDate);
      return date.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    }
    const now = new Date();
    return now.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }, [selectedDate]);

  if (loading) {
    return (
      <div className="mt-4 p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto" />
        <p className="mt-2 text-gray-500">Loading schedule...</p>
      </div>
    );
  }

  if (!slots || slots.length === 0) {
    return (
      <div className="mt-4 p-8 text-center bg-gray-50 rounded-2xl border border-gray-200">
        <p className="text-gray-500">
          No interviews scheduled for this interviewer on {displayDate}
        </p>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <div className="bg-gray-200 rounded-2xl overflow-hidden border border-gray-300">
        {/* Header */}
        <div className="grid grid-cols-[120px_1fr] bg-gray-100 border-b border-gray-300">
          <div className="p-3 text-xs font-semibold text-gray-700 border-r border-gray-300">
            Time
          </div>
          <div className="p-3 text-xs font-semibold text-gray-700 text-center">
            Interview Schedule - {displayDate}
          </div>
        </div>

        {/* Interview slots  */}
        {sortedSlots.map((slot) => {
          const startTime = new Date(slot.startUtc);
          const endTime = new Date(slot.endUtc);

          return (
            <SlotCell
              key={slot.id}
              slot={slot}
              startTime={startTime}
              endTime={endTime}
            />
          );
        })}
      </div>
    </div>
  );
};

export default CalendarGrid;