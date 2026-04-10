import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { analyticsAPI, coursesAPI } from '../services/api';
import { DashboardStats, Course } from '../types';

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, coursesRes] = await Promise.all([
          analyticsAPI.getDashboard(),
          coursesAPI.getMy(),
        ]);
        setStats(statsRes.data);
        setCourses(coursesRes.data.courses?.slice(0, 4) || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const isStudent = user?.role === 'student';
  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';

  return (
    <div>
      {/* Greeting */}
      <div className="mb-32">
        <h1 style={{ marginBottom: 6 }}>
          Good {getTimeOfDay()}, {user?.first_name} 👋
        </h1>
        <p className="text-muted">Here's your academic overview for today.</p>
      </div>

      {/* STATS */}
      <div className="grid-4 mb-32">
        {isStudent && stats?.enrollments && (<>
          <div className="stat-card">
            <div className="stat-label">Enrolled Courses</div>
            <div className="stat-value"><span>{stats.enrollments.total || 0}</span></div>
            <div className="stat-change">{stats.enrollments.completed || 0} completed</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Avg. Progress</div>
            <div className="stat-value"><span>{Math.round(stats.enrollments.avg_progress || 0)}%</span></div>
            <div className="progress-bar" style={{ marginTop: 10 }}>
              <div className="progress-fill" style={{ width: `${stats.enrollments.avg_progress || 0}%` }} />
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Quiz Avg. Score</div>
            <div className="stat-value"><span>{Math.round(parseFloat(stats.quizStats?.avg_score as any) || 0)}%</span></div>
            <div className="stat-change">{stats.quizStats?.passed || 0} passed</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Assignments</div>
            <div className="stat-value"><span>{stats.assignments?.total || 0}</span></div>
            <div className="stat-change">{stats.assignments?.graded || 0} graded</div>
          </div>
        </>)}

        {isTeacher && (<>
          <div className="stat-card">
            <div className="stat-label">Your Courses</div>
            <div className="stat-value"><span>{stats?.courseStats?.total_courses || 0}</span></div>
            <div className="stat-change">{stats?.courseStats?.active_courses || 0} active</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Students</div>
            <div className="stat-value"><span>{stats?.studentStats?.total_students || 0}</span></div>
            <div className="stat-change">Avg {Math.round(parseFloat(stats?.studentStats?.avg_progress as any) || 0)}% progress</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Quiz Avg. Score</div>
            <div className="stat-value"><span>{Math.round(parseFloat(stats?.quizStats?.avg_score as any) || 0)}%</span></div>
            <div className="stat-change">{stats?.quizStats?.total || 0} attempts</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending Grades</div>
            <div className="stat-value"><span>{stats?.submissionStats?.pending_grade || 0}</span></div>
            <div className="stat-change">submissions to review</div>
          </div>
        </>)}
      </div>

      <div className="grid-2">
        {/* Recent Courses */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">{isStudent ? 'My Courses' : 'My Teaching'}</h2>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/courses')}>View all</button>
          </div>
          {courses.length === 0
            ? <div className="empty-state"><h3>No courses yet</h3><p>Browse the course catalogue to get started.</p></div>
            : courses.map(course => (
              <div key={course.id}
                onClick={() => navigate(`/courses/${course.id}`)}
                style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', borderBottom: '1px solid var(--gray-50)', cursor: 'pointer' }}
              >
                <div style={{ width: 44, height: 44, borderRadius: 8, background: 'var(--navy)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 700, color: 'var(--gold-light)', flexShrink: 0, letterSpacing: '0.05em' }}>
                  {course.code?.slice(0, 4)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 500, fontSize: '0.9rem', color: 'var(--navy)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{course.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>
                    {isStudent ? `${course.progressPercent || 0}% complete` : `${course.enrolledCount || 0} students`}
                  </div>
                  {isStudent && (
                    <div className="progress-bar" style={{ marginTop: 4 }}>
                      <div className="progress-fill" style={{ width: `${course.progressPercent || 0}%` }} />
                    </div>
                  )}
                </div>
                <span style={{ color: 'var(--gray-200)', fontSize: 18 }}>›</span>
              </div>
            ))
          }
        </div>

        {/* Recent Grades / Announcements */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">{isStudent ? 'Recent Grades' : 'Quick Actions'}</h2>
          </div>
          {isStudent ? (
            stats?.recentGrades?.length === 0
              ? <div className="empty-state"><p>No grades recorded yet.</p></div>
              : stats?.recentGrades?.map(grade => (
                <div key={grade.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--gray-50)' }}>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: '0.88rem', color: 'var(--navy)' }}>{(grade as any).course_title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)', textTransform: 'capitalize' }}>{grade.category}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 600, fontSize: '1rem', color: parseFloat(grade.percentage as any) >= 60 ? 'var(--success)' : 'var(--danger)' }}>
                      {Math.round(parseFloat(grade.percentage as any))}%
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>
                      {grade.pointsEarned}/{grade.pointsPossible} pts
                    </div>
                  </div>
                </div>
              ))
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { icon: '➕', label: 'Create new course', action: () => navigate('/courses') },
                { icon: '📝', label: 'Grade submissions', action: () => navigate('/assignments') },
                { icon: '📊', label: 'View analytics', action: () => navigate('/analytics') },
                { icon: '🎨', label: 'Add tools to lesson', action: () => navigate('/tools') },
              ].map(item => (
                <button key={item.label} className="btn btn-outline" style={{ justifyContent: 'flex-start', gap: 12 }} onClick={item.action}>
                  <span style={{ fontSize: 18 }}>{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const getTimeOfDay = () => {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
};

export default DashboardPage;
