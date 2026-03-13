"use client";

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

type Priority = 'high' | 'medium';
type Status = 'pending' | 'ongoing' | 'completed' | 'archived';

type Task = {
  id: number;
  day: number;
  title: string;
  subject: string;
  priority: Priority;
  status: Status;
  date: string;
  time: string;
  description: string;
  notes: string;
  dateLabel: string;
};

export default function Dashboard() {
  const router = useRouter();
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [showArchive, setShowArchive] = useState(false);
  const [isLogoutHover, setIsLogoutHover] = useState(false);
  const [isArchiveHover, setIsArchiveHover] = useState(false);
  const [now, setNow] = useState<Date>(new Date());
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const loggedIn = localStorage.getItem('loggedIn');
    if (loggedIn !== 'true') {
      router.replace('/');
      return;
    }

    const fetchTasks = async () => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('day', { ascending: true });

      if (error || !data) {
        console.error('Error loading tasks from Supabase', error);
        return;
      }

      const mappedTasks: Task[] = data.map((row: any) => {
        const isoDate = row.date as string;
        const time = (row.time as string) || '';
        const baseLabelDate = formatDateForLabel(isoDate);
        const baseLabelTime = formatTimeForLabel(time);
        const composedDateLabel = `${baseLabelDate}${baseLabelTime ? ` • ${baseLabelTime}` : ''}`;

        return {
          id: row.id,
          day: row.day,
          title: row.title,
          subject: row.subject,
          priority: row.priority,
          status: row.status,
          date: isoDate,
          time,
          description: row.description || '',
          notes: row.notes || '',
          dateLabel: row.date_label || composedDateLabel,
        };
      });

      setTasks(mappedTasks);
    };

    fetchTasks();
  }, [router]);

  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(id);
  }, []);

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('loggedIn');
    }
    router.replace('/');
  };

  const handleDayClick = (day: number) => {
    setSelectedDay(day);
    const isoDay = String(day).padStart(2, '0');
    router.push(`/tasks?day=${isoDay}`);
  };

  const handleDayDoubleClick = (day: number) => {
    const isoDay = String(day).padStart(2, '0');
    router.push(`/tasks?day=${isoDay}`);
  };

  function formatDateForLabel(isoDate: string) {
    if (!isoDate) return '';
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return isoDate;
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  function formatTimeForLabel(time: string) {
    if (!time) return '';
    const [h, m] = time.split(':');
    let hour = Number(h);
    if (Number.isNaN(hour)) return time;
    const suffix = hour >= 12 ? 'PM' : 'AM';
    if (hour === 0) hour = 12;
    else if (hour > 12) hour -= 12;
    const hourDisplay = String(hour).padStart(2, '0');
    return `${hourDisplay}:${m} ${suffix}`;
  }

  function getTaskDateTime(task: Task) {
    if (!task.date) {
      return new Date(NaN);
    }
    const dateObj = new Date(task.date);
    if (task.time) {
      const [h, m] = task.time.split(':');
      const hour = Number(h);
      const minute = Number(m);
      if (!Number.isNaN(hour) && !Number.isNaN(minute)) {
        dateObj.setHours(hour, minute, 0, 0);
      }
    }
    return dateObj;
  }

  function formatUpcomingDateLabel(task: Task) {
    if (!task.date) return '';
    const taskDate = getTaskDateTime(task);
    if (Number.isNaN(taskDate.getTime())) return '';

    const todayMidnight = new Date(now);
    todayMidnight.setHours(0, 0, 0, 0);
    const taskMidnight = new Date(taskDate);
    taskMidnight.setHours(0, 0, 0, 0);

    const diffMs = taskMidnight.getTime() - todayMidnight.getTime();
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = monthNames[taskDate.getMonth()];
    const day = taskDate.getDate();
    return `${month} ${day}`;
  }

  const upcomingTasks = tasks
    .filter(task => {
      if (!task.date) return false;
      const matchesArchive = showArchive
        ? task.status === 'archived'
        : task.status !== 'archived';
      if (!matchesArchive) return false;
      const dateTime = getTaskDateTime(task);
      if (Number.isNaN(dateTime.getTime())) return false;
      return true;
    })
    .sort((a, b) => getTaskDateTime(a).getTime() - getTaskDateTime(b).getTime());

  const handleUpcomingTaskClick = (task: Task) => {
    if (!task.day) return;
    const isoDay = String(task.day).padStart(2, '0');
    router.push(`/tasks?day=${isoDay}`);
  };

  const pendingCount = tasks.filter(task => task.status === 'pending').length;
  const ongoingCount = tasks.filter(task => task.status === 'ongoing').length;
  const completedCount = tasks.filter(task => task.status === 'completed').length;

  const activeTasks = tasks.filter(task => task.status !== 'archived');
  const totalTasks = activeTasks.length;

  const completionRate = totalTasks > 0
    ? Math.round((completedCount / totalTasks) * 100)
    : 0;

  const today = new Date();
  const todayDay = today.getDate();
  const todaysTasksCount = activeTasks.filter(task => task.day === todayDay).length;

  const subjectsCount = new Set(activeTasks.map(task => task.subject)).size;

  const subjectCounts: { [subject: string]: number } = {};
  activeTasks.forEach(task => {
    subjectCounts[task.subject] = (subjectCounts[task.subject] || 0) + 1;
  });

  const subjectColorMap: Record<string, { bg: string; text: string }> = {
    Mathematics: { bg: '#1976f2', text: '#ffffff' },
    Science: { bg: '#43a047', text: '#ffffff' },
    History: { bg: '#8e24aa', text: '#ffffff' },
    Chemistry: { bg: '#ef5350', text: '#ffffff' },
    English: { bg: '#ffa726', text: '#ffffff' },
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f4f8ff', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 40px 16px 40px', background: '#fff', borderBottom: '1px solid #e0e0e0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '50%', overflow: 'hidden' }}>
            <Image
              src="/images/logo.jpg"
              alt="App logo"
              width={32}
              height={32}
              style={{ objectFit: 'cover', width: '100%', height: '100%' }}
              priority
            />
          </div>
          <span style={{ fontWeight: 600, fontSize: '18px' }}>Academic Activity Tracker</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => setShowArchive(prev => !prev)}
            onMouseEnter={() => setIsArchiveHover(true)}
            onMouseLeave={() => setIsArchiveHover(false)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: isArchiveHover ? '#ffedd5' : showArchive ? '#2563eb' : '#fff',
              border: isArchiveHover ? '1px solid #fdba74' : '1px solid #e0e0e0',
              borderRadius: '12px',
              padding: '8px 16px',
              fontWeight: 500,
              fontSize: '14px',
              cursor: 'pointer',
              color: showArchive ? '#ffffff' : isArchiveHover ? '#c05621' : '#111827',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <rect
                  x="4"
                  y="8"
                  width="16"
                  height="11"
                  rx="2"
                  ry="2"
                  fill="none"
                  stroke="#111827"
                  strokeWidth="1.5"
                />
                <path
                  d="M4 8h16l-1.5-3.5H5.5L4 8z"
                  fill="none"
                  stroke="#111827"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <line
                  x1="9"
                  y1="13"
                  x2="15"
                  y2="13"
                  stroke="#111827"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span>{showArchive ? 'View Active' : 'Archive'}</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            onMouseEnter={() => setIsLogoutHover(true)}
            onMouseLeave={() => setIsLogoutHover(false)}
            style={{
              background: isLogoutHover ? '#fee2e2' : '#fff',
              border: isLogoutHover ? '1px solid #fecaca' : '1px solid #e0e0e0',
              borderRadius: '999px',
              padding: '6px 14px',
              fontWeight: 500,
              fontSize: '14px',
              cursor: 'pointer',
              color: isLogoutHover ? '#b91c1c' : '#333',
            }}
          >
            Logout
          </button>
        </div>
      </div>

      <div style={{ maxWidth: '1100px', margin: '32px auto', padding: '0 24px' }}>
        <h2 style={{ fontWeight: 600, fontSize: '22px', marginBottom: '4px' }}>Dashboard</h2>
        <p style={{ color: '#888', marginBottom: '24px' }}>Welcome back! Here's your academic overview</p>

        <div style={{ display: 'flex', gap: '18px', marginBottom: '24px' }}>
          <div style={{ flex: 1, background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', padding: '18px', textAlign: 'center' }}>
            <div style={{ fontWeight: 600, fontSize: '20px' }}>{totalTasks}</div>
            <div style={{ color: '#888', fontSize: '15px', marginTop: '4px' }}>Total Tasks</div>
          </div>
          <div style={{ flex: 1, background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', padding: '18px', textAlign: 'center' }}>
            <div style={{ fontWeight: 600, fontSize: '20px' }}>{todaysTasksCount}</div>
            <div style={{ color: '#888', fontSize: '15px', marginTop: '4px' }}>Today's Tasks</div>
          </div>
          <div style={{ flex: 1, background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', padding: '18px', textAlign: 'center' }}>
            <div style={{ fontWeight: 600, fontSize: '20px' }}>{subjectsCount}</div>
            <div style={{ color: '#888', fontSize: '15px', marginTop: '4px' }}>Subjects</div>
          </div>
          <div style={{ flex: 1, background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', padding: '18px', textAlign: 'center' }}>
            <div style={{ fontWeight: 600, fontSize: '20px' }}>{completionRate}%</div>
            <div style={{ color: '#888', fontSize: '15px', marginTop: '4px' }}>Completion Rate</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '24px' }}>
          <div style={{ flex: 2, background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <span style={{ fontWeight: 600, fontSize: '18px' }}>Calendar View</span>
              <span style={{ fontWeight: 500, fontSize: '16px', color: '#888' }}>March 2026</span>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '8px' }}>
              <thead>
                <tr style={{ color: '#888', fontWeight: 500 }}>
                  <th>S</th><th>M</th><th>T</th><th>W</th><th>T</th><th>F</th><th>S</th>
                </tr>
              </thead>
              <tbody>
                {[...Array(5)].map((_, weekIdx) => (
                  <tr key={weekIdx}>
                    {[...Array(7)].map((_, dayIdx) => {
                      const day = weekIdx * 7 + dayIdx + 1;
                      if (day > 31) {
                        return <td key={day}></td>;
                      }

                      const tasksForDay = tasks.filter(task => task.day === day);
                      const hasTask = tasksForDay.length > 0;
                      const isSelected = selectedDay === day;

                      return (
                        <td
                          key={day}
                          onClick={() => handleDayClick(day)}
                          onDoubleClick={() => handleDayDoubleClick(day)}
                          style={{
                            padding: '10px 6px',
                            textAlign: 'center',
                            borderRadius: '10px',
                            cursor: 'pointer',
                            border: isSelected ? '2px solid #2563eb' : '1px solid transparent',
                            background: isSelected ? '#e3edff' : 'transparent',
                            color: '#111827',
                            fontWeight: isSelected ? 600 : 400,
                          }}
                        >
                          <div>{day}</div>
                          {hasTask && (
                            <div style={{ marginTop: 4, display: 'flex', justifyContent: 'center', gap: 3 }}>
                              {tasksForDay.slice(0, 3).map((task, idx) => {
                                let dotColor = '#2563eb';
                                if (task.status === 'ongoing') {
                                  dotColor = '#f97316';
                                } else if (task.status === 'completed') {
                                  dotColor = '#22c55e';
                                }

                                return (
                                  <span
                                    key={idx}
                                    style={{
                                      display: 'inline-block',
                                      width: 6,
                                      height: 6,
                                      borderRadius: '999px',
                                      backgroundColor: dotColor,
                                    }}
                                  />
                                );
                              })}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            {selectedDay && (
              <div style={{ marginTop: '12px', color: '#555', fontSize: '14px' }}>
                Selected date: March {selectedDay}, 2026
              </div>
            )}

            <div
              style={{
                marginTop: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              {(() => {
                const hours24 = now.getHours();
                const minutes = now.getMinutes();
                const isPM = hours24 >= 12;
                const hours12 = hours24 % 12 || 12;
                const hourText = String(hours12).padStart(2, '0');
                const minuteText = String(minutes).padStart(2, '0');
                const dayNames = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
                const dayLabel = dayNames[now.getDay()];

                const cardBase: React.CSSProperties = {
                  backgroundColor: '#e0eceb',
                  borderRadius: '12px',
                  padding: '12px 16px',
                  minWidth: '90px',
                  textAlign: 'center',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.12)',
                  position: 'relative',
                };

                const numberStyle: React.CSSProperties = {
                  fontSize: '40px',
                  fontWeight: 700,
                  letterSpacing: '2px',
                  color: '#0f7692',
                  lineHeight: 1,
                };

                const bottomLabel: React.CSSProperties = {
                  position: 'absolute',
                  bottom: 6,
                  left: 10,
                  fontSize: '10px',
                  fontWeight: 600,
                  color: '#0f7692',
                };

                const bottomLabelRight: React.CSSProperties = {
                  ...bottomLabel,
                  left: 'auto',
                  right: 10,
                };

                const dividerLine: React.CSSProperties = {
                  position: 'absolute',
                  top: '50%',
                  left: 0,
                  right: 0,
                  height: 1,
                  background: 'rgba(255,255,255,0.7)',
                };

                return (
                  <>
                    <div style={cardBase}>
                      <div style={dividerLine} />
                      <div style={numberStyle}>{hourText}</div>
                      <div style={bottomLabel}>{isPM ? 'PM' : 'AM'}</div>
                    </div>
                    <div style={cardBase}>
                      <div style={dividerLine} />
                      <div style={numberStyle}>{minuteText}</div>
                      <div style={bottomLabelRight}>{dayLabel}</div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div
              style={{
                background: '#fff',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                padding: '20px',
                maxHeight: '520px',
                overflowY: 'auto',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontWeight: 600, fontSize: '18px' }}>
                  {showArchive ? 'Archived Tasks' : 'Upcoming Tasks'}
                </span>
                <span style={{ fontSize: '12px', color: '#9ca3af' }}>
                  From your calendar schedule
                </span>
              </div>

              {upcomingTasks.length === 0 && (
                <div style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '16px' }}>
                  {showArchive ? 'No archived tasks' : 'No upcoming tasks yet'}
                </div>
              )}

              {upcomingTasks.map(task => {
                const isHighPriority = task.priority === 'high';
                const priorityLabel = isHighPriority ? 'high' : 'medium';
                const priorityStyles: { bg: string; text: string } = isHighPriority
                  ? { bg: '#fee2e2', text: '#b91c1c' }
                  : { bg: '#ffedd5', text: '#c05621' };
                const dateLabel = formatUpcomingDateLabel(task);
                const timeLabel = formatTimeForLabel(task.time);

                return (
                  <div
                    key={task.id}
                    style={{
                      borderRadius: '12px',
                      border: '1px solid #e5e7eb',
                      padding: '10px 12px',
                      marginBottom: '8px',
                      background: '#ffffff',
                      boxShadow: '0 1px 2px rgba(15,23,42,0.04)',
                      cursor: 'pointer',
                    }}
                    onClick={() => handleUpcomingTaskClick(task)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '2px' }}>
                          {task.title}
                        </div>
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>{task.subject}</div>
                      </div>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 600,
                          padding: '2px 7px',
                          borderRadius: '999px',
                          background: priorityStyles.bg,
                          color: priorityStyles.text,
                          textTransform: 'lowercase',
                        }}
                      >
                        {priorityLabel}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#6b7280' }}>
                      <div
                        style={{
                          width: '18px',
                          height: '18px',
                          borderRadius: '999px',
                          border: '1px solid #d1d5db',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '10px',
                        }}
                      >
                        
                      </div>
                      <span>{dateLabel}</span>
                      {timeLabel && <span>• {timeLabel}</span>}
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                background: '#fff',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                padding: '20px',
              }}
            >
              <span style={{ fontWeight: 600, fontSize: '16px', marginBottom: '8px', display: 'block' }}>Tasks by Subject</span>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px', marginTop: '4px' }}>
                {Object.keys(subjectCounts).length === 0 ? (
                  <span style={{ color: '#9ca3af', fontSize: '13px' }}>No tasks yet</span>
                ) : (
                  Object.keys(subjectCounts).map(subject => {
                    const colors = subjectColorMap[subject] || { bg: '#6b7280', text: '#ffffff' };
                    const initial = subject.charAt(0).toUpperCase();
                    return (
                      <span
                        key={subject}
                        style={{
                          background: colors.bg,
                          color: colors.text,
                          borderRadius: '6px',
                          padding: '4px 10px',
                          fontWeight: 500,
                        }}
                      >
                        {initial} {subject}
                      </span>
                    );
                  })
                )}
              </div>
              {Object.keys(subjectCounts).length > 0 && (
                <div style={{ color: '#888', fontSize: '13px', marginTop: '8px' }}>
                  {Object.entries(subjectCounts)
                    .map(([subject, count]) => `${subject} ${count}`)
                    .join(' • ')}
                </div>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '18px', marginTop: '32px' }}>
          <div style={{ flex: 1, background: '#e3edff', borderRadius: '12px', padding: '18px', textAlign: 'center', color: '#1976f2', fontWeight: 600 }}>
            Pending
            <div style={{ fontWeight: 700, fontSize: '22px', marginTop: '6px' }}>{pendingCount}</div>
          </div>
          <div style={{ flex: 1, background: '#fffbe6', borderRadius: '12px', padding: '18px', textAlign: 'center', color: '#ffa726', fontWeight: 600 }}>
            Ongoing
            <div style={{ fontWeight: 700, fontSize: '22px', marginTop: '6px' }}>{ongoingCount}</div>
          </div>
          <div style={{ flex: 1, background: '#e6f9ed', borderRadius: '12px', padding: '18px', textAlign: 'center', color: '#43a047', fontWeight: 600 }}>
            Completed
            <div style={{ fontWeight: 700, fontSize: '22px', marginTop: '6px' }}>{completedCount}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
