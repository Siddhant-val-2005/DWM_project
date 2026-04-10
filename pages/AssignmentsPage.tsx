import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { assignmentsAPI, coursesAPI } from '../services/api';
import { Assignment, Course } from '../types';

const AssignmentsPage = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [submitForms, setSubmitForms] = useState<Record<string, { content: string; url: string }>>({});
  const [gradingId, setGradingId] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newAssignment, setNewAssignment] = useState({ title: '', description: '', dueDate: '', maxPoints: 100, submissionType: 'text' });
  const [creating, setCreating] = useState(false);

  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';

  useEffect(() => {
    coursesAPI.getMy().then(r => {
      setCourses(r.data.courses || []);
      if (r.data.courses?.length) setSelectedCourse(r.data.courses[0].id);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedCourse) return;
    assignmentsAPI.getByCourse(selectedCourse).then(r => setAssignments(r.data.assignments || []));
  }, [selectedCourse]);

  const handleSubmit = async (assignmentId: string) => {
    const form = submitForms[assignmentId];
    setSubmitting(assignmentId);
    try {
      await assignmentsAPI.submit(assignmentId, { content: form?.content, externalUrl: form?.url });
      const res = await assignmentsAPI.getByCourse(selectedCourse);
      setAssignments(res.data.assignments || []);
      setSubmitForms(f => ({ ...f, [assignmentId]: { content: '', url: '' } }));
    } catch (e: any) { alert(e.response?.data?.error || 'Submission failed'); }
    finally { setSubmitting(null); }
  };

  const loadSubmissions = async (assignmentId: string) => {
    const res = await assignmentsAPI.getSubmissions(assignmentId);
    setSubmissions(res.data.submissions || []);
    setGradingId(assignmentId);
  };

  const handleGrade = async (subId: string, score: number, feedback: string) => {
    await assignmentsAPI.grade(subId, score, feedback);
    await loadSubmissions(gradingId!);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await assignmentsAPI.create({ ...newAssignment, courseId: selectedCourse });
      setShowCreate(false);
      setNewAssignment({ title: '', description: '', dueDate: '', maxPoints: 100, submissionType: 'text' });
      const res = await assignmentsAPI.getByCourse(selectedCourse);
      setAssignments(res.data.assignments || []);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to create assignment');
    } finally { setCreating(false); }
  };

  const getDueBadge = (dueDate?: string) => {
    if (!dueDate) return null;
    const d = new Date(dueDate), now = new Date();
    const diff = (d.getTime() - now.getTime()) / (1000 * 3600 * 24);
    if (diff < 0) return <span className="badge badge-danger">Overdue</span>;
    if (diff < 2) return <span className="badge badge-warning">Due soon</span>;
    return <span className="badge badge-info">Due {d.toLocaleDateString()}</span>;
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      <div className="flex-between mb-32">
        <div>
          <h1 style={{ marginBottom: 4 }}>Assignments</h1>
          <p className="text-muted">{isTeacher ? 'Manage and grade student submissions' : 'Your pending and completed assignments'}</p>
        </div>
        {isTeacher && selectedCourse && (
          <button className="btn btn-gold" onClick={() => setShowCreate(true)}>
            + New Assignment
          </button>
        )}
      </div>

      <div className="form-group" style={{ maxWidth: 320, marginBottom: 24 }}>
        <label className="form-label">Select course</label>
        <select className="form-select" value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)}>
          {courses.map(c => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
        </select>
      </div>

      {assignments.length === 0
        ? <div className="empty-state"><h3>No assignments yet</h3><p>{isTeacher ? 'Click "+ New Assignment" to create one.' : 'No assignments posted in this course.'}</p></div>
        : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {assignments.map(a => (
              <div key={a.id} className="card">
                <div className="flex-between mb-16">
                  <div>
                    <h3 style={{ marginBottom: 4 }}>{a.title}</h3>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      {getDueBadge(a.dueDate)}
                      <span className="badge badge-info" style={{ textTransform: 'capitalize' }}>{a.submissionType}</span>
                      <span className="text-sm text-muted">{a.maxPoints} pts</span>
                    </div>
                  </div>
                  {isTeacher && (
                    <button className="btn btn-outline btn-sm" onClick={() => loadSubmissions(a.id)}>
                      View submissions {a.submissionCount !== undefined ? `(${a.submissionCount})` : ''}
                    </button>
                  )}
                </div>

                {a.description && <p className="text-muted text-sm mb-16">{a.description}</p>}

                {!isTeacher && (
                  (a as any).submission_status === 'graded'
                    ? <div style={{ background: 'var(--success-bg)', borderRadius: 'var(--radius-md)', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: 'var(--success)', fontWeight: 500 }}>✓ Graded: {a.score}/{a.maxPoints}</span>
                      </div>
                    : (a as any).submission_status === 'submitted'
                      ? <div style={{ background: 'var(--info-bg)', borderRadius: 'var(--radius-md)', padding: '12px 16px', color: 'var(--info)', fontWeight: 500 }}>
                          ✓ Submitted — awaiting grade
                        </div>
                      : (
                        <div style={{ borderTop: '1px solid var(--gray-100)', paddingTop: 16 }}>
                          <p className="text-sm text-muted mb-16">Submit your work:</p>
                          {(a.submissionType === 'text' || a.submissionType === 'file') && (
                            <div className="form-group">
                              <textarea className="form-textarea" placeholder="Write your response here…"
                                value={submitForms[a.id]?.content || ''}
                                onChange={e => setSubmitForms(f => ({ ...f, [a.id]: { ...f[a.id], content: e.target.value } }))}
                              />
                            </div>
                          )}
                          {(a.submissionType === 'url' || a.submissionType === 'canva' || a.submissionType === 'padlet') && (
                            <div className="form-group">
                              <label className="form-label">Link / URL</label>
                              <input className="form-input" placeholder={`Paste your ${a.submissionType} link…`}
                                value={submitForms[a.id]?.url || ''}
                                onChange={e => setSubmitForms(f => ({ ...f, [a.id]: { ...f[a.id], url: e.target.value } }))}
                              />
                            </div>
                          )}
                          <button className="btn btn-primary" onClick={() => handleSubmit(a.id)} disabled={submitting === a.id}>
                            {submitting === a.id ? 'Submitting…' : 'Submit Assignment'}
                          </button>
                        </div>
                      )
                )}
              </div>
            ))}
          </div>
        )
      }

      {/* Grading panel */}
      {gradingId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, overflow: 'auto', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: 40 }}>
          <div className="card" style={{ width: '100%', maxWidth: 700 }}>
            <div className="card-header">
              <h2 className="card-title">Submissions</h2>
              <button className="btn btn-outline btn-sm" onClick={() => setGradingId(null)}>✕ Close</button>
            </div>
            {submissions.length === 0
              ? <div className="empty-state"><p>No submissions yet.</p></div>
              : <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {submissions.map(sub => (
                    <SubmissionRow key={sub.id} sub={sub} onGrade={handleGrade} />
                  ))}
                </div>
            }
          </div>
        </div>
      )}

      {/* Create Assignment Modal */}
      {showCreate && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div className="card" style={{ width: '100%', maxWidth: 520 }}>
            <div className="card-header">
              <h2 className="card-title">Create Assignment</h2>
              <button className="btn btn-outline btn-sm" onClick={() => setShowCreate(false)}>✕</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input className="form-input" value={newAssignment.title} onChange={e => setNewAssignment(a => ({ ...a, title: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" value={newAssignment.description} onChange={e => setNewAssignment(a => ({ ...a, description: e.target.value }))} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Due Date</label>
                  <input type="datetime-local" className="form-input" value={newAssignment.dueDate} onChange={e => setNewAssignment(a => ({ ...a, dueDate: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Max Points</label>
                  <input type="number" className="form-input" value={newAssignment.maxPoints} onChange={e => setNewAssignment(a => ({ ...a, maxPoints: parseInt(e.target.value) }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Submission Type</label>
                <select className="form-select" value={newAssignment.submissionType} onChange={e => setNewAssignment(a => ({ ...a, submissionType: e.target.value }))}>
                  <option value="text">Text</option>
                  <option value="file">File</option>
                  <option value="url">URL / Link</option>
                  <option value="canva">Canva Design</option>
                  <option value="padlet">Padlet Board</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowCreate(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? 'Creating…' : 'Create Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const SubmissionRow = ({ sub, onGrade }: { sub: any; onGrade: (id: string, score: number, feedback: string) => void }) => {
  const [score, setScore] = useState(sub.score?.toString() || '');
  const [feedback, setFeedback] = useState(sub.feedback || '');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    await onGrade(sub.id, parseInt(score), feedback);
    setSaving(false);
  };

  return (
    <div style={{ border: '1px solid var(--gray-100)', borderRadius: 'var(--radius-md)', padding: 16 }}>
      <div className="flex-between mb-8">
        <div>
          <span style={{ fontWeight: 500, color: 'var(--navy)' }}>{sub.student_name}</span>
          <span className="text-muted text-sm" style={{ marginLeft: 10 }}>#{sub.student_number}</span>
        </div>
        <span className={`badge badge-${sub.status === 'graded' ? 'success' : 'warning'}`}>{sub.status}</span>
      </div>
      {sub.content && <p className="text-sm mb-8" style={{ background: 'var(--gray-50)', padding: '10px 14px', borderRadius: 8, color: 'var(--gray-600)' }}>{sub.content}</p>}
      {sub.external_url && <a href={sub.external_url} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm mb-8">View submission ↗</a>}
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
        <div style={{ flex: 1 }}>
          <label className="form-label text-xs">Feedback</label>
          <input className="form-input" placeholder="Feedback for student…" value={feedback} onChange={e => setFeedback(e.target.value)} />
        </div>
        <div style={{ width: 80 }}>
          <label className="form-label text-xs">Score</label>
          <input type="number" className="form-input" placeholder="0" value={score} onChange={e => setScore(e.target.value)} />
        </div>
        <button className="btn btn-primary btn-sm" onClick={save} disabled={saving}>
          {saving ? '…' : 'Save'}
        </button>
      </div>
    </div>
  );
};

export default AssignmentsPage;