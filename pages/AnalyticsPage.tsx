import React, { useEffect, useState } from 'react';
import { analyticsAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const COLORS = ['#0f1f3d', '#c9a84c', '#1e7a4a', '#b83232', '#1a4a8a'];

const AnalyticsPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [grades, setGrades] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [dashRes, gradesRes] = await Promise.all([
          analyticsAPI.getDashboard(),
          analyticsAPI.getStudentGrades(user!.id),
        ]);
        setStats(dashRes.data);
        setGrades(gradesRes.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, [user]);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const isStudent = user?.role === 'student';

  // Build grade chart data from grades list
  const gradesByCategory = grades?.grades?.reduce((acc: any, g: any) => {
    acc[g.category] = acc[g.category] || { name: g.category, avg: [], count: 0 };
    acc[g.category].avg.push(parseFloat(g.percentage));
    acc[g.category].count++;
    return acc;
  }, {});
  const gradeCategoryData = Object.values(gradesByCategory || {}).map((item: any) => ({
    name: item.name.charAt(0).toUpperCase() + item.name.slice(1),
    average: Math.round(item.avg.reduce((a: number, b: number) => a + b, 0) / item.avg.length),
    count: item.count,
  }));

  const recentGradesChronological = [...(grades?.grades || [])].reverse().slice(-10).map((g: any) => ({
    name: g.course_code || g.course_title?.slice(0, 8),
    score: Math.round(parseFloat(g.percentage)),
    category: g.category,
  }));

  return (
    <div>
      <div className="mb-32">
        <h1 style={{ marginBottom: 4 }}>Analytics</h1>
        <p className="text-muted">
          {isStudent ? 'Your academic performance overview' : 'Platform analytics and teaching insights'}
        </p>
      </div>

      {/* GPA / Top Stat */}
      {isStudent && grades?.gpa && (
        <div style={{ background: 'var(--navy)', borderRadius: 'var(--radius-xl)', padding: '32px 40px', marginBottom: 32, display: 'flex', alignItems: 'center', gap: 40 }}>
          <div>
            <div style={{ fontSize: '0.78rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)', marginBottom: 4 }}>Current GPA</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '4rem', color: 'var(--gold-light)', lineHeight: 1 }}>
              {parseFloat(grades.gpa).toFixed(2)}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.35)', marginTop: 4 }}>out of 4.00</div>
          </div>
          <div style={{ flex: 1, height: 2, background: 'rgba(255,255,255,0.08)' }} />
          <div style={{ display: 'flex', gap: 32 }}>
            {[
              { label: 'Courses', val: stats?.enrollments?.total || 0 },
              { label: 'Quizzes taken', val: stats?.quizStats?.total || 0 },
              { label: 'Pass rate', val: `${stats?.quizStats?.total ? Math.round((stats.quizStats.passed / stats.quizStats.total) * 100) : 0}%` },
            ].map(s => (
              <div key={s.label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 300, color: 'white' }}>{s.val}</div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Grade Trend */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Score trend</h3>
          </div>
          {recentGradesChronological.length === 0
            ? <div className="empty-state" style={{ padding: 40 }}><p>No grade data yet.</p></div>
            : (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={recentGradesChronological} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0ede8" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9b998f' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#9b998f' }} />
                  <Tooltip formatter={(v: any) => [`${v}%`, 'Score']} contentStyle={{ borderRadius: 8, border: '1px solid #eeede8' }} />
                  <Line type="monotone" dataKey="score" stroke="#c9a84c" strokeWidth={2} dot={{ fill: '#0f1f3d', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
        </div>

        {/* Grade by Category */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Performance by category</h3>
          </div>
          {gradeCategoryData.length === 0
            ? <div className="empty-state" style={{ padding: 40 }}><p>No data yet.</p></div>
            : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={gradeCategoryData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0ede8" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9b998f' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#9b998f' }} />
                  <Tooltip formatter={(v: any) => [`${v}%`, 'Average']} contentStyle={{ borderRadius: 8 }} />
                  <Bar dataKey="average" fill="#0f1f3d" radius={[4, 4, 0, 0]}>
                    {gradeCategoryData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
        </div>
      </div>

      {/* Grade Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">All grades</h3>
          {grades?.gpa && (
            <span className="badge badge-navy">GPA {parseFloat(grades.gpa).toFixed(2)}</span>
          )}
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Course</th>
                <th>Category</th>
                <th>Points</th>
                <th>Score</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {grades?.grades?.length === 0
                ? <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--gray-400)', padding: 32 }}>No grades recorded yet.</td></tr>
                : grades?.grades?.map((g: any) => (
                  <tr key={g.id}>
                    <td>
                      <div style={{ fontWeight: 500, color: 'var(--navy)' }}>{g.course_title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{g.course_code}</div>
                    </td>
                    <td><span className="badge badge-info" style={{ textTransform: 'capitalize' }}>{g.category}</span></td>
                    <td>{g.points_earned}/{g.points_possible}</td>
                    <td>
                      <span style={{
                        fontWeight: 600,
                        color: parseFloat(g.percentage) >= 60 ? 'var(--success)' : 'var(--danger)'
                      }}>
                        {Math.round(parseFloat(g.percentage))}%
                      </span>
                    </td>
                    <td style={{ color: 'var(--gray-400)', fontSize: '0.82rem' }}>
                      {new Date(g.recorded_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
