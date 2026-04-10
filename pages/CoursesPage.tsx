import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { coursesAPI } from '../services/api';
import { Course } from '../types';

const CoursesPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [myCourses, setMyCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'all' | 'my'>('my');
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newCourse, setNewCourse] = useState({ title: '', code: '', description: '', department: '', credits: 3 });

  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const [allRes, myRes] = await Promise.all([
        coursesAPI.getAll(),
        coursesAPI.getMy(),
      ]);
      setCourses(allRes.data.courses || []);
      setMyCourses(myRes.data.courses || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleEnroll = async (courseId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await coursesAPI.enroll(courseId);
      await loadCourses();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Enrollment failed');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await coursesAPI.create(newCourse);
      setShowCreate(false);
      setNewCourse({ title: '', code: '', description: '', department: '', credits: 3 });
      await loadCourses();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to create course');
    } finally { setCreating(false); }
  };

  const displayCourses = (tab === 'my' ? myCourses : courses)
    .filter(c => !search || c.title.toLowerCase().includes(search.toLowerCase()) || c.code.toLowerCase().includes(search.toLowerCase()));

  const enrolledIds = new Set(myCourses.map(c => c.id));

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      {/* Header */}
      <div className="flex-between mb-24">
        <div>
          <h1 style={{ marginBottom: 4 }}>Courses</h1>
          <p className="text-muted">{isTeacher ? 'Manage your courses and curriculum' : 'Browse and manage your enrolled courses'}</p>
        </div>
        {isTeacher && (
          <button className="btn btn-gold" onClick={() => setShowCreate(true)}>
            + New Course
          </button>
        )}
      </div>

      {/* Search + Tabs */}
      <div className="flex-between mb-24" style={{ gap: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          {['my', 'all'].map(t => (
            <button key={t} className={`btn ${tab === t ? 'btn-primary' : 'btn-outline'} btn-sm`}
              onClick={() => setTab(t as any)}>
              {t === 'my' ? (isTeacher ? 'My Courses' : 'Enrolled') : 'All Courses'}
            </button>
          ))}
        </div>
        <input
          className="form-input" style={{ width: 260 }}
          placeholder="Search courses…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Grid */}
      {displayCourses.length === 0
        ? <div className="empty-state"><h3>No courses found</h3><p>{tab === 'my' ? 'Enroll in a course to get started.' : 'No courses match your search.'}</p></div>
        : (
          <div className="grid-courses">
            {displayCourses.map(course => {
              const isEnrolled = enrolledIds.has(course.id);
              return (
                <div key={course.id} className="course-card" onClick={() => navigate(`/courses/${course.id}`)}>
                  <div className="course-card-thumb">
                    {course.thumbnailUrl
                      ? <img src={course.thumbnailUrl} alt={course.title} />
                      : <span style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'rgba(255,255,255,0.2)' }}>
                          {course.code?.slice(0, 3)}
                        </span>
                    }
                    <span className="course-card-code">{course.code}</span>
                  </div>
                  <div className="course-card-body">
                    <div className="course-card-title">{course.title}</div>
                    <div className="course-card-teacher">
                      {isTeacher ? `${course.enrolledCount || 0} students` : (course as any).teacher_name || 'Instructor'}
                    </div>
                    <div className="course-card-meta">
                      <span>📖 {course.credits} credits</span>
                      {course.department && <span>· {course.department}</span>}
                    </div>
                    {isTeacher
                      ? <span className={`badge badge-${course.status === 'active' ? 'success' : 'warning'}`} style={{ marginTop: 12 }}>{course.status}</span>
                      : isEnrolled
                        ? <>
                            <div className="progress-bar">
                              <div className="progress-fill" style={{ width: `${course.progressPercent || 0}%` }} />
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: 4 }}>
                              {course.progressPercent || 0}% complete
                            </div>
                          </>
                        : <button className="btn btn-gold btn-sm btn-block" style={{ marginTop: 12 }}
                            onClick={(e) => handleEnroll(course.id, e)}>
                            Enroll
                          </button>
                    }
                  </div>
                </div>
              );
            })}
          </div>
        )
      }

      {/* Create Course Modal */}
      {showCreate && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div className="card" style={{ width: '100%', maxWidth: 520 }}>
            <div className="card-header">
              <h2 className="card-title">Create Course</h2>
              <button className="btn btn-outline btn-sm" onClick={() => setShowCreate(false)}>✕</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Course Title</label>
                  <input className="form-input" value={newCourse.title} onChange={e => setNewCourse(c => ({ ...c, title: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Course Code</label>
                  <input className="form-input" placeholder="e.g. CS301" value={newCourse.code} onChange={e => setNewCourse(c => ({ ...c, code: e.target.value }))} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" value={newCourse.description} onChange={e => setNewCourse(c => ({ ...c, description: e.target.value }))} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <input className="form-input" value={newCourse.department} onChange={e => setNewCourse(c => ({ ...c, department: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Credits</label>
                  <input type="number" className="form-input" min={1} max={6} value={newCourse.credits} onChange={e => setNewCourse(c => ({ ...c, credits: parseInt(e.target.value) }))} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowCreate(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? 'Creating…' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoursesPage;
