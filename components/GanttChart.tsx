import React, { useMemo } from 'react';
import type { ProjectTask } from '../types';
import { parseDateString } from '../utils';

const MONTH_NAMES = ["Thg 1", "Thg 2", "Thg 3", "Thg 4", "Thg 5", "Thg 6", "Thg 7", "Thg 8", "Thg 9", "Thg 10", "Thg 11", "Thg 12"];
const COLORS = [
  'bg-emerald-500', 'bg-sky-500', 'bg-fuchsia-500', 'bg-rose-500', 
  'bg-amber-500', 'bg-indigo-500', 'bg-pink-500', 'bg-cyan-500'
];

interface GanttChartProps {
  tasks: ProjectTask[];
}

const GanttChart: React.FC<GanttChartProps> = ({ tasks }) => {
  const chartData = useMemo(() => {
    const validTasks = tasks.filter(t => parseDateString(t.startDate) && parseDateString(t.endDate));

    if (validTasks.length === 0) {
      return null;
    }

    const statusOrder: { [key in ProjectTask['status']]: number } = {
      'Đang thực hiện': 0,
      'Chưa bắt đầu': 1,
      'Hoàn thành': 2,
    };

    const sortedTasks = [...validTasks].sort((a, b) => {
        const statusA = statusOrder[a.status];
        const statusB = statusOrder[b.status];
        if (statusA !== statusB) {
            return statusA - statusB;
        }
        return (parseDateString(a.startDate)?.getTime() || 0) - (parseDateString(b.startDate)?.getTime() || 0);
    });


    const startDates = sortedTasks.map(t => parseDateString(t.startDate)!);
    const endDates = sortedTasks.map(t => parseDateString(t.endDate)!);
    
    const projectStartDate = new Date(Math.min(...startDates.map(d => d.getTime())));
    projectStartDate.setDate(projectStartDate.getDate() - 2); // Add horizontal padding
    let projectEndDate = new Date(Math.max(...endDates.map(d => d.getTime())));
    projectEndDate.setDate(projectEndDate.getDate() + 5); // Add horizontal padding

    const days: Date[] = [];
    for (let d = new Date(projectStartDate); d <= projectEndDate; d.setDate(d.getDate() + 1)) {
        days.push(new Date(d));
    }

    const totalDays = days.length;

    const monthsData = days.reduce<Record<string, { name: string; dayCount: number }>>((acc, day) => {
      const year = day.getFullYear();
      const month = day.getMonth();
      const monthKey = `${year}-${month}`;
      if (!acc[monthKey]) {
        acc[monthKey] = {
          name: `${MONTH_NAMES[month]} ${year}`,
          dayCount: 0
        };
      }
      acc[monthKey].dayCount++;
      return acc;
    }, {});

    const months = Object.values(monthsData);

    return { projectStartDate, totalDays, months, days, sortedTasks };
  }, [tasks]);

  if (!chartData) {
    return <div className="p-10 text-center glass-pane rounded-lg text-gray-400">Không có công việc nào để hiển thị.</div>;
  }

  const { projectStartDate, totalDays, months, days, sortedTasks } = chartData;
  
  const DAY_WIDTH = 40; // in pixels
  const ganttWidth = totalDays * DAY_WIDTH;

  return (
    <div className="w-full overflow-x-auto glass-pane p-4 rounded-lg custom-scrollbar">
      <div className="gantt-chart" style={{ width: `${250 + ganttWidth}px` }}>
        {/* Timeline Header */}
        <div className="grid grid-cols-[250px_1fr] sticky top-0 z-10">
            <div className="font-semibold text-gray-300 pl-2 border-r border-b-2 border-[var(--glass-border)] flex items-center text-sm bg-[var(--glass-bg)]">
                <span>Công Việc / Người Phụ Trách</span>
            </div>
            <div className="overflow-hidden">
                <div className="flex border-b border-[var(--glass-border)]">
                    {months.map((month, index) => (
                        <div 
                        key={index} 
                        style={{ width: `${month.dayCount * DAY_WIDTH}px` }} 
                        className="text-center font-bold text-xs text-gray-400 border-r border-[var(--glass-border)] py-1 truncate bg-black/20"
                        >
                        {month.name}
                        </div>
                    ))}
                </div>
                <div className="flex border-b-2 border-[var(--glass-border)]">
                    {days.map((day, index) => {
                        const dayOfWeek = day.getDay();
                        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
                        return (
                        <div 
                            key={index} 
                            style={{ width: `${DAY_WIDTH}px` }}
                            className={`
                            text-center text-xs font-mono h-full flex items-center justify-center border-r border-[var(--glass-border)] py-1
                            ${isWeekend ? 'bg-white/5 text-gray-500' : 'text-gray-400'}
                            `}
                            title={day.toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        >
                            {day.getDate()}
                        </div>
                        );
                    })}
                </div>
            </div>
        </div>

        {/* Task Rows */}
        <div className="grid grid-cols-[250px_1fr] divide-y divide-[var(--glass-border)]">
          {sortedTasks.map((task) => {
            const taskStartDate = parseDateString(task.startDate);
            const taskEndDate = parseDateString(task.endDate);
            const isCompleted = task.status === 'Hoàn thành';

            if (!taskStartDate || !taskEndDate) return null;

            const startDay = Math.max(0, Math.floor((taskStartDate.getTime() - projectStartDate.getTime()) / (1000 * 3600 * 24)));
            const durationDays = Math.ceil((taskEndDate.getTime() - taskStartDate.getTime()) / (1000 * 3600 * 24)) + 1;
            
            const color = COLORS[task.id % COLORS.length];
            const owners = Array.isArray(task.owner) ? task.owner.join(', ') : task.owner;

            return (
              <React.Fragment key={task.id}>
                <div className={`text-sm font-medium text-gray-300 truncate pl-2 py-2.5 border-r border-[var(--glass-border)] bg-black/20 transition-opacity ${isCompleted ? 'opacity-50' : ''}`}>
                  {task.name}
                  <div className="text-xs text-gray-400 font-normal truncate" title={owners}>{owners}</div>
                </div>
                <div className={`relative transition-opacity ${isCompleted ? 'opacity-50' : ''}`} style={{ gridColumn: '2 / -1'}}>
                  <div className="absolute inset-0 flex">
                    {days.map((day, index) => {
                        const dayOfWeek = day.getDay();
                        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
                        return (
                            <div key={index} style={{width: `${DAY_WIDTH}px`}} className={`h-full border-r border-[var(--glass-border)] ${isWeekend ? 'bg-white/5' : ''}`}></div>
                        );
                    })}
                  </div>
                  <div
                    title={`${task.name}\n${task.startDate} to ${task.endDate}`}
                    className={`absolute ${color} h-8 rounded-md opacity-90 border border-black/20 hover:opacity-100 transition-all flex items-center px-2 shadow-md hover:scale-y-105 my-1.5`}
                    style={{
                      left: `${startDay * DAY_WIDTH}px`,
                      width: `${durationDays * DAY_WIDTH - 4}px`, // -4 for padding
                    }}
                  >
                    <span className="text-white text-xs font-semibold truncate">{task.name}</span>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default GanttChart;