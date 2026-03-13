"use client";

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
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

const formatDateForLabel = (isoDate: string) => {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

const formatTimeForLabel = (time: string) => {
  if (!time) return '';
  const [h, m] = time.split(':');
  let hour = Number(h);
  if (Number.isNaN(hour)) return time;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  if (hour === 0) hour = 12;
  else if (hour > 12) hour -= 12;
  const hourDisplay = String(hour).padStart(2, '0');
  return `${hourDisplay}:${m} ${suffix}`;
};

export default function TasksPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dayParam = searchParams.get('day');
  const selectedDay = dayParam ? Number(dayParam) : null;

  const [tasks, setTasks] = useState<Task[]>([]);
  const [showArchive, setShowArchive] = useState(false);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>('medium');
  const [newTaskStatus, setNewTaskStatus] = useState<Status>('pending');
  const [newTaskDate, setNewTaskDate] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskNotes, setNewTaskNotes] = useState('');
  const [isBackHover, setIsBackHover] = useState(false);
  const [isAddHover, setIsAddHover] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const loggedIn = localStorage.getItem('loggedIn');
    if (loggedIn !== 'true') {
      router.replace('/');
    }
  }, [router]);

  useEffect(() => {
    const fetchTasks = async () => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('date', { ascending: true });

      if (error || !data) {
        console.error('Error loading tasks from Supabase', error);
        return;
      }

      const mapped: Task[] = data.map((row: any) => {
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

      setTasks(mapped);
    };

    fetchTasks();
  }, []);

  const visibleTasks = tasks.filter((task) => {
    const matchesDay = selectedDay ? task.day === selectedDay : true;
    const matchesArchive = showArchive
      ? task.status === 'archived'
      : task.status !== 'archived';
    return matchesDay && matchesArchive;
  });

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('loggedIn');
    }
    router.replace('/');
  };

  const handleEditTask = (task: Task) => {
    setEditingTaskId(task.id);
    setIsAddingTask(true);
    setNewTaskTitle(task.title);
    setNewTaskSubject(task.subject);
    setNewTaskPriority(task.priority);
    setNewTaskStatus(task.status);
    setNewTaskDate(task.date);
    setNewTaskTime(task.time);
    setNewTaskDescription(task.description);
    setNewTaskNotes(task.notes);
  };

  const handleAddTaskSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newTaskTitle || !newTaskSubject) return;

    const isoDate = newTaskDate || (selectedDay ? `2026-03-${String(selectedDay).padStart(2, '0')}` : '2026-03-01');
    const baseLabelDate = formatDateForLabel(isoDate);
    const baseLabelTime = formatTimeForLabel(newTaskTime);
    const composedDateLabel = `${baseLabelDate}${baseLabelTime ? ` • ${baseLabelTime}` : ''}`;

    if (editingTaskId !== null) {
      const { data, error } = await supabase
        .from('tasks')
        .update({
          day: selectedDay ?? undefined,
          title: newTaskTitle,
          subject: newTaskSubject,
          priority: newTaskPriority,
          status: newTaskStatus,
          date: isoDate,
          time: newTaskTime,
          description: newTaskDescription,
          notes: newTaskNotes,
          date_label: composedDateLabel,
        })
        .eq('id', editingTaskId)
        .select()
        .single();

      if (error || !data) {
        console.error('Error updating task in Supabase', error);
      } else {
        const updated: Task = {
          id: data.id,
          day: data.day,
          title: data.title,
          subject: data.subject,
          priority: data.priority,
          status: data.status,
          date: data.date as string,
          time: (data.time as string) || '',
          description: data.description || '',
          notes: data.notes || '',
          dateLabel: data.date_label || composedDateLabel,
        };
        setTasks(prev => prev.map(t => (t.id === editingTaskId ? updated : t)));
      }
    } else {
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          day: selectedDay,
          title: newTaskTitle,
          subject: newTaskSubject,
          priority: newTaskPriority,
          status: newTaskStatus,
          date: isoDate,
          time: newTaskTime,
          description: newTaskDescription,
          notes: newTaskNotes,
          date_label: composedDateLabel,
        })
        .select()
        .single();

      if (error || !data) {
        console.error('Error inserting task into Supabase', error);
      } else {
        const created: Task = {
          id: data.id,
          day: data.day,
          title: data.title,
          subject: data.subject,
          priority: data.priority,
          status: data.status,
          date: data.date as string,
          time: (data.time as string) || '',
          description: data.description || '',
          notes: data.notes || '',
          dateLabel: data.date_label || composedDateLabel,
        };
        setTasks(prev => [...prev, created]);
      }
    }

    setNewTaskTitle('');
    setNewTaskSubject('');
    setNewTaskPriority('medium');
    setNewTaskStatus('pending');
    setNewTaskDate('');
    setNewTaskTime('');
    setNewTaskDescription('');
    setNewTaskNotes('');
    setEditingTaskId(null);
    setIsAddingTask(false);
  };

  const handleDeleteTask = async (id: number) => {
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) {
      console.error('Error deleting task from Supabase', error);
      return;
    }
    setTasks(prev => prev.filter(t => t.id !== id));
    if (editingTaskId === id) {
      setEditingTaskId(null);
      setIsAddingTask(false);
    }
  };

  const handleArchiveTask = async (id: number) => {
    const { error } = await supabase.from('tasks').update({ status: 'archived' }).eq('id', id);
    if (error) {
      console.error('Error archiving task in Supabase', error);
      return;
    }
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, status: 'archived' } : t)));
  };

  const handleRestoreTask = async (id: number) => {
    const { error } = await supabase.from('tasks').update({ status: 'pending' }).eq('id', id);
    if (error) {
      console.error('Error restoring task in Supabase', error);
      return;
    }
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, status: 'pending' } : t)));
  };

  const handleMarkOngoing = async (id: number) => {
    const { error } = await supabase.from('tasks').update({ status: 'ongoing' }).eq('id', id);
    if (error) {
      console.error('Error marking task ongoing in Supabase', error);
      return;
    }
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, status: 'ongoing' } : t)));
  };

  const titleDayLabel = selectedDay ? `March ${selectedDay}, 2026` : 'All Days';

  const handleHeaderAddTaskClick = () => {
    if (selectedDay === null) return;
    setIsAddingTask(true);
    setTimeout(() => {
      if (formRef.current) {
        formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 0);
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
          <span style={{ fontWeight: 600, fontSize: '18px' }}>Tasks</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => setShowArchive(prev => !prev)}
            style={{
              background: showArchive ? '#2563eb' : '#fff',
              border: '1px solid #e0e0e0',
              borderRadius: '12px',
              padding: '6px 12px',
              fontSize: '13px',
              cursor: 'pointer',
              color: showArchive ? '#ffffff' : '#111827',
            }}
          >
            {showArchive ? 'View Active' : 'Archive'}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              background: '#fff',
              border: '1px solid #e0e0e0',
              borderRadius: '999px',
              padding: '6px 14px',
              fontWeight: 500,
              fontSize: '14px',
              cursor: 'pointer',
              color: '#333',
            }}
          >
            Logout
          </button>
        </div>
      </div>

      <div style={{ maxWidth: '900px', margin: '32px auto', padding: '0 24px' }}>
        <button
          type="button"
          onClick={() => router.push('/dashboard')}
          onMouseEnter={() => setIsBackHover(true)}
          onMouseLeave={() => setIsBackHover(false)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'transparent',
            border: 'none',
            padding: 0,
            marginBottom: '16px',
            fontSize: '14px',
            color: isBackHover ? '#111827' : '#4b5563',
            cursor: 'pointer',
            transform: isBackHover ? 'translateX(-4px)' : 'none',
            transition: 'transform 0.15s ease, color 0.15s ease',
          }}
        >
          <span style={{ fontSize: '18px', lineHeight: 1 }}>
            ←
          </span>
          <span>Back to Calendar</span>
        </button>

        <div
          style={{
            background: '#ffffff',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(15,23,42,0.08)',
            padding: '18px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
          }}
        >
          <h2 style={{ fontWeight: 600, fontSize: '20px', margin: 0 }}>Tasks for: {titleDayLabel}</h2>
          <button
            type="button"
            onClick={handleHeaderAddTaskClick}
            onMouseEnter={() => setIsAddHover(true)}
            onMouseLeave={() => setIsAddHover(false)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: selectedDay !== null ? '#2563eb' : '#bfdbfe',
              color: '#ffffff',
              border: 'none',
              borderRadius: '999px',
              padding: '8px 18px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: selectedDay !== null ? 'pointer' : 'not-allowed',
              boxShadow:
                selectedDay !== null && isAddHover
                  ? '0 8px 18px rgba(37,99,235,0.35)'
                  : '0 2px 6px rgba(15,23,42,0.18)',
              transform:
                selectedDay !== null && isAddHover ? 'translateY(-1px)' : 'translateY(0)',
              transition: 'background 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease',
            }}
          >
            <span style={{ fontSize: '18px', lineHeight: 1 }}>+</span>
            <span>Add Task</span>
          </button>
        </div>

        <p style={{ color: '#888', marginBottom: '16px' }}>Manage tasks for this date separate from the calendar view.</p>

        <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', padding: '24px' }}>
          {selectedDay === null && (
            <div style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '12px' }}>
              No specific day selected. Use the calendar to open a day view.
            </div>
          )}

          {visibleTasks.length === 0 && selectedDay !== null && (
            <div style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '12px', textAlign: 'center' }}>
              {showArchive ? 'No archived tasks for this date' : 'No tasks scheduled for this date'}
            </div>
          )}

          {visibleTasks.map((task) => {
            const isHighPriority = task.priority === 'high';
            const statusLabel = task.status.charAt(0).toUpperCase() + task.status.slice(1);
            const timeLabel = formatTimeForLabel(task.time);

            const statusStyles: { bg: string; text: string } =
              task.status === 'pending'
                ? { bg: '#e5edff', text: '#2563eb' }
                : task.status === 'ongoing'
                ? { bg: '#fff7e6', text: '#d97706' }
                : task.status === 'completed'
                ? { bg: '#e6f9ed', text: '#16a34a' }
                : { bg: '#f3f4f6', text: '#4b5563' };

            const priorityStyles: { bg: string; text: string } = isHighPriority
              ? { bg: '#fee2e2', text: '#b91c1c' }
              : { bg: '#fff7e6', text: '#92400e' };

            return (
              <div
                key={task.id}
                style={{
                  marginBottom: '16px',
                  borderLeft: `4px solid ${isHighPriority ? '#ef5350' : '#ffa726'}`,
                  padding: '12px 16px',
                  background: '#ffffff',
                  borderRadius: '8px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                }}
              >
                <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '6px' }}>
                  {task.title}
                </div>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      padding: '3px 10px',
                      borderRadius: '999px',
                      background: statusStyles.bg,
                      color: statusStyles.text,
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  >
                    {statusLabel}
                  </span>
                  <span
                    style={{
                      padding: '3px 10px',
                      borderRadius: '999px',
                      background: priorityStyles.bg,
                      color: priorityStyles.text,
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  >
                    {isHighPriority ? 'High Priority' : 'Medium Priority'}
                  </span>
                </div>

                <div style={{ fontSize: '14px', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 600 }}>Subject: </span>
                  <span>{task.subject}</span>
                </div>

                {timeLabel && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', marginTop: '4px' }}>
                    <div
                      style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '999px',
                        border: '1px solid #d1d5db',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '11px',
                        color: '#4b5563',
                      }}
                    >
                      
                    </div>
                    <span>{timeLabel}</span>
                  </div>
                )}

                {task.description && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', marginTop: '6px' }}>
                    <div
                      style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '999px',
                        border: '1px solid #d1d5db',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '11px',
                        color: '#4b5563',
                      }}
                    >
                      !
                    </div>
                    <span>{task.description}</span>
                  </div>
                )}

                {task.notes && (
                  <div
                    style={{
                      marginTop: '10px',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      background: '#eff6ff',
                      color: '#1d4ed8',
                      fontSize: '14px',
                    }}
                  >
                    {task.notes}
                  </div>
                )}

                <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                  {showArchive ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleRestoreTask(task.id)}
                        style={{
                          background: '#2563eb',
                          border: '1px solid #2563eb',
                          borderRadius: '8px',
                          padding: '6px 12px',
                          fontSize: '13px',
                          color: '#ffffff',
                          cursor: 'pointer',
                        }}
                      >
                        Restore
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTask(task.id)}
                        style={{
                          background: '#fee2e2',
                          border: '1px solid #fecaca',
                          borderRadius: '8px',
                          padding: '6px 12px',
                          fontSize: '13px',
                          color: '#b91c1c',
                          cursor: 'pointer',
                        }}
                      >
                        Delete Permanently
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => handleEditTask(task)}
                        style={{
                          background: '#f9fafb',
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px',
                          padding: '6px 12px',
                          fontSize: '13px',
                          cursor: 'pointer',
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTask(task.id)}
                        style={{
                          background: '#fee2e2',
                          border: '1px solid #fecaca',
                          borderRadius: '8px',
                          padding: '6px 12px',
                          fontSize: '13px',
                          color: '#b91c1c',
                          cursor: 'pointer',
                        }}
                      >
                        Delete
                      </button>
                      {task.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => handleMarkOngoing(task.id)}
                          style={{
                            background: '#fff7e6',
                            border: '1px solid #fed7aa',
                            borderRadius: '8px',
                            padding: '6px 12px',
                            fontSize: '13px',
                            color: '#92400e',
                            cursor: 'pointer',
                          }}
                        >
                          Mark Ongoing
                        </button>
                      )}
                      {task.status !== 'archived' && (
                        <button
                          type="button"
                          onClick={() => handleArchiveTask(task.id)}
                          style={{
                            background: '#f3f4f6',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            padding: '6px 12px',
                            fontSize: '13px',
                            cursor: 'pointer',
                          }}
                        >
                          Archive
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}

          {selectedDay !== null && isAddingTask && (
            <form
              ref={formRef}
              onSubmit={handleAddTaskSubmit}
              style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #e5e7eb' }}
            >
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '13px', color: '#555', marginBottom: '4px' }}>Task Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Math Assignment"
                  value={newTaskTitle}
                  onChange={e => setNewTaskTitle(e.target.value)}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '14px' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '13px', color: '#555', marginBottom: '4px' }}>Subject *</label>
                  <input
                    type="text"
                    placeholder="e.g. Mathematics"
                    value={newTaskSubject}
                    onChange={e => setNewTaskSubject(e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '14px' }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '13px', color: '#555', marginBottom: '4px' }}>Priority *</label>
                  <select
                    value={newTaskPriority}
                    onChange={e => setNewTaskPriority(e.target.value as Priority)}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '14px' }}
                  >
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '13px', color: '#555', marginBottom: '4px' }}>Date *</label>
                  <input
                    type="date"
                    value={newTaskDate}
                    onChange={e => setNewTaskDate(e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '14px' }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '13px', color: '#555', marginBottom: '4px' }}>Time</label>
                  <input
                    type="time"
                    value={newTaskTime}
                    onChange={e => setNewTaskTime(e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '14px' }}
                  />
                </div>
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '13px', color: '#555', marginBottom: '4px' }}>Description</label>
                <textarea
                  placeholder="Add a short description"
                  value={newTaskDescription}
                  onChange={e => setNewTaskDescription(e.target.value)}
                  rows={3}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '14px', resize: 'vertical' }}
                />
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '13px', color: '#555', marginBottom: '4px' }}>Additional Notes</label>
                <textarea
                  placeholder="Any extra details or reminders"
                  value={newTaskNotes}
                  onChange={e => setNewTaskNotes(e.target.value)}
                  rows={2}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '14px', resize: 'vertical' }}
                />
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '13px', color: '#555', marginBottom: '4px' }}>Status</label>
                <select
                  value={newTaskStatus}
                  onChange={e => setNewTaskStatus(e.target.value as Status)}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '14px' }}
                >
                  <option value="pending">Pending</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingTask(false);
                    setEditingTaskId(null);
                    setNewTaskTitle('');
                    setNewTaskSubject('');
                    setNewTaskPriority('medium');
                    setNewTaskStatus('pending');
                    setNewTaskDate('');
                    setNewTaskTime('');
                    setNewTaskDescription('');
                    setNewTaskNotes('');
                  }}
                  style={{
                    background: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '6px',
                    padding: '6px 12px',
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    background: '#2563eb',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '6px 14px',
                    fontSize: '13px',
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  Save Task
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
