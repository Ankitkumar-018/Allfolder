import React, { useState } from 'react';
import { CheckSquare, TrendingUp, BarChart3, Award, Calendar, Target, Flame, ChevronLeft, ChevronRight, Download, RotateCcw, CalendarDays } from 'lucide-react';

const HabitTracker = () => {
  const defaultHabits = [
    { name: "Wake up at 6AM", emoji: "🌅", goal: 30, color: "#ff6b6b" },
    { name: "No Snoozing", emoji: "⏰", goal: 30, color: "#4ecdc4" },
    { name: "Drink 3L Water", emoji: "💧", goal: 30, color: "#45b7d1" },
    { name: "Gym Workout", emoji: "🏋️", goal: 20, color: "#f9ca24" },
    { name: "Stretching", emoji: "🧘", goal: 30, color: "#6c5ce7" },
    { name: "Read 10 Pages", emoji: "📚", goal: 30, color: "#a29bfe" },
    { name: "Meditate", emoji: "🧘‍♂️", goal: 30, color: "#fd79a8" },
    { name: "Study 1 Hour", emoji: "📖", goal: 25, color: "#fdcb6e" },
    { name: "Skincare Routine", emoji: "✨", goal: 30, color: "#fab1a0" },
    { name: "Limit Social Media", emoji: "📱", goal: 30, color: "#74b9ff" },
    { name: "No Alcohol", emoji: "🚫", goal: 30, color: "#55efc4" },
    { name: "Track Expenses", emoji: "💰", goal: 30, color: "#81ecec" }
  ];

  const colorOptions = ["#ff6b6b", "#4ecdc4", "#45b7d1", "#f9ca24", "#6c5ce7", "#a29bfe", "#fd79a8", "#fdcb6e", "#fab1a0", "#74b9ff", "#55efc4", "#81ecec", "#ff7675", "#74b9ff", "#a29bfe"];
  
  const [habits, setHabits] = useState(defaultHabits);

  const months = [
    { name: "January", days: 31 },
    { name: "February", days: 28 },
    { name: "March", days: 31 },
    { name: "April", days: 30 },
    { name: "May", days: 31 },
    { name: "June", days: 30 },
    { name: "July", days: 31 },
    { name: "August", days: 31 },
    { name: "September", days: 30 },
    { name: "October", days: 31 },
    { name: "November", days: 30 },
    { name: "December", days: 31 }
  ];

  const getCurrentMonthData = () => months[new Date().getMonth()];
  
  const [currentMonth, setCurrentMonth] = useState(null);
  const [showMonthSelector, setShowMonthSelector] = useState(true);
  const [showHabitManager, setShowHabitManager] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [habitForm, setHabitForm] = useState({ name: '', emoji: '📌', goal: 30, color: '#4f46e5' });
  const [currentWeek, setCurrentWeek] = useState(0);
  const [trackerData, setTrackerData] = useState({});
  const [startDate, setStartDate] = useState(() => new Date().toISOString());

  const selectMonth = (month) => {
    setCurrentMonth(month);
    setShowMonthSelector(false);
    setShowHabitManager(true);
  };

  const startTracking = () => {
    if (habits.length === 0) {
      alert('Please add at least one habit before starting!');
      return;
    }
    const initial = {};
    habits.forEach((_, idx) => { 
      initial[idx] = Array(currentMonth.days).fill(false); 
    });
    setTrackerData(initial);
    setStartDate(new Date().toISOString());
    setCurrentWeek(0);
    setShowHabitManager(false);
  };

  const addHabit = () => {
    if (!habitForm.name.trim()) {
      alert('Please enter a habit name!');
      return;
    }
    if (editingHabit !== null) {
      const updatedHabits = [...habits];
      updatedHabits[editingHabit] = habitForm;
      setHabits(updatedHabits);
      setEditingHabit(null);
    } else {
      setHabits([...habits, habitForm]);
    }
    setHabitForm({ name: '', emoji: '📌', goal: 30, color: '#4f46e5' });
  };

  const editHabit = (idx) => {
    setHabitForm(habits[idx]);
    setEditingHabit(idx);
  };

  const deleteHabit = (idx) => {
    if (window.confirm(`Delete "${habits[idx].name}"?`)) {
      setHabits(habits.filter((_, i) => i !== idx));
    }
  };

  const cancelEdit = () => {
    setHabitForm({ name: '', emoji: '📌', goal: 30, color: '#4f46e5' });
    setEditingHabit(null);
  };

  const resetTracker = () => {
    if (window.confirm(`Reset tracker for ${currentMonth.name}? This clears all progress.`)) {
      const initial = {};
      habits.forEach((_, idx) => { 
        initial[idx] = Array(currentMonth.days).fill(false); 
      });
      setTrackerData(initial);
      setStartDate(new Date().toISOString());
      setCurrentWeek(0);
    }
  };

  const downloadTracker = () => {
    let csv = `Habit Tracker - ${currentMonth.name}\nStart Date: ${new Date(startDate).toLocaleDateString()}\n\nHabit,Goal,`;
    for (let i = 1; i <= currentMonth.days; i++) csv += `Day ${i},`;
    csv += 'Completed,Percentage\n';
    habits.forEach((habit, idx) => {
      const completed = trackerData[idx].filter(Boolean).length;
      const percentage = Math.round((completed / currentMonth.days) * 100);
      csv += `${habit.name},${habit.goal},`;
      trackerData[idx].forEach(checked => { csv += checked ? '✓,' : ','; });
      csv += `${completed},${percentage}%\n`;
    });
    csv += `\nOverall Progress: ${calculateOverallProgress()}%\nCurrent Streak: ${calculateStreak()} days\n`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HabitTracker_${currentMonth.name}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleDay = (habitIdx, day) => {
    setTrackerData(prev => ({
      ...prev,
      [habitIdx]: prev[habitIdx].map((val, idx) => idx === day ? !val : val)
    }));
  };

  const calculateOverallProgress = () => {
    let totalAchieved = 0, totalPossible = 0;
    habits.forEach((_, idx) => {
      trackerData[idx].forEach(completed => {
        totalPossible += 1;
        if (completed) totalAchieved += 1;
      });
    });
    return totalPossible > 0 ? Math.round((totalAchieved / totalPossible) * 100) : 0;
  };

  const calculateStreak = () => {
    let streak = 0;
    for (let day = currentMonth.days - 1; day >= 0; day--) {
      let allCompleted = true;
      habits.forEach((_, idx) => { if (!trackerData[idx][day]) allCompleted = false; });
      if (allCompleted) streak++;
      else break;
    }
    return streak;
  };

  const getTodayStats = () => {
    const start = new Date(startDate);
    const today = new Date();
    const daysPassed = Math.floor((today - start) / (1000 * 60 * 60 * 24));
    const currentDay = Math.min(Math.max(0, daysPassed), currentMonth.days - 1);
    let completed = 0;
    habits.forEach((_, idx) => { if (trackerData[idx][currentDay]) completed++; });
    return { completed, total: habits.length, currentDay };
  };

  const getWeekDays = (week) => {
    const start = week * 7;
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return Array(7).fill(0).map((_, idx) => ({
      day: days[idx],
      date: start + idx + 1,
      index: start + idx
    })).filter(d => d.date <= currentMonth.days);
  };

  const getTotalWeeks = () => Math.ceil(currentMonth.days / 7);

  if (showMonthSelector) {
    return (
      <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:100,padding:'1rem'}}>
        <div style={{background:'white',borderRadius:'1.5rem',boxShadow:'0 20px 60px rgba(0,0,0,0.3)',maxWidth:'600px',width:'100%',padding:'2rem'}}>
          <h2 style={{fontSize:'1.875rem',fontWeight:700,textAlign:'center',background:'linear-gradient(135deg,#4f46e5 0%,#9333ea 100%)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',marginBottom:'0.5rem'}}>📅 Select Your Month</h2>
          <p style={{textAlign:'center',color:'#6b7280',marginBottom:'2rem'}}>Choose the month you want to track</p>
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'1rem'}}>
            {months.map(month => (
              <button key={month.name} onClick={() => selectMonth(month)} style={{padding:'1.25rem',border:`2px solid ${month.name===getCurrentMonthData().name?'#4f46e5':'#e5e7eb'}`,borderRadius:'1rem',background:month.name===getCurrentMonthData().name?'#4f46e5':'white',cursor:'pointer',fontSize:'1rem',fontWeight:600,color:month.name===getCurrentMonthData().name?'white':'#374151',transition:'all 0.2s'}}>
                <div>{month.name}</div>
                <div style={{fontSize:'0.75rem',marginTop:'0.25rem',opacity:0.8}}>{month.days} days</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (showHabitManager) {
    return (
      <div style={{minHeight:'100vh',background:'linear-gradient(135deg,#e0e7ff 0%,#fae8ff 50%,#fce7f3 100%)',fontFamily:'-apple-system,BlinkMacSystemFont,Segoe UI,Roboto',padding:'1.5rem'}}>
        <div style={{maxWidth:'900px',margin:'0 auto'}}>
          <div style={{background:'white',borderRadius:'1.5rem',boxShadow:'0 4px 6px rgba(0,0,0,0.1)',padding:'2rem',marginBottom:'1.5rem'}}>
            <div style={{textAlign:'center',marginBottom:'2rem'}}>
              <h1 style={{fontSize:'2.25rem',fontWeight:700,background:'linear-gradient(135deg,#4f46e5 0%,#9333ea 100%)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',marginBottom:'0.5rem'}}>Build Your Habits</h1>
              <p style={{color:'#6b7280',fontSize:'1rem'}}>Add the habits you want to track for {currentMonth.name}</p>
            </div>

            <div style={{background:'#f9fafb',borderRadius:'1rem',padding:'1.5rem',marginBottom:'2rem'}}>
              <h3 style={{fontSize:'1.125rem',fontWeight:600,color:'#1f2937',marginBottom:'1rem'}}>{editingHabit !== null ? 'Edit Habit' : 'Add New Habit'}</h3>
              <div style={{display:'grid',gap:'1rem'}}>
                <div>
                  <label style={{display:'block',fontSize:'0.875rem',fontWeight:500,color:'#374151',marginBottom:'0.5rem'}}>Habit Name</label>
                  <input type="text" value={habitForm.name} onChange={(e) => setHabitForm({...habitForm, name: e.target.value})} placeholder="e.g., Morning Meditation" style={{width:'100%',padding:'0.75rem',border:'2px solid #e5e7eb',borderRadius:'0.5rem',fontSize:'1rem'}} />
                </div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:'1rem'}}>
                  <div>
                    <label style={{display:'block',fontSize:'0.875rem',fontWeight:500,color:'#374151',marginBottom:'0.5rem'}}>Emoji</label>
                    <input type="text" value={habitForm.emoji} onChange={(e) => setHabitForm({...habitForm, emoji: e.target.value})} maxLength={2} style={{width:'100%',padding:'0.75rem',border:'2px solid #e5e7eb',borderRadius:'0.5rem',fontSize:'1.5rem',textAlign:'center'}} />
                  </div>
                  <div>
                    <label style={{display:'block',fontSize:'0.875rem',fontWeight:500,color:'#374151',marginBottom:'0.5rem'}}>Goal (days)</label>
                    <input type="number" value={habitForm.goal} onChange={(e) => setHabitForm({...habitForm, goal: parseInt(e.target.value) || 0})} min="1" max={currentMonth.days} style={{width:'100%',padding:'0.75rem',border:'2px solid #e5e7eb',borderRadius:'0.5rem',fontSize:'1rem'}} />
                  </div>
                  <div>
                    <label style={{display:'block',fontSize:'0.875rem',fontWeight:500,color:'#374151',marginBottom:'0.5rem'}}>Color</label>
                    <div style={{display:'flex',gap:'0.5rem',flexWrap:'wrap'}}>
                      {colorOptions.slice(0,5).map(col => (
                        <button key={col} onClick={() => setHabitForm({...habitForm, color: col})} style={{width:'2rem',height:'2rem',borderRadius:'0.5rem',border:`3px solid ${habitForm.color === col ? '#1f2937' : 'transparent'}`,backgroundColor:col,cursor:'pointer'}} />
                      ))}
                    </div>
                  </div>
                </div>
                <div style={{display:'flex',gap:'0.75rem'}}>
                  <button onClick={addHabit} style={{flex:1,padding:'0.75rem',border:'none',borderRadius:'0.5rem',fontWeight:600,cursor:'pointer',fontSize:'1rem',background:'#4f46e5',color:'white'}}>
                    {editingHabit !== null ? 'Update Habit' : '+ Add Habit'}
                  </button>
                  {editingHabit !== null && (
                    <button onClick={cancelEdit} style={{padding:'0.75rem 1.5rem',border:'2px solid #e5e7eb',borderRadius:'0.5rem',fontWeight:600,cursor:'pointer',fontSize:'1rem',background:'white',color:'#6b7280'}}>
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div style={{marginBottom:'2rem'}}>
              <h3 style={{fontSize:'1.125rem',fontWeight:600,color:'#1f2937',marginBottom:'1rem'}}>Your Habits ({habits.length})</h3>
              {habits.length === 0 ? (
                <div style={{textAlign:'center',padding:'3rem',color:'#9ca3af'}}>
                  <p style={{fontSize:'1.125rem',marginBottom:'0.5rem'}}>No habits yet!</p>
                  <p style={{fontSize:'0.875rem'}}>Add your first habit above to get started</p>
                </div>
              ) : (
                <div style={{display:'grid',gap:'0.75rem'}}>
                  {habits.map((habit, idx) => (
                    <div key={idx} style={{display:'flex',alignItems:'center',gap:'1rem',padding:'1rem',border:'2px solid #f3f4f6',borderRadius:'0.75rem',background:'white'}}>
                      <div style={{width:'3rem',height:'3rem',borderRadius:'0.75rem',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.5rem',backgroundColor:habit.color+'33'}}>{habit.emoji}</div>
                      <div style={{flex:1}}>
                        <h4 style={{fontSize:'1rem',fontWeight:600,color:'#1f2937',marginBottom:'0.25rem'}}>{habit.name}</h4>
                        <p style={{fontSize:'0.875rem',color:'#6b7280'}}>Goal: {habit.goal} days</p>
                      </div>
                      <div style={{display:'flex',gap:'0.5rem'}}>
                        <button onClick={() => editHabit(idx)} style={{padding:'0.5rem 1rem',border:'2px solid #e5e7eb',borderRadius:'0.5rem',fontWeight:600,cursor:'pointer',fontSize:'0.875rem',background:'white',color:'#4f46e5'}}>
                          Edit
                        </button>
                        <button onClick={() => deleteHabit(idx)} style={{padding:'0.5rem 1rem',border:'2px solid #fee2e2',borderRadius:'0.5rem',fontWeight:600,cursor:'pointer',fontSize:'0.875rem',background:'#fef2f2',color:'#ef4444'}}>
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{display:'flex',gap:'1rem'}}>
              <button onClick={() => {setShowHabitManager(false); setShowMonthSelector(true); setCurrentMonth(null);}} style={{flex:1,padding:'1rem',border:'2px solid #e5e7eb',borderRadius:'0.75rem',fontWeight:600,cursor:'pointer',fontSize:'1rem',background:'white',color:'#6b7280'}}>
                ← Back to Month Selection
              </button>
              <button onClick={startTracking} style={{flex:1,padding:'1rem',border:'none',borderRadius:'0.75rem',fontWeight:600,cursor:'pointer',fontSize:'1rem',background:'linear-gradient(135deg,#4f46e5 0%,#9333ea 100%)',color:'white'}}>
                Start Tracking →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!currentMonth || Object.keys(trackerData).length === 0) {
    return null;
  }

  const overallProgress = calculateOverallProgress();
  const streak = calculateStreak();
  const todayStats = getTodayStats();
  const weekDays = getWeekDays(currentWeek);
  const totalWeeks = getTotalWeeks();

  return (
    <div style={{minHeight:'100vh',background:'linear-gradient(135deg,#e0e7ff 0%,#fae8ff 50%,#fce7f3 100%)',fontFamily:'-apple-system,BlinkMacSystemFont,Segoe UI,Roboto'}}>
      <div style={{background:'white',boxShadow:'0 1px 3px rgba(0,0,0,0.1)',borderBottom:'1px solid #f3f4f6',position:'sticky',top:0,zIndex:50}}>
        <div style={{maxWidth:'1280px',margin:'0 auto',padding:'1rem 1.5rem',display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:'1rem'}}>
          <div>
            <h1 style={{fontSize:'1.875rem',fontWeight:700,background:'linear-gradient(135deg,#4f46e5 0%,#9333ea 100%)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',marginBottom:'0.25rem'}}>Habit Tracker</h1>
            <p style={{fontSize:'0.875rem',color:'#6b7280'}}>Build better habits, one day at a time</p>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:'0.75rem',flexWrap:'wrap'}}>
            <div onClick={() => {setShowMonthSelector(true); setCurrentMonth(null);}} style={{display:'flex',alignItems:'center',gap:'0.5rem',background:'#eef2ff',padding:'0.5rem 1rem',borderRadius:'0.5rem',fontWeight:600,color:'#4f46e5',cursor:'pointer'}}>
              <CalendarDays size={16}/>
              <span>{currentMonth.name} ({currentMonth.days} days)</span>
            </div>
            <div style={{display:'flex',alignItems:'center',gap:'0.5rem',background:'#fff7ed',padding:'0.5rem 0.75rem',borderRadius:'0.5rem'}}>
              <Flame size={20} color="#ea580c"/>
              <span style={{fontWeight:700,color:'#ea580c'}}>{streak}</span>
            </div>
            <button onClick={downloadTracker} style={{display:'flex',alignItems:'center',gap:'0.5rem',padding:'0.5rem 1rem',border:'none',borderRadius:'0.5rem',fontWeight:600,cursor:'pointer',fontSize:'0.875rem',background:'#10b981',color:'white'}}>
              <Download size={16}/>
              <span>Download</span>
            </button>
            <button onClick={resetTracker} style={{display:'flex',alignItems:'center',gap:'0.5rem',padding:'0.5rem 1rem',border:'none',borderRadius:'0.5rem',fontWeight:600,cursor:'pointer',fontSize:'0.875rem',background:'#ef4444',color:'white'}}>
              <RotateCcw size={16}/>
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
      <div style={{maxWidth:'1280px',margin:'0 auto',padding:'1.5rem'}}>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(250px,1fr))',gap:'1rem',marginBottom:'1.5rem'}}>
          <div style={{background:'white',borderRadius:'1rem',boxShadow:'0 1px 3px rgba(0,0,0,0.1)',border:'1px solid #f3f4f6',padding:'1.5rem'}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'0.5rem'}}>
              <div style={{padding:'0.75rem',borderRadius:'0.75rem',background:'#eef2ff'}}><Target size={24} color="#4f46e5"/></div>
              <span style={{fontSize:'1.875rem',fontWeight:700,color:'#4f46e5'}}>{overallProgress}%</span>
            </div>
            <p style={{color:'#6b7280',fontSize:'0.875rem',fontWeight:500}}>Overall Progress</p>
          </div>
          <div style={{background:'white',borderRadius:'1rem',boxShadow:'0 1px 3px rgba(0,0,0,0.1)',border:'1px solid #f3f4f6',padding:'1.5rem'}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'0.5rem'}}>
              <div style={{padding:'0.75rem',borderRadius:'0.75rem',background:'#f0fdf4'}}><Calendar size={24} color="#16a34a"/></div>
              <span style={{fontSize:'1.875rem',fontWeight:700,color:'#16a34a'}}>{todayStats.completed}/{todayStats.total}</span>
            </div>
            <p style={{color:'#6b7280',fontSize:'0.875rem',fontWeight:500}}>Day {todayStats.currentDay + 1} Progress</p>
          </div>
          <div style={{background:'white',borderRadius:'1rem',boxShadow:'0 1px 3px rgba(0,0,0,0.1)',border:'1px solid #f3f4f6',padding:'1.5rem'}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'0.5rem'}}>
              <div style={{padding:'0.75rem',borderRadius:'0.75rem',background:'#faf5ff'}}><Award size={24} color="#9333ea"/></div>
              <span style={{fontSize:'1.875rem',fontWeight:700,color:'#9333ea'}}>{habits.length}</span>
            </div>
            <p style={{color:'#6b7280',fontSize:'0.875rem',fontWeight:500}}>Active Habits</p>
          </div>
        </div>
        <div style={{background:'white',borderRadius:'1rem',boxShadow:'0 1px 3px rgba(0,0,0,0.1)',border:'1px solid #f3f4f6',padding:'1rem',marginBottom:'1.5rem',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <button onClick={() => setCurrentWeek(Math.max(0,currentWeek-1))} disabled={currentWeek===0} style={{padding:'0.5rem',borderRadius:'0.5rem',border:'none',background:'transparent',cursor:'pointer',opacity:currentWeek===0?0.3:1}}>
            <ChevronLeft size={20} color="#6b7280"/>
          </button>
          <div style={{textAlign:'center'}}>
            <p style={{fontSize:'1.125rem',fontWeight:700,color:'#1f2937'}}>Week {currentWeek + 1} of {totalWeeks}</p>
            <p style={{fontSize:'0.875rem',color:'#6b7280'}}>Days {currentWeek * 7 + 1} - {Math.min((currentWeek + 1) * 7, currentMonth.days)}</p>
          </div>
          <button onClick={() => setCurrentWeek(Math.min(totalWeeks - 1,currentWeek+1))} disabled={currentWeek===totalWeeks - 1} style={{padding:'0.5rem',borderRadius:'0.5rem',border:'none',background:'transparent',cursor:'pointer',opacity:currentWeek===totalWeeks - 1?0.3:1}}>
            <ChevronRight size={20} color="#6b7280"/>
          </button>
        </div>
        <div style={{background:'white',borderRadius:'1rem',boxShadow:'0 1px 3px rgba(0,0,0,0.1)',border:'1px solid #f3f4f6',overflow:'hidden'}}>
          <div style={{overflowX:'auto'}}>
            <table style={{width:'100%',borderCollapse:'collapse',minWidth:'800px'}}>
              <thead style={{background:'linear-gradient(135deg,#eef2ff 0%,#faf5ff 100%)'}}>
                <tr>
                  <th style={{padding:'1rem 0.75rem',textAlign:'left',fontSize:'0.75rem',fontWeight:600,color:'#6b7280',textTransform:'uppercase'}}>Habit</th>
                  <th style={{padding:'1rem 0.75rem',textAlign:'center',fontSize:'0.75rem',fontWeight:600,color:'#6b7280',textTransform:'uppercase'}}>Goal</th>
                  {weekDays.map(d => (
                    <th key={d.index} style={{padding:'1rem 0.75rem',textAlign:'center',fontSize:'0.75rem',fontWeight:600,color:'#6b7280'}}>
                      <div>{d.day}</div>
                      <div style={{marginTop:'0.25rem'}}>{d.date}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {habits.map((habit, habitIdx) => {
                  const completed = trackerData[habitIdx].filter((_, i) => i >= currentWeek * 7 && i < (currentWeek + 1) * 7).filter(Boolean).length;
                  return (
                    <tr key={habitIdx} style={{borderTop:'1px solid #f3f4f6'}}>
                      <td style={{padding:'1rem 0.75rem'}}>
                        <div style={{display:'flex',alignItems:'center',gap:'0.75rem'}}>
                          <div style={{width:'2.5rem',height:'2.5rem',borderRadius:'0.75rem',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.25rem',boxShadow:'0 1px 3px rgba(0,0,0,0.1)',backgroundColor:habit.color+'33'}}>{habit.emoji}</div>
                          <div>
                            <h3 style={{fontSize:'0.875rem',fontWeight:600,color:'#1f2937',marginBottom:'0.25rem'}}>{habit.name}</h3>
                            <p style={{fontSize:'0.75rem',color:'#6b7280'}}>{completed}/{weekDays.length} this week</p>
                          </div>
                        </div>
                      </td>
                      <td style={{padding:'1rem 0.75rem',textAlign:'center'}}>
                        <span style={{display:'inline-flex',alignItems:'center',justifyContent:'center',padding:'0.25rem 0.5rem',fontSize:'0.75rem',fontWeight:700,borderRadius:'0.5rem',background:'#eef2ff',color:'#4f46e5'}}>{habit.goal}</span>
                      </td>
                      {weekDays.map(d => (
                        <td key={d.index} style={{padding:'1rem 0.75rem',textAlign:'center'}}>
                          <button onClick={() => toggleDay(habitIdx, d.index)} style={{width:'2rem',height:'2rem',borderRadius:'0.5rem',border:`2px solid ${trackerData[habitIdx][d.index]?habit.color:'#e5e7eb'}`,background:trackerData[habitIdx][d.index]?habit.color:'transparent',cursor:'pointer',display:'inline-flex',alignItems:'center',justifyContent:'center'}}>
                            {trackerData[habitIdx][d.index] && <CheckSquare size={20} color="white"/>}
                          </button>
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:'1.5rem',marginTop:'1.5rem'}}>
          <div style={{background:'white',borderRadius:'1rem',boxShadow:'0 1px 3px rgba(0,0,0,0.1)',border:'1px solid #f3f4f6',padding:'1.5rem'}}>
            <h3 style={{fontSize:'1.125rem',fontWeight:700,color:'#1f2937',marginBottom:'1rem',display:'flex',alignItems:'center',gap:'0.5rem'}}>
              <TrendingUp size={20} color="#4f46e5"/>
              Overall Progress
            </h3>
            <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'12rem'}}>
              <div style={{position:'relative',width:'10rem',height:'10rem'}}>
                <svg style={{width:'100%',height:'100%',transform:'rotate(-90deg)'}}>
                  <circle cx="80" cy="80" r="70" fill="none" stroke="#f0f0f0" strokeWidth="20"/>
                  <circle cx="80" cy="80" r="70" fill="none" stroke="url(#gradient)" strokeWidth="20" strokeDasharray={`${(overallProgress/100)*439.6} 439.6`} strokeLinecap="round"/>
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#4f46e5"/>
                      <stop offset="100%" stopColor="#9333ea"/>
                    </linearGradient>
                  </defs>
                </svg>
                <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column'}}>
                  <div style={{fontSize:'2.25rem',fontWeight:700,background:'linear-gradient(135deg,#4f46e5 0%,#9333ea 100%)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>{overallProgress}%</div>
                  <div style={{fontSize:'0.875rem',color:'#6b7280',marginTop:'0.25rem'}}>Complete</div>
                </div>
              </div>
            </div>
          </div>
          <div style={{background:'white',borderRadius:'1rem',boxShadow:'0 1px 3px rgba(0,0,0,0.1)',border:'1px solid #f3f4f6',padding:'1.5rem'}}>
            <h3 style={{fontSize:'1.125rem',fontWeight:700,color:'#1f2937',marginBottom:'1rem',display:'flex',alignItems:'center',gap:'0.5rem'}}>
              <BarChart3 size={20} color="#4f46e5"/>
              Top Performers
            </h3>
            <div style={{display:'flex',flexDirection:'column',gap:'0.75rem'}}>
              {habits.slice(0,5).map((habit, idx) => {
                const completed = trackerData[idx].filter(Boolean).length;
                const percentage = Math.round((completed / currentMonth.days) * 100);
                return (
                  <div key={idx} style={{display:'flex',alignItems:'center',gap:'0.75rem'}}>
                    <div style={{fontSize:'1.5rem'}}>{habit.emoji}</div>
                    <div style={{flex:1}}>
                      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'0.25rem'}}>
                        <span style={{fontSize:'0.875rem',fontWeight:500,color:'#374151'}}>{habit.name}</span>
                        <span style={{fontSize:'0.875rem',fontWeight:700,color:'#4f46e5'}}>{percentage}%</span>
                      </div>
                      <div style={{width:'100%',background:'#f3f4f6',borderRadius:'9999px',height:'0.5rem'}}>
                        <div style={{height:'0.5rem',borderRadius:'9999px',width:`${percentage}%`,backgroundColor:habit.color}}/>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div style={{textAlign:'center',marginTop:'2rem',fontSize:'0.875rem',color:'#6b7280'}}>
          <p>💪 Keep going! Consistency is key to success.</p>
        </div>
      </div>
    </div>
  );
};

export default HabitTracker;