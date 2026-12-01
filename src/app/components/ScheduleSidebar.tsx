
import { Schedule } from "../types/schedule";

type ScheduleSidebarProps = {
  schedules: Schedule[];
  activeScheduleId: string;
  onSelectedSchedule: (id: string) => void;
  onCreateSchedule: () => void;
  onToggleVisibility: (id: string) => void;
};

export default function ScheduleSidebar({
  schedules,
  activeScheduleId,
  onSelectedSchedule,
  onCreateSchedule,
  onToggleVisibility,
}: ScheduleSidebarProps) {
  return (
    <aside className="w-64 shrink-0 border-r pr-6">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide">
        My Schedules
      </h2>

      <div className="space-y-2">
        {schedules.map((schedule) => (
          <div
            key={schedule.id}
            className={`flex items-center gap-3 rounded-lg p-2 ${
              activeScheduleId === schedule.id
                ? "bg-gray-100 text-black"
                : "hover:bg-gray-50 hover:text-black"
            }`}
          >
            <input
              type="checkbox"
              checked={schedule.visible}
              aria-label={`Show ${schedule.name}`}
              onChange={() =>
                onToggleVisibility(schedule.id)
              }
              className="h-4 w-4 cursor-pointer"
            />

            <button
              type="button"
              onClick={() =>
                onSelectedSchedule(schedule.id)
              }
              aria-pressed={
                activeScheduleId === schedule.id
              }
              className="flex min-w-0 flex-1 items-center gap-3 text-left"
            >
              <div
                className="h-3 w-3 shrink-0 rounded-full"
                style={{
                  backgroundColor: schedule.color,
                }}
              />

              <span className="truncate">
                {schedule.name}
              </span>
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onCreateSchedule}
        className="mt-6 w-full rounded-lg border border-dashed p-2 text-sm hover:bg-gray-50 hover:text-black"
      >
        + New Schedule
      </button>
    </aside>
  );
}
