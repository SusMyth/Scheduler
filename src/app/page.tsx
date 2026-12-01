
"use client";

import { useState, useEffect } from "react";
import SchedulerGrid from "./components/SchedulerGrid";
import ScheduleSidebar from "./components/ScheduleSidebar";
import { Schedule } from "./types/schedule";
import CreateScheduleModal from "./components/CreateScheduleModal";

const STORAGE_KEY = "scheduler-data-v1";

const initialSchedules: Schedule[] = [
  {
    id: "classes",
    name: "Classes",
    color: "green",
    cells: [],
    visible: true,
  },
  {
    id: "gym",
    name: "Gym",
    color: "yellow",
    cells: [],
    visible: true,
  },
];

export default function Home() {
  const [schedules, setSchedules] =
    useState<Schedule[]>(initialSchedules);

  const [activeScheduleId, setActiveScheduleId] =
    useState<string>("classes");

  const [isCreatingSchedule, setIsCreatingSchedule] =
    useState(false);

  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved schedules when the application opens.
  useEffect(() => {
    try {
      const savedData = localStorage.getItem(STORAGE_KEY);

      if (savedData) {
        const parsed = JSON.parse(savedData);

        if (
          Array.isArray(parsed.schedules) &&
          parsed.schedules.length > 0
        ) {
          setSchedules(parsed.schedules);

          const activeExists = parsed.schedules.some(
            (schedule: Schedule) =>
              schedule.id === parsed.activeScheduleId
          );

          setActiveScheduleId(
            activeExists
              ? parsed.activeScheduleId
              : parsed.schedules[0].id
          );
        }
      }
    } catch (error) {
      console.error("Failed to load schedules:", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save whenever schedules or active selection change.
  useEffect(() => {
    if (!isLoaded) return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          schedules,
          activeScheduleId,
        })
      );
    } catch (error) {
      console.error("Failed to save schedules:", error);
    }
  }, [schedules, activeScheduleId, isLoaded]);

  const activeSchedule = schedules.find(
    (schedule) => schedule.id === activeScheduleId
  );

  const visibleSchedules = schedules.filter(
    (schedule) => schedule.visible
  );

  const updateScheduleCells = (
    scheduleId: string,
    cells: string[]
  ) => {
    setSchedules((currentSchedules) =>
      currentSchedules.map((schedule) =>
        schedule.id === scheduleId
          ? { ...schedule, cells }
          : schedule
      )
    );
  };

  const createSchedule = (name: string, color: string) => {
    const newSchedule: Schedule = {
      id: crypto.randomUUID(),
      name,
      color,
      cells: [],
      visible: true,
    };

    setSchedules((currentSchedules) => [
      ...currentSchedules,
      newSchedule,
    ]);

    setActiveScheduleId(newSchedule.id);
    setIsCreatingSchedule(false);
  };

  const toggleScheduleVisibility = (scheduleId: string) => {
    setSchedules((currentSchedules) =>
      currentSchedules.map((schedule) =>
        schedule.id === scheduleId
          ? { ...schedule, visible: !schedule.visible }
          : schedule
      )
    );
  };

  if (!isLoaded) {
    return <main className="p-8">Loading schedules...</main>;
  }

  return (
    <main className="p-8">
      <h1 className="mb-8 text-3xl font-bold">
        My Scheduler
      </h1>

      <div className="flex gap-8">
        <ScheduleSidebar
          schedules={schedules}
          activeScheduleId={activeScheduleId}
          onSelectedSchedule={setActiveScheduleId}
          onCreateSchedule={() => setIsCreatingSchedule(true)}
          onToggleVisibility={toggleScheduleVisibility}
        />

        <div className="min-w-0 flex-1">
          <SchedulerGrid
            key={activeScheduleId}
            schedule={activeSchedule}
            visibleSchedules={visibleSchedules}
            onCellsChange={(cells) => {
              if (!activeSchedule) return;

              updateScheduleCells(
                activeSchedule.id,
                cells
              );
            }}
          />
        </div>
      </div>

      {isCreatingSchedule && (
        <CreateScheduleModal
          onCreate={createSchedule}
          onClose={() => setIsCreatingSchedule(false)}
        />
      )}
    </main>
  );
}
