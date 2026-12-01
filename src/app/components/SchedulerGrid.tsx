
"use client";

import { useState, useEffect } from "react";
import { Schedule } from "../types/schedule";

type SchedulerGridProps = {
  schedule: Schedule | undefined;
  visibleSchedules: Schedule[];
  onCellsChange: (cells: string[]) => void;
};

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const times = Array.from({ length: 37 }, (_, index) => {
  const totalMinutes = 360 + index * 30;
  const hours = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;

  return `${String(hours).padStart(2, "0")}:${String(
    minutes
  ).padStart(2, "0")}`;
});

export default function SchedulerGrid({
  schedule,
  visibleSchedules,
  onCellsChange,
}: SchedulerGridProps) {
  const [isDragging, setIsDragging] = useState(false);

  const [dragMode, setDragMode] =
    useState<"select" | "erase">("select");

  // Stop dragging even when the mouse is released
  // outside the scheduler grid.
  useEffect(() => {
    const stopDragging = () => setIsDragging(false);

    window.addEventListener("mouseup", stopDragging);
    window.addEventListener("blur", stopDragging);

    return () => {
      window.removeEventListener("mouseup", stopDragging);
      window.removeEventListener("blur", stopDragging);
    };
  }, []);

  return (
    <div>
      <div className="mb-4 flex items-center gap-2 text-sm">
        <span>Editing:</span>

        <span
          className="h-3 w-3 rounded-full"
          style={{ backgroundColor: schedule?.color }}
        />

        <span className="font-semibold">
          {schedule?.name ?? "No schedule selected"}
        </span>

        {schedule && !schedule.visible && (
          <span className="text-gray-500">
            (Hidden — enable visibility to edit)
          </span>
        )}
      </div>

      <div
        className="grid select-none grid-cols-[80px_repeat(7,1fr)] gap-1"
        onMouseUp={() => setIsDragging(false)}
      >
        <div />

        {days.map((day) => (
          <div
            key={day}
            className="p-3 text-center font-semibold"
          >
            {day}
          </div>
        ))}

        {times.map((time) => (
          <div key={time} className="contents">
            <div className="border-t p-2 text-sm text-gray-500">
              {time}
            </div>

            {days.map((day) => {
              const cellId = `${day}-${time}`;

              // Find every visible schedule occupying this cell.
              const matchingSchedules = visibleSchedules.filter(
                (item) => item.cells.includes(cellId)
              );

              const canEdit = Boolean(schedule?.visible);

              return (
                <button
                  key={cellId}
                  type="button"
                  title={`${day} ${time}${
                    matchingSchedules.length
                      ? ": " +
                        matchingSchedules
                          .map((item) => item.name)
                          .join(", ")
                      : ""
                  }`}
                  className={`flex h-10 overflow-hidden border border-gray-200 ${
                    canEdit
                      ? "cursor-pointer"
                      : "cursor-not-allowed"
                  } ${
                    matchingSchedules.length === 0
                      ? "bg-white hover:bg-gray-100"
                      : ""
                  }`}
                  onMouseDown={(event) => {
                    if (
                      event.button !== 0 ||
                      !schedule ||
                      !schedule.visible
                    ) {
                      return;
                    }

                    event.preventDefault();

                    const isAlreadySelected =
                      schedule.cells.includes(cellId);

                    setIsDragging(true);

                    setDragMode(
                      isAlreadySelected ? "erase" : "select"
                    );

                    const newCells = isAlreadySelected
                      ? schedule.cells.filter(
                          (id) => id !== cellId
                        )
                      : [...schedule.cells, cellId];

                    onCellsChange(newCells);
                  }}
                  onMouseEnter={() => {
                    if (
                      !isDragging ||
                      !schedule ||
                      !schedule.visible
                    ) {
                      return;
                    }

                    if (dragMode === "select") {
                      if (schedule.cells.includes(cellId)) {
                        return;
                      }

                      onCellsChange([
                        ...schedule.cells,
                        cellId,
                      ]);
                    } else {
                      onCellsChange(
                        schedule.cells.filter(
                          (id) => id !== cellId
                        )
                      );
                    }
                  }}
                >
                  {matchingSchedules.map((item) => (
                    <div
                      key={item.id}
                      className="pointer-events-none h-full flex-1"
                      style={{ backgroundColor: item.color }}
                    />
                  ))}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
