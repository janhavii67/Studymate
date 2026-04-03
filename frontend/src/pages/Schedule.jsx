import { useState, useEffect } from 'react';
import API from '../api';

// ─────────────────────────────────────────────────────────────────────────────
// Schedule.jsx — Day-by-day smart study plan
//
// API call:
//   GET /api/schedule/generate
//   → Returns array of day objects, each with a date + tasks list
//
// Response shape:
//   [
//     {
//       date: "2024-03-18T00:00:00.000Z",
//       totalHours: 3.5,
//       tasks: [
//         {
//           courseId, courseName,
//           topicId, title, youtubeUrl,
//           deadline, estimatedHours, originalHours, allocatedHours
//         }
//       ]
//     }
//   ]
//
// Key behaviours:
//   • Today's day card is highlighted in purple
//   • Overdue deadlines shown in red
//   • Split topics (allocatedHours < originalHours) show a "continued" badge
//   • Empty state when no pending topics remain
//   • Summary bar at top: total days · total hours · total topics
// ─────────────────────────────────────────────────────────────────────────────

// ── Date helpers ──────────────────────────────────────────────────────────────
const isToday = (dateStr) => {
  const d   = new Date(dateStr);
  const now = new Date();
  return (
    d.getDate()     === now.getDate()   &&
    d.getMonth()    === now.getMonth()  &&
    d.getFullYear() === now.getFullYear()
  );
};

const isTomorrow = (dateStr) => {
  const d    = new Date(dateStr);
  const tom  = new Date();
  tom.setDate(tom.getDate() + 1);
  return (
    d.getDate()     === tom.getDate()     &&
    d.getMonth()    === tom.getMonth()    &&
    d.getFullYear() === tom.getFullYear()
  );
};

const isOverdue = (dateStr) => new Date(dateStr) < new Date();

const formatDay = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', {
    weekday: 'long',
    day:     'numeric',
    month:   'long',
    year:    'numeric',
  });
};

const formatDeadline = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

// ── Course color palette — each unique course gets a consistent color ─────────
const COURSE_COLORS = [
  { bg: 'rgba(99,102,241,.18)',  border: 'rgba(99,102,241,.35)',  text: '#a5b4fc' },  // purple
  { bg: 'rgba(16,185,129,.15)',  border: 'rgba(16,185,129,.3)',   text: '#6ee7b7' },  // green
  { bg: 'rgba(245,158,11,.15)',  border: 'rgba(245,158,11,.3)',   text: '#fcd34d' },  // amber
  { bg: 'rgba(239,68,68,.15)',   border: 'rgba(239,68,68,.3)',    text: '#fca5a5' },  // red
  { bg: 'rgba(14,165,233,.15)',  border: 'rgba(14,165,233,.3)',   text: '#7dd3fc' },  // sky
  { bg: 'rgba(168,85,247,.18)',  border: 'rgba(168,85,247,.35)',  text: '#d8b4fe' },  // violet
  { bg: 'rgba(236,72,153,.15)',  border: 'rgba(236,72,153,.3)',   text: '#f9a8d4' },  // pink
  { bg: 'rgba(20,184,166,.15)',  border: 'rgba(20,184,166,.3)',   text: '#5eead4' },  // teal
];

// Build a map: courseId → color index, consistent across renders
const buildColorMap = (schedule) => {
  const map = {};
  let idx   = 0;
  schedule.forEach((day) => {
    day.tasks.forEach((task) => {
      const key = String(task.courseId);
      if (!(key in map)) map[key] = idx++ % COURSE_COLORS.length;
    });
  });
  return map;
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function Schedule() {
  const [schedule,   setSchedule  ] = useState([]);
  const [loading,    setLoading   ] = useState(true);
  const [error,      setError     ] = useState('');
  const [colorMap,   setColorMap  ] = useState({});
  const [lastRefresh,setLastRefresh] = useState(null);

  useEffect(() => { loadSchedule(); }, []);

  const loadSchedule = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await API.get('/schedule/generate');
      const data = Array.isArray(res.data) ? res.data : [];
      setSchedule(data);
      setColorMap(buildColorMap(data));
      setLastRefresh(new Date());
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate schedule. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Summary stats ──────────────────────────────────────────────────────────
  const totalDays   = schedule.length;
  const totalHours  = schedule.reduce((sum, day) => sum + day.totalHours, 0);
  const totalTopics = schedule.reduce((sum, day) => {
    // count unique topic IDs (split topics appear on multiple days)
    return sum + new Set(day.tasks.map((t) => String(t.topicId))).size;
  }, 0);

  // Overdue tasks = tasks whose deadline is already past
  const overdueCount = schedule.reduce((sum, day) =>
    sum + day.tasks.filter((t) => isOverdue(t.deadline)).length, 0
  );

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div style={S.page}>

      {/* ── Page header ──────────────────────────────────────────────────── */}
      <div style={S.pageHeader}>
        <div>
          <h1 style={S.pageTitle}>📅 Study Schedule</h1>
          <p style={S.pageSubtitle}>
            Smart day-by-day plan · max 4 hrs/day · sorted by deadline
          </p>
        </div>
        <button style={S.btnRefresh} onClick={loadSchedule} disabled={loading}>
          {loading ? '⏳ Generating...' : '🔄 Regenerate'}
        </button>
      </div>

      {/* ── Error ────────────────────────────────────────────────────────── */}
      {error && (
        <div style={S.errorBanner}>
          ⚠️ {error}
          <button style={S.bannerClose} onClick={() => setError('')}>✕</button>
        </div>
      )}

      {/* ── Loading ───────────────────────────────────────────────────────── */}
      {loading && (
        <div style={S.center}>
          <div style={S.spinner} />
          <p style={{ color: '#94a3b8', marginTop: 14, fontSize: 14 }}>
            Building your personalized schedule...
          </p>
        </div>
      )}

      {/* ── Content ───────────────────────────────────────────────────────── */}
      {!loading && (
        <>
          {/* ── Summary stats bar ─────────────────────────────────────────── */}
          {schedule.length > 0 && (
            <div style={S.statsRow}>
              <StatCard icon="📆" value={totalDays}   label="Days"          />
              <StatCard icon="⏱"  value={`${totalHours.toFixed(1)}h`} label="Total Hours" />
              <StatCard icon="📚" value={totalTopics}  label="Topics"        />
              {overdueCount > 0 && (
                <StatCard icon="⚠️" value={overdueCount} label="Overdue" danger />
              )}
            </div>
          )}

          {/* ── Overdue warning banner ────────────────────────────────────── */}
          {overdueCount > 0 && (
            <div style={S.overdueBanner}>
              ⚠️ <strong>{overdueCount} topic{overdueCount > 1 ? 's' : ''}</strong> in your
              schedule {overdueCount > 1 ? 'have' : 'has'} already passed their deadline.
              Consider updating those deadlines in the Courses page.
            </div>
          )}

          {/* ── Empty state ───────────────────────────────────────────────── */}
          {schedule.length === 0 && (
            <div style={S.emptyState}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
              <h2 style={{ color: '#f1f5f9', marginBottom: 8, fontSize: 22 }}>
                All caught up!
              </h2>
              <p style={{ color: '#64748b', fontSize: 15, marginBottom: 24, maxWidth: 400 }}>
                No pending topics found. Either you've completed everything, or
                no approved courses have topics yet.
              </p>
              <div style={S.emptyHints}>
                <p style={S.emptyHint}>👉 Go to <strong>Courses</strong> and mark topics as pending to see them here</p>
                <p style={S.emptyHint}>👉 Ask your admin to import a YouTube playlist course</p>
              </div>
            </div>
          )}

          {/* ── Day cards ─────────────────────────────────────────────────── */}
          {schedule.length > 0 && (
            <div style={S.dayList}>
              {schedule.map((day, dayIdx) => {
                const today    = isToday(day.date);
                const tomorrow = isTomorrow(day.date);

                return (
                  <div
                    key={dayIdx}
                    style={{
                      ...S.dayCard,
                      ...(today    ? S.dayCardToday    : {}),
                    }}
                  >
                    {/* ── Day header ────────────────────────────────────────── */}
                    <div style={S.dayHeader}>
                      <div style={S.dayHeaderLeft}>
                        {/* Day label badge */}
                        <span style={{
                          ...S.dayBadge,
                          ...(today    ? S.dayBadgeToday    :
                              tomorrow ? S.dayBadgeTomorrow  : S.dayBadgeNormal),
                        }}>
                          {today    ? '📌 Today'    :
                           tomorrow ? '⏩ Tomorrow' :
                           `Day ${dayIdx + 1}`}
                        </span>

                        {/* Date string */}
                        <span style={S.dayDate}>{formatDay(day.date)}</span>
                      </div>

                      {/* Hours bar for the day */}
                      <div style={S.dayHoursWrap}>
                        <span style={S.dayHoursLabel}>
                          {day.totalHours}h / 4h
                        </span>
                        <div style={S.hoursTrack}>
                          <div style={{
                            ...S.hoursFill,
                            width: `${Math.min((day.totalHours / 4) * 100, 100)}%`,
                            background: today
                              ? 'linear-gradient(90deg,#6366f1,#8b5cf6)'
                              : 'linear-gradient(90deg,#1d9e75,#0f6e56)',
                          }} />
                        </div>
                      </div>
                    </div>

                    {/* ── Task list ─────────────────────────────────────────── */}
                    <div style={S.taskList}>
                      {day.tasks.map((task, taskIdx) => {
                        const colorIdx   = colorMap[String(task.courseId)] ?? 0;
                        const color      = COURSE_COLORS[colorIdx];
                        const isSplit    = task.allocatedHours < task.originalHours;
                        const deadlinePast = isOverdue(task.deadline);

                        return (
                          <div key={taskIdx} style={{
                            ...S.taskCard,
                            background: color.bg,
                            border:     `1px solid ${color.border}`,
                          }}>
                            {/* Left accent bar */}
                            <div style={{
                              ...S.taskAccent,
                              background: color.border,
                            }} />

                            {/* Task body */}
                            <div style={S.taskBody}>
                              {/* Course name */}
                              <span style={{ ...S.courseName, color: color.text }}>
                                📚 {task.courseName}
                              </span>

                              {/* Topic title */}
                              <p style={S.topicTitle}>{task.title}</p>

                              {/* Meta row */}
                              <div style={S.taskMeta}>
                                {/* Hours allocated today */}
                                <span style={S.metaChip}>
                                  ⏱ {task.allocatedHours}h today
                                  {isSplit && (
                                    <span style={S.splitBadge}>
                                      split — {task.originalHours}h total
                                    </span>
                                  )}
                                </span>

                                {/* Deadline */}
                                <span style={{
                                  ...S.metaChip,
                                  color: deadlinePast ? '#f87171' : '#94a3b8',
                                }}>
                                  📅 {formatDeadline(task.deadline)}
                                  {deadlinePast && ' ⚠️ Overdue'}
                                </span>

                                {/* Watch video link */}
                                {task.youtubeUrl && (
                                  <a
                                    href={task.youtubeUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={S.watchLink}
                                  >
                                    ▶ Watch
                                  </a>
                                )}
                              </div>
                            </div>

                            {/* Hours bubble on the right */}
                            <div style={{
                              ...S.hoursBubble,
                              background: color.border,
                              color:      color.text,
                            }}>
                              {task.allocatedHours}h
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── Last refresh timestamp ────────────────────────────────────── */}
          {lastRefresh && schedule.length > 0 && (
            <p style={S.timestamp}>
              Last generated: {lastRefresh.toLocaleTimeString('en-IN')}
              {' · '}Click <strong>Regenerate</strong> after marking topics complete
            </p>
          )}
        </>
      )}
    </div>
  );
}

// ── Tiny StatCard sub-component ───────────────────────────────────────────────
function StatCard({ icon, value, label, danger }) {
  return (
    <div style={{
      ...S.statCard,
      ...(danger ? S.statCardDanger : {}),
    }}>
      <span style={S.statIcon}>{icon}</span>
      <span style={{ ...S.statValue, ...(danger ? { color: '#f87171' } : {}) }}>
        {value}
      </span>
      <span style={S.statLabel}>{label}</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────────────────────
const S = {
  page: {
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    color: '#e2e8f0',
    paddingBottom: 40,
  },

  // Header
  pageHeader: {
    display: 'flex', alignItems: 'flex-start',
    justifyContent: 'space-between', marginBottom: 24,
    flexWrap: 'wrap', gap: 12,
  },
  pageTitle:   { fontSize: 26, fontWeight: 700, color: '#f1f5f9', margin: '0 0 4px' },
  pageSubtitle:{ fontSize: 14, color: '#64748b', margin: 0 },

  btnRefresh: {
    background: 'rgba(99,102,241,.15)', border: '1px solid rgba(99,102,241,.3)',
    borderRadius: 10, padding: '9px 18px', color: '#a5b4fc',
    fontSize: 14, fontWeight: 600, cursor: 'pointer',
  },

  // Error
  errorBanner: {
    background: 'rgba(239,68,68,.15)', border: '1px solid rgba(239,68,68,.35)',
    borderRadius: 10, padding: '12px 16px', color: '#fca5a5', fontSize: 14,
    marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  },
  bannerClose: { background: 'none', border: 'none', color: '#fca5a5', cursor: 'pointer', fontSize: 16 },

  // Loading
  center: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '70px 0' },
  spinner: {
    width: 40, height: 40,
    border: '3px solid rgba(99,102,241,.2)',
    borderTop: '3px solid #6366f1',
    borderRadius: '50%', animation: 'spin .8s linear infinite',
  },

  // Stats row
  statsRow: {
    display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap',
  },
  statCard: {
    background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)',
    borderRadius: 12, padding: '14px 20px',
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    minWidth: 90, gap: 2,
  },
  statCardDanger: {
    background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)',
  },
  statIcon:  { fontSize: 20, marginBottom: 2 },
  statValue: { fontSize: 22, fontWeight: 700, color: '#f1f5f9' },
  statLabel: { fontSize: 11, color: '#64748b', textTransform: 'uppercase', letterSpacing: '.06em' },

  // Overdue banner
  overdueBanner: {
    background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.25)',
    borderRadius: 10, padding: '10px 16px', color: '#fca5a5',
    fontSize: 13, marginBottom: 20,
  },

  // Empty state
  emptyState: {
    textAlign: 'center', padding: '60px 20px',
    background: 'rgba(255,255,255,.02)', borderRadius: 20,
    border: '1px dashed rgba(255,255,255,.1)',
  },
  emptyHints: { display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' },
  emptyHint:  { color: '#475569', fontSize: 13, margin: 0 },

  // Day list
  dayList: { display: 'flex', flexDirection: 'column', gap: 16 },

  // Day card
  dayCard: {
    background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.07)',
    borderRadius: 16, padding: 20, transition: 'border-color .2s',
  },
  dayCardToday: {
    background: 'rgba(99,102,241,.07)', border: '1px solid rgba(99,102,241,.3)',
    boxShadow: '0 0 0 1px rgba(99,102,241,.15)',
  },

  // Day header
  dayHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 16, flexWrap: 'wrap', gap: 10,
  },
  dayHeaderLeft: { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' },

  dayBadge: {
    fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 20,
    textTransform: 'uppercase', letterSpacing: '.06em',
  },
  dayBadgeToday:    { background: 'rgba(99,102,241,.3)', color: '#c7d2fe' },
  dayBadgeTomorrow: { background: 'rgba(245,158,11,.2)', color: '#fcd34d' },
  dayBadgeNormal:   { background: 'rgba(255,255,255,.07)', color: '#94a3b8' },

  dayDate: { color: '#cbd5e1', fontSize: 15, fontWeight: 600 },

  dayHoursWrap: { display: 'flex', alignItems: 'center', gap: 8 },
  dayHoursLabel: { color: '#64748b', fontSize: 13, whiteSpace: 'nowrap' },
  hoursTrack: {
    width: 100, height: 6, background: 'rgba(255,255,255,.08)',
    borderRadius: 3, overflow: 'hidden',
  },
  hoursFill: { height: '100%', borderRadius: 3, transition: 'width .4s ease' },

  // Task list inside a day
  taskList: { display: 'flex', flexDirection: 'column', gap: 10 },

  // Individual task card
  taskCard: {
    borderRadius: 12, padding: '12px 14px',
    display: 'flex', alignItems: 'center', gap: 12, position: 'relative',
    overflow: 'hidden',
  },
  taskAccent: { width: 3, height: '100%', borderRadius: 2, flexShrink: 0, alignSelf: 'stretch' },
  taskBody: { flex: 1, minWidth: 0 },

  courseName: { fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
                letterSpacing: '.07em', display: 'block', marginBottom: 4 },
  topicTitle: { fontSize: 15, fontWeight: 600, color: '#f1f5f9',
                margin: '0 0 6px', lineHeight: 1.4 },

  taskMeta: { display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  metaChip: { fontSize: 12, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 },

  splitBadge: {
    background: 'rgba(245,158,11,.2)', border: '1px solid rgba(245,158,11,.3)',
    borderRadius: 10, padding: '1px 7px', color: '#fcd34d',
    fontSize: 11, fontWeight: 600, marginLeft: 4,
  },

  watchLink: {
    color: '#818cf8', textDecoration: 'none', fontSize: 12,
    fontWeight: 600, padding: '2px 8px',
    background: 'rgba(99,102,241,.15)', borderRadius: 8,
  },

  hoursBubble: {
    width: 44, height: 44, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 13, fontWeight: 700, flexShrink: 0,
  },

  // Timestamp
  timestamp: {
    textAlign: 'center', color: '#475569', fontSize: 12,
    marginTop: 24,
  },
};

// Inject spinner animation once
const _s = document.createElement('style');
_s.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
if (!document.querySelector('[data-sched-style]')) {
  _s.setAttribute('data-sched-style', '1');
  document.head.appendChild(_s);
}
