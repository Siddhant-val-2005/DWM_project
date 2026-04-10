import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { coursesAPI, quizzesAPI, integrationsAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const CourseDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [embeds, setEmbeds] = useState([]);
  const [activeTab, setActiveTab] = useState('lessons');
  const [loading, setLoading] = useState(true);
  const [showAddLesson, setShowAddLesson] = useState(false);
  const [showAddQuiz, setShowAddQuiz] = useState(false);
  const [newLesson, setNewLesson] = useState({ title: '', content: '', videoUrl: '', durationMinutes: '', orderIndex: 0 });
  const [newQuiz, setNewQuiz] = useState({ title: '', description: '', timeLimitMinutes: '', passingScore: 60, maxAttempts: 1 });
  const [saving, setSaving] = useState(false);
  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';

  const load = async () => {
    try {
      const [courseRes, quizRes, embedsRes] = await Promise.all([
        coursesAPI.getById(id),
        quizzesAPI.getByCourse(id),
        integrationsAPI.getCourseEmbeds(id),
      ]);
      setCourse(courseRes.data.course);
      setLessons(courseRes.data.lessons || []);
      setQuizzes(quizRes.data.quizzes || []);
      setEmbeds(embedsRes.data.embeds || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const handleAddLesson = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await coursesAPI.addLesson(id, {
        ...newLesson,
        durationMinutes: newLesson.durationMinutes ? parseInt(newLesson.durationMinutes) : null,
        isPublished: true,
      });
      setShowAddLesson(false);
      setNewLesson({ title: '', content: '', videoUrl: '', durationMinutes: '', orderIndex: 0 });
      await load();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add lesson');
    } finally { setSaving(false); }
  };

  const handleAddQuiz = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await quizzesAPI.create({
        ...newQuiz,
        courseId: id,
        timeLimitMinutes: newQuiz.timeLimitMinutes ? parseInt(newQuiz.timeLimitMinutes) : null,
        isPublished: true,
      });
      setShowAddQuiz(false);
      setNewQuiz({ title: '', description: '', timeLimitMinutes: '', passingScore: 60, maxAttempts: 1 });
      await load();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add quiz');
    } finally { setSaving(false); }
  };

  const handleCompleteLesson = async (lessonId) => {
    try {
      await coursesAPI.completeLesson(id, lessonId, 0);
      await load();
    } catch (e) { console.error(e); }
  };

  const handlePublishCourse = async () => {
    try {
      await coursesAPI.update(id, { status: 'active' });
      await load();
    } catch (e) { console.error(e); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!course) return <div className="empty-state"><h3>Course not found</h3></div>;

  const toolIcon = { canva: 'C', kahoot: 'K', padlet: 'P' };
  const toolColor = { canva: '#7d2ae8', kahoot: '#46178f', padlet: '#ff6347' };

  return (
    <div>
      {/* Course Header */}
      <div style={{ background: 'var(--navy)', borderRadius: 'var(--radius-xl)', padding: '36px 40px', marginBottom: 32, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -60, right: -60, width: 280, height: 280, borderRadius: '50%', background: 'rgba(201,168,76,0.06)' }} />
        <button className="btn btn-outline btn-sm" style={{ color: 'rgba(255,255,255,0.6)', borderColor: 'rgba(255,255,255,0.2)', marginBottom: 16 }} onClick={() => navigate('/courses')}>
          Back to courses
        </button>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20 }}>
          <div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
              <span style={{ background: 'rgba(201,168,76,0.2)', color: 'var(--gold-light)', padding: '3px 12px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 600 }}>{course.code}</span>
              {course.department && <span style={{ background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)', padding: '3px 12px', borderRadius: 20, fontSize: '0.78rem' }}>{course.department}</span>}
              <span style={{ background: course.status === 'active' ? 'rgba(30,122,74,0.3)' : 'rgba(160,96,16,0.3)', color: course.status === 'active' ? '#6ee7a0' : '#fcd34d', padding: '3px 12px', borderRadius: 20, fontSize: '0.78rem', textTransform: 'capitalize' }}>{course.status}</span>
            </div>
            <h1 style={{ color: 'white', marginBottom: 8 }}>{course.title}</h1>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', maxWidth: 560 }}>{course.description}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end', flexShrink: 0 }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', marginBottom: 2 }}>Credits</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.4rem', color: 'var(--gold-light)', lineHeight: 1 }}>{course.credits}</div>
            </div>
            {isTeacher && course.status !== 'active' && (
              <button className="btn btn-gold btn-sm" onClick={handlePublishCourse}>Publish Course</button>
            )}
          </div>
        </div>
        {course.teacher_name && <p style={{ marginTop: 16, color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem' }}>Instructor: {course.teacher_name}</p>}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          {['lessons', 'quizzes', 'tools'].map(tab => (
            <button key={tab} className={`btn ${activeTab === tab ? 'btn-primary' : 'btn-outline'} btn-sm`} style={{ textTransform: 'capitalize' }} onClick={() => setActiveTab(tab)}>
              {tab === 'lessons' ? `Lessons (${lessons.length})` : tab === 'quizzes' ? `Quizzes (${quizzes.length})` : `Tools (${embeds.length})`}
            </button>
          ))}
        </div>
        {isTeacher && (
          <div style={{ display: 'flex', gap: 8 }}>
            {activeTab === 'lessons' && <button className="btn btn-gold btn-sm" onClick={() => setShowAddLesson(true)}>+ Add Lesson</button>}
            {activeTab === 'quizzes' && <button className="btn btn-gold btn-sm" onClick={() => setShowAddQuiz(true)}>+ Add Quiz</button>}
            {activeTab === 'tools' && <button className="btn btn-gold btn-sm" onClick={() => navigate('/tools')}>+ Add Tool</button>}
          </div>
        )}
      </div>

      {/* LESSONS TAB */}
      {activeTab === 'lessons' && (
        lessons.length === 0
          ? <div className="empty-state"><h3>No lessons yet</h3><p>{isTeacher ? 'Click "+ Add Lesson" to create your first lesson.' : 'Lessons will appear here once published.'}</p></div>
          : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {lessons.map((lesson, i) => (
                <div key={lesson.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: lesson.completed ? 'var(--success-bg)' : 'var(--gray-50)', border: `2px solid ${lesson.completed ? 'var(--success)' : 'var(--gray-200)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 600, color: lesson.completed ? 'var(--success)' : 'var(--gray-400)', flexShrink: 0 }}>
                    {lesson.completed ? '✓' : i + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500, color: 'var(--navy)', marginBottom: 2 }}>{lesson.title}</div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      {lesson.durationMinutes && <span className="text-muted text-xs">{lesson.durationMinutes} min</span>}
                      {lesson.videoUrl && <span className="badge badge-info" style={{ fontSize: '0.68rem' }}>Video</span>}
                      {lesson.content && <span className="text-muted text-xs" style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{lesson.content}</span>}
                    </div>
                  </div>
                  {!isTeacher && !lesson.completed && (
                    <button className="btn btn-outline btn-sm" onClick={() => handleCompleteLesson(lesson.id)}>Mark complete</button>
                  )}
                  {lesson.completed && <span className="badge badge-success">Done</span>}
                </div>
              ))}
            </div>
          )
      )}

      {/* QUIZZES TAB */}
      {activeTab === 'quizzes' && (
        quizzes.length === 0
          ? <div className="empty-state"><h3>No quizzes yet</h3><p>{isTeacher ? 'Click "+ Add Quiz" to create one.' : 'No quizzes available yet.'}</p></div>
          : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {quizzes.map(quiz => {
                const attempted = parseInt(quiz.attemptCount) || 0;
                const canAttempt = attempted < quiz.maxAttempts;
                return (
                  <div key={quiz.id} className="card">
                    <div className="flex-between">
                      <div>
                        <h3 style={{ marginBottom: 6 }}>{quiz.title}</h3>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                          <span className="text-sm text-muted">Passing: {quiz.passingScore}%</span>
                          <span className="text-sm text-muted">Max {quiz.maxAttempts} attempt{quiz.maxAttempts > 1 ? 's' : ''}</span>
                          {quiz.timeLimitMinutes && <span className="text-sm text-muted">{quiz.timeLimitMinutes} min</span>}
                          {attempted > 0 && <span className="badge badge-info">{attempted}/{quiz.maxAttempts} taken</span>}
                        </div>
                        {quiz.description && <p className="text-muted text-sm" style={{ marginTop: 4 }}>{quiz.description}</p>}
                      </div>
                      {!isTeacher && (
                        <button className={`btn ${canAttempt ? 'btn-primary' : 'btn-outline'} btn-sm`} disabled={!canAttempt} onClick={() => navigate(`/courses/${id}/quiz/${quiz.id}`)}>
                          {canAttempt ? 'Take Quiz' : 'Completed'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )
      )}

      {/* TOOLS TAB */}
      {activeTab === 'tools' && (
        embeds.length === 0
          ? <div className="empty-state"><h3>No tools embedded yet</h3><p>Go to Tools and Media to add Canva, Kahoot, or Padlet.</p><button className="btn btn-primary mt-16" onClick={() => navigate('/tools')}>Go to Tools</button></div>
          : (
            <div className="grid-2">
              {embeds.map(embed => (
                <div key={embed.id} className="tool-card">
                  <div className="tool-card-header">
                    <div className="tool-badge" style={{ background: toolColor[embed.toolType] || '#333', color: 'white' }}>{toolIcon[embed.toolType]}</div>
                    <div>
                      <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{embed.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', textTransform: 'capitalize' }}>{embed.toolType}</div>
                    </div>
                    <button className="btn btn-outline btn-sm" style={{ marginLeft: 'auto' }} onClick={() => window.open(embed.embedUrl, '_blank')}>Open</button>
                  </div>
                  <iframe src={embed.embedUrl} title={embed.title} className="tool-embed-frame" style={{ height: 320 }} />
                </div>
              ))}
            </div>
          )
      )}

      {/* ADD LESSON MODAL */}
      {showAddLesson && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div className="card" style={{ width: '100%', maxWidth: 540 }}>
            <div className="card-header">
              <h2 className="card-title">Add Lesson</h2>
              <button className="btn btn-outline btn-sm" onClick={() => setShowAddLesson(false)}>X</button>
            </div>
            <form onSubmit={handleAddLesson}>
              <div className="form-group">
                <label className="form-label">Lesson Title</label>
                <input className="form-input" placeholder="e.g. Introduction to Variables" value={newLesson.title} onChange={e => setNewLesson(l => ({ ...l, title: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Content / Description</label>
                <textarea className="form-textarea" placeholder="Lesson content or description..." value={newLesson.content} onChange={e => setNewLesson(l => ({ ...l, content: e.target.value }))} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Video URL (optional)</label>
                  <input className="form-input" placeholder="https://youtube.com/..." value={newLesson.videoUrl} onChange={e => setNewLesson(l => ({ ...l, videoUrl: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Duration (minutes)</label>
                  <input type="number" className="form-input" placeholder="30" value={newLesson.durationMinutes} onChange={e => setNewLesson(l => ({ ...l, durationMinutes: e.target.value }))} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowAddLesson(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Adding...' : 'Add Lesson'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD QUIZ MODAL */}
      {showAddQuiz && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div className="card" style={{ width: '100%', maxWidth: 540 }}>
            <div className="card-header">
              <h2 className="card-title">Add Quiz</h2>
              <button className="btn btn-outline btn-sm" onClick={() => setShowAddQuiz(false)}>X</button>
            </div>
            <form onSubmit={handleAddQuiz}>
              <div className="form-group">
                <label className="form-label">Quiz Title</label>
                <input className="form-input" placeholder="e.g. Chapter 1 Quiz" value={newQuiz.title} onChange={e => setNewQuiz(q => ({ ...q, title: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description (optional)</label>
                <textarea className="form-textarea" placeholder="What this quiz covers..." value={newQuiz.description} onChange={e => setNewQuiz(q => ({ ...q, description: e.target.value }))} />
              </div>
              <div className="grid-3">
                <div className="form-group">
                  <label className="form-label">Time limit (min)</label>
                  <input type="number" className="form-input" placeholder="No limit" value={newQuiz.timeLimitMinutes} onChange={e => setNewQuiz(q => ({ ...q, timeLimitMinutes: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Passing score %</label>
                  <input type="number" className="form-input" value={newQuiz.passingScore} onChange={e => setNewQuiz(q => ({ ...q, passingScore: parseInt(e.target.value) }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Max attempts</label>
                  <input type="number" className="form-input" value={newQuiz.maxAttempts} onChange={e => setNewQuiz(q => ({ ...q, maxAttempts: parseInt(e.target.value) }))} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowAddQuiz(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Adding...' : 'Add Quiz'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseDetailPage;