import React, { useMemo } from "react";
import { useAppSelector } from "../hooks/useAppDispatch";
import SlotCell from "./SlotCell";

const CalendarGrid = ({ slots, loading }) => {
  const { selectedDate } = useAppSelector((state) => state.ui);

  // Time slots from 8:00 AM to 11:00 PM (15-minute intervals)

  const timeSlots = useMemo(() => {
    const slots = [];
    for (let hour = 8; hour <= 23; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const ampm = hour >= 12 ? "PM" : "AM";
        const displayHour = hour > 12 ? hour - 12 : hour;
        const displayMinute = minute === 0 ? "00" : "30";
        slots.push({
          hour,
          minute,
          display: `${displayHour}:${displayMinute} ${ampm}`,
          value:
            String(hour).padStart(2, "0") +
            ":" +
            String(minute).padStart(2, "0"),
        });
      }
    }

    return slots;
  }, []);

  //  today's date if none selected
  const dateStr = useMemo(() => {
    if (selectedDate) return selectedDate;
    const now = new Date();
    return (
      now.getFullYear() +
      "-" +
      String(now.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(now.getDate()).padStart(2, "0")
    );
  }, [selectedDate]);

  // actual time blocks
  const groupedSlots = useMemo(() => {
    const groups = [];
    const sortedSlots = [...slots].sort(
      (a, b) => new Date(a.startUtc).getTime() - new Date(b.startUtc).getTime(),
    );

    sortedSlots.forEach((slot) => {
      const start = new Date(slot.startUtc);
      const end = new Date(slot.endUtc);

      // Check if this slot overlaps with any existing group
      let addedToGroup = false;
      for (let group of groups) {
        const groupStart = new Date(group.startUtc);
        const groupEnd = new Date(group.endUtc);

        // if slots overlap or are adjacent, merge
        if (
          start.getTime() <= groupEnd.getTime() &&
          end.getTime() >= groupStart.getTime()
        ) {
          group.slots.push(slot);
          group.startUtc = new Date(
            Math.min(groupStart.getTime(), start.getTime()),
          );
          group.endUtc = new Date(Math.max(groupEnd.getTime(), end.getTime()));
          addedToGroup = true;
          break;
        }
      }

      if (!addedToGroup) {
        groups.push({
          startUtc: start,
          endUtc: end,
          slots: [slot],
        });
      }
    });

    return groups;
  }, [slots]);

  // Calendar data - match time slots with interview blocks
  const calendarData = useMemo(() => {
    const data = [];
    let currentGroupIndex = 0;

    timeSlots.forEach((timeSlot) => {
      const slotDateTime = new Date(`${dateStr}T${timeSlot.value}:00`);
      const slotTime = slotDateTime.getTime();

      // Find if this time slot falls within any interview group
      let matchingGroup = null;
      let groupIndex = -1;

      for (let i = 0; i < groupedSlots.length; i++) {
        const group = groupedSlots[i];
        const groupStart = new Date(group.startUtc).getTime();
        const groupEnd = new Date(group.endUtc).getTime();

        // Check if this time slot falls within the interview
        if (slotTime >= groupStart && slotTime < groupEnd) {
          matchingGroup = group;
          groupIndex = i;
          break;
        }
      }

      if (matchingGroup) {
        // Check if this is the first time slot of this interview
        const isFirst =
          data.length === 0 ||
          !data[data.length - 1].group ||
          data[data.length - 1].group !== matchingGroup;

        data.push({
          ...timeSlot,
          slotDateTime,
          group: matchingGroup,
          isFirst,
          isLast: false,
          groupIndex,
        });
      } else {
        data.push({
          ...timeSlot,
          slotDateTime,
          group: null,
          isFirst: false,
          isLast: false,
          groupIndex: -1,
        });
      }
    });

    // Mark last items in each group
    for (let i = data.length - 1; i >= 0; i--) {
      if (
        data[i].group &&
        i < data.length - 1 &&
        data[i + 1].group === data[i].group
      ) {
        // Not last
      } else if (data[i].group) {
        data[i].isLast = true;
      }
    }

    return data;
  }, [timeSlots, dateStr, groupedSlots]);

  if (loading) {
    return (
      <div className="mt-4 p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-500">Loading schedule...</p>
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="mt-4 p-8 text-center bg-gray-50 rounded-2xl border border-gray-200">
        <p className="text-gray-500">
          No interviews scheduled for this interviewer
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
            Interview Schedule
          </div>
        </div>

        {/*  Rows */}

        {calendarData.map((item, index) => {
          if (item.group) {
            // Show interview row only for the first time slot
            if (item.isFirst) {
              // Get all slots in this group
              const groupSlots = item.group.slots;
              // Use the first slot for display
              const displaySlot = groupSlots[0];

              return (
                <SlotCell
                  key={`group-${item.groupIndex}-${index}`}
                  slot={displaySlot}
                  timeDisplay={item.display}
                  span={1}
                  isFirstRow={true}
                  startTime={new Date(item.group.startUtc)}
                  endTime={new Date(item.group.endUtc)}
                />
              );
            }
          } else {
            // Empty slot
            return (
              <div
                key={`empty-${index}`}
                className="grid grid-cols-[120px_1fr] border-b border-gray-100"
              >
                <div className="p-2 text-xs text-gray-500 border-r border-gray-100 flex items-center justify-center bg-white">
                  {item.display}
                </div>
                <div className="p-2 bg-white flex items-center justify-center">
                  <span className="text-gray-300 text-sm">—</span>
                </div>
              </div>
            );
          }
        })}
      </div>
    </div>
  );
};

export default CalendarGrid;
