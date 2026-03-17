import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
    Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import {
    Users, Activity, BookOpen, TrendingUp, Award,
    Clock, Brain, BarChart2, ArrowLeft, RefreshCw
} from 'lucide-react';
import api from '../api';

// ── Colour palette ────────────────────────────────────────────────────────────
const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

// ── Helper: format month string "YYYY-MM" → "Jan '25" ────────────────────────
const fmtMonth = (str) => {
    if (!str) return '';
    const [y, m] = str.split('-');
    const d = new Date(parseInt(y), parseInt(m) - 1, 1);
    return d.toLocaleString('default', { month: 'short' }) + " '" + String(y).slice(2);
};

// ── Stat Card ─────────────────────────────────────────────────────────────────
const StatCard = ({ icon: Icon, label, value, sub, color, loading }) => (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-start gap-4 hover:shadow-md transition">
        <div className={`p-3 rounded-xl ${color} text-white flex-shrink-0`}>
            <Icon className="w-6 h-6" />
        </div>
        <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{label}</p>
            {loading ? (
                <div className="mt-1 h-7 w-20 bg-gray-200 animate-pulse rounded" />
            ) : (
                <p className="text-3xl font-bold text-slate-800 mt-0.5">{value ?? '–'}</p>
            )}
            {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
        </div>
    </div>
);

// ── Section wrapper ──────────────────────────────────────────────────────────
const Section = ({ title, children }) => (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-base font-semibold text-slate-700 mb-4">{title}</h3>
        {children}
    </div>
);

// ── Main Component ─────────────────────────────────────────────────────────────
const AdminAnalytics = () => {
    const [overview, setOverview] = useState(null);
    const [growth, setGrowth] = useState([]);
    const [quizData, setQuizData] = useState(null);
    const [popular, setPopular] = useState([]);
    const [patterns, setPatterns] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [refreshKey, setRefreshKey] = useState(0);

    const refresh = () => setRefreshKey(k => k + 1);

    useEffect(() => {
        setLoading(true);
        setError('');

        Promise.all([
            api.get('/admin/overview'),
            api.get('/admin/user-growth'),
            api.get('/admin/quiz-attempts'),
            api.get('/admin/popular-courses'),
            api.get('/admin/learning-patterns'),
        ])
            .then(([ov, ug, qa, pc, lp]) => {
                setOverview(ov.data);
                setGrowth((ug.data.growth || []).map(g => ({ ...g, month: fmtMonth(g.month) })));
                setQuizData(qa.data);
                setPopular(pc.data || []);
                setPatterns(lp.data);
            })
            .catch(err => {
                console.error(err);
                setError('Failed to load analytics data. Make sure the backend is running.');
            })
            .finally(() => setLoading(false));
    }, [refreshKey]);

    return (
        <div className="space-y-6">
            {/* ── Header ── */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <Link
                        to="/admin"
                        className="p-2 rounded-xl bg-white border border-gray-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-200 transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </Link>
                    <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg">
                        <BarChart2 className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">Analytics & Monitoring</h2>
                        <p className="text-sm text-slate-500">Real-time platform insights and student engagement</p>
                    </div>
                </div>
                <button
                    onClick={refresh}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition text-sm font-medium"
                >
                    <RefreshCw className="w-4 h-4" /> Refresh
                </button>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                    ⚠️ {error}
                </div>
            )}

            {/* ── Stat Cards ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard
                    icon={Users}
                    label="Total Users"
                    value={overview?.totalUsers?.toLocaleString()}
                    color="bg-indigo-500"
                    loading={loading}
                />
                <StatCard
                    icon={Activity}
                    label="Active Students"
                    value={overview?.activeStudents?.toLocaleString()}
                    sub="Logged in last 7 days"
                    color="bg-emerald-500"
                    loading={loading}
                />
                <StatCard
                    icon={Award}
                    label="Quiz Attempts"
                    value={overview?.quizAttempts?.toLocaleString()}
                    sub={`Avg score: ${quizData?.avgScore ?? '–'}%`}
                    color="bg-purple-500"
                    loading={loading}
                />
                <StatCard
                    icon={TrendingUp}
                    label="Completion Rate"
                    value={overview ? `${overview.completionRate}%` : undefined}
                    sub={`${overview?.completedCourses ?? '–'} / ${overview?.totalCourseEnrollments ?? '–'} enrollments`}
                    color="bg-cyan-500"
                    loading={loading}
                />
            </div>

            {/* ── Charts row ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* User Growth */}
                <Section title="User Growth (Last 6 Months)">
                    {loading ? (
                        <div className="h-48 flex items-center justify-center text-slate-400 text-sm">Loading…</div>
                    ) : growth.length === 0 ? (
                        <EmptyState label="No growth data yet" />
                    ) : (
                        <ResponsiveContainer width="100%" height={220}>
                            <LineChart data={growth} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
                                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12, border: '1px solid #e2e8f0' }} />
                                <Line
                                    type="monotone"
                                    dataKey="count"
                                    name="New Users"
                                    stroke="#6366f1"
                                    strokeWidth={2.5}
                                    dot={{ fill: '#6366f1', r: 4 }}
                                    activeDot={{ r: 6 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    )}
                </Section>

                {/* Quiz Attempts per Day */}
                <Section title="Quiz Attempts (Last 14 Days)">
                    {loading ? (
                        <div className="h-48 flex items-center justify-center text-slate-400 text-sm">Loading…</div>
                    ) : !quizData?.attemptsPerDay?.length ? (
                        <EmptyState label="No quiz activity yet" />
                    ) : (
                        <ResponsiveContainer width="100%" height={220}>
                            <BarChart data={quizData.attemptsPerDay} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
                                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12, border: '1px solid #e2e8f0' }} />
                                <Bar dataKey="count" name="Attempts" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </Section>
            </div>

            {/* ── Popular Courses + Score Distribution ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Popular Courses Bar Chart */}
                <div className="lg:col-span-2">
                    <Section title="Most Popular Courses (by Enrollment)">
                        {loading ? (
                            <div className="h-48 flex items-center justify-center text-slate-400 text-sm">Loading…</div>
                        ) : popular.length === 0 ? (
                            <EmptyState label="No course data yet" />
                        ) : (
                            <ResponsiveContainer width="100%" height={230}>
                                <BarChart data={popular} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                                    <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
                                    <YAxis dataKey="courseName" type="category" width={120} tick={{ fontSize: 11, fill: '#475569' }} />
                                    <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12, border: '1px solid #e2e8f0' }} />
                                    <Bar dataKey="students" name="Students" radius={[0, 4, 4, 0]}>
                                        {popular.map((_, i) => (
                                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </Section>
                </div>

                {/* Score Distribution Pie */}
                <Section title="Quiz Score Distribution">
                    {loading ? (
                        <div className="h-48 flex items-center justify-center text-slate-400 text-sm">Loading…</div>
                    ) : !patterns?.scoreDistribution?.length ? (
                        <EmptyState label="No score data yet" />
                    ) : (
                        <ResponsiveContainer width="100%" height={230}>
                            <PieChart>
                                <Pie
                                    data={patterns.scoreDistribution}
                                    dataKey="count"
                                    nameKey="range"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={80}
                                    label={({ range, percent }) => `${range}: ${(percent * 100).toFixed(0)}%`}
                                    labelLine={false}
                                >
                                    {(patterns.scoreDistribution).map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </Section>
            </div>

            {/* ── Learning Patterns ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <PatternCard
                    icon={Clock}
                    label="Most Active Time"
                    value={patterns?.mostActiveTime}
                    loading={loading}
                    color="indigo"
                />
                <PatternCard
                    icon={Brain}
                    label="Most Attempted Quiz"
                    value={patterns?.mostAttemptedQuiz}
                    loading={loading}
                    color="purple"
                />
                <PatternCard
                    icon={Activity}
                    label="Hardest Quiz"
                    value={patterns?.hardestQuiz}
                    sub={patterns?.hardestQuizAvgScore != null ? `Avg score: ${patterns.hardestQuizAvgScore}%` : undefined}
                    loading={loading}
                    color="rose"
                />
                <PatternCard
                    icon={BookOpen}
                    label="Most Watched Course"
                    value={patterns?.mostWatchedCourse}
                    loading={loading}
                    color="cyan"
                />
            </div>

            {/* ── Popular Courses Table ── */}
            <Section title="Course Enrollment Table">
                {loading ? (
                    <TableSkeleton />
                ) : popular.length === 0 ? (
                    <EmptyState label="No enrollment data yet" />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left text-slate-500 border-b border-gray-100">
                                    <th className="pb-3 font-semibold">#</th>
                                    <th className="pb-3 font-semibold">Course Name</th>
                                    <th className="pb-3 font-semibold text-right">Students Enrolled</th>
                                    <th className="pb-3 font-semibold text-right">Avg Completion</th>
                                </tr>
                            </thead>
                            <tbody>
                                {popular.map((c, i) => (
                                    <tr key={i} className="border-b border-gray-50 hover:bg-slate-50 transition">
                                        <td className="py-3 pr-4 text-slate-400 font-medium">{i + 1}</td>
                                        <td className="py-3 font-medium text-slate-700">{c.courseName}</td>
                                        <td className="py-3 text-right">
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold text-xs">
                                                {c.students}
                                            </span>
                                        </td>
                                        <td className="py-3 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-emerald-400 rounded-full"
                                                        style={{ width: `${c.avgCompletion ?? 0}%` }}
                                                    />
                                                </div>
                                                <span className="text-slate-500 text-xs w-10 text-right">{c.avgCompletion ?? 0}%</span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Section>
        </div>
    );
};

// ── Small sub-components ──────────────────────────────────────────────────────
const PatternCard = ({ icon: Icon, label, value, sub, loading, color }) => {
    const colorMap = {
        indigo: 'bg-indigo-50 text-indigo-600',
        purple: 'bg-purple-50 text-purple-600',
        rose: 'bg-rose-50 text-rose-600',
        cyan: 'bg-cyan-50 text-cyan-600',
    };
    return (
        <div className={`bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition`}>
            <div className={`inline-flex p-2 rounded-lg ${colorMap[color]} mb-3`}>
                <Icon className="w-4 h-4" />
            </div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{label}</p>
            {loading ? (
                <div className="mt-2 h-5 w-28 bg-gray-200 animate-pulse rounded" />
            ) : (
                <p className="mt-1 text-sm font-semibold text-slate-700 leading-snug">{value ?? 'N/A'}</p>
            )}
            {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
        </div>
    );
};

const EmptyState = ({ label }) => (
    <div className="h-32 flex flex-col items-center justify-center text-slate-400 gap-2">
        <BarChart2 className="w-8 h-8 opacity-30" />
        <p className="text-sm">{label}</p>
    </div>
);

const TableSkeleton = () => (
    <div className="space-y-3">
        {[1, 2, 3].map(i => (
            <div key={i} className="h-10 bg-gray-100 animate-pulse rounded-lg" />
        ))}
    </div>
);

export default AdminAnalytics;
