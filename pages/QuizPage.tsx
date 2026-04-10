import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { quizzesAPI } from '../services/api';

const QuizPage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [current, setCurrent] = useState(0);
  const [timeLeft, setTimeLeft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const startTime = useRef(Date.now());
  const timerRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await quizzesAPI.getById(quizId);
        setQuiz(res.data.quiz);
        setQuestions(res.data.questions);
        if (res.data.quiz.timeLimitMinutes) setTimeLeft(res.data.quiz.timeLimitMinutes * 60);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, [quizId]);

  useEffect(() => {
    if (timeLeft === null || result) return;
    if (timeLeft <= 0) { handleSubmit(); return; }
    timerRef.current = setTimeout(() => setTimeLeft(t => (t ?? 1) - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [timeLeft, result]);

  const handleAnswer = (questionId, value, isMulti = false) => {
    setAnswers(prev => {
      if (isMulti) {
        const cur = prev[questionId] || [];
        return { ...prev, [questionId]: cur.includes(value) ? cur.filter(v => v !== value) : [...cur, value] };
      }
      return { ...prev, [questionId]: value };
    });
  };

  const handleSubmit = async () => {
    if (submitting || result) return;
    setSubmitting(true);
    clearTimeout(timerRef.current);
    const timeTaken = Math.round((Date.now() - startTime.current) / 1000);
    try {
      const res = await quizzesAPI.submit(quizId, answers, timeTaken);
      setResult(res.data);
    } catch (err) {
      alert(err.response?.data?.error || 'Submission failed');
    } finally { setSubmitting(false); }
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60), sec = s % 60;
    return m + ':' + sec.toString().padStart(2, '0');
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!quiz || questions.length === 0) return <div className="empty-state"><h3>Quiz not found</h3></div>;

  if (result) {
    const pct = Math.round(parseFloat(result.percentage));
    const passColor = result.passed ? 'var(--success)' : 'var(--danger)';
    const passBg = result.passed ? 'var(--success-bg)' : 'var(--danger-bg)';
    return (
      <div className="quiz-container">
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>{result.passed ? 'Great job!' : 'Keep going!'}</div>
          <h1 style={{ marginBottom: 8 }}>{result.passed ? 'Passed!' : 'Keep Studying'}</h1>
          <p className="text-muted mb-32">You scored {result.score} out of {result.maxScore} points</p>
          <div style={{ width: 140, height: 140, borderRadius: '50%', background: passBg, border: '6px solid ' + passColor, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px' }}>
            <div>
              <div style={{ fontSize: '2.4rem', fontWeight: 300, color: passColor, lineHeight: 1 }}>{pct}%</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)', marginTop: 2 }}>score</div>
            </div>
          </div>
          <div className="grid-3 mb-32" style={{ maxWidth: 420, margin: '0 auto 32px' }}>
            <div className="stat-card" style={{ textAlign: 'center' }}>
              <div className="stat-label">Score</div>
              <div className="stat-value" style={{ fontSize: '1.4rem' }}><span>{result.score}/{result.maxScore}</span></div>
            </div>
            <div className="stat-card" style={{ textAlign: 'center' }}>
              <div className="stat-label">Passing</div>
              <div className="stat-value" style={{ fontSize: '1.4rem' }}><span>{quiz.passingScore}%</span></div>
            </div>
            <div className="stat-card" style={{ textAlign: 'center' }}>
              <div className="stat-label">Result</div>
              <div className="stat-value" style={{ fontSize: '1.2rem' }}>
                <span className={'badge badge-' + (result.passed ? 'success' : 'danger')}>
                  {result.passed ? 'PASS' : 'FAIL'}
                </span>
              </div>
            </div>
          </div>
          <button className="btn btn-primary btn-lg" onClick={() => navigate(-1)}>Return to Course</button>
        </div>
      </div>
    );
  }

  const q = questions[current];
  const progress = ((current + 1) / questions.length) * 100;
  const answered = answers[q.id];
  const isMulti = q.questionType === 'multi_select';

  return (
    <div className="quiz-container">
      <div className="flex-between mb-24">
        <div>
          <h2 style={{ marginBottom: 2 }}>{quiz.title}</h2>
          <p className="text-muted text-sm">Question {current + 1} of {questions.length}</p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {timeLeft !== null && (
            <div style={{ padding: '8px 16px', background: timeLeft < 60 ? 'var(--danger-bg)' : 'var(--info-bg)', color: timeLeft < 60 ? 'var(--danger)' : 'var(--info)', borderRadius: 'var(--radius-md)', fontWeight: 600, fontSize: '1rem' }}>
              Timer: {formatTime(timeLeft)}
            </div>
          )}
          <button className="btn btn-outline btn-sm" onClick={() => navigate(-1)}>Exit</button>
        </div>
      </div>
      <div className="quiz-progress-bar">
        <div className="quiz-progress-fill" style={{ width: progress + '%' }} />
      </div>
      <div className="question-card">
        <div className="question-text">{q.questionText}</div>
        <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)', marginBottom: 16 }}>
          {q.points} {q.points === 1 ? 'point' : 'points'}{isMulti && ' - Select all that apply'}
        </div>
        {(q.questionType === 'mcq' || q.questionType === 'true_false' || q.questionType === 'multi_select') && q.options && (
          q.options.map((opt, idx) => {
            const isSelected = isMulti ? (answered || []).includes(opt.id) : answered === opt.id;
            return (
              <button key={opt.id} className={'option-btn' + (isSelected ? ' selected' : '')} onClick={() => handleAnswer(q.id, opt.id, isMulti)}>
                <span style={{ marginRight: 10, fontWeight: 600 }}>{String.fromCharCode(65 + idx)}.</span>
                {opt.text}
              </button>
            );
          })
        )}
        {q.questionType === 'short_answer' && (
          <textarea className="form-textarea" placeholder="Write your answer here..." value={answered || ''} onChange={e => handleAnswer(q.id, e.target.value)} />
        )}
      </div>
      <div className="flex-between mt-24">
        <button className="btn btn-outline" disabled={current === 0} onClick={() => setCurrent(c => c - 1)}>Previous</button>
        <div style={{ display: 'flex', gap: 8 }}>
          {questions.map((_, i) => (
            <button key={i} onClick={() => setCurrent(i)} style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid ' + (i === current ? 'var(--navy)' : answers[questions[i].id] ? 'var(--gold)' : 'var(--gray-200)'), background: i === current ? 'var(--navy)' : answers[questions[i].id] ? 'var(--gold-pale)' : 'white', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 500, color: i === current ? 'white' : 'var(--gray-600)' }}>{i + 1}</button>
          ))}
        </div>
        {current < questions.length - 1
          ? <button className="btn btn-primary" onClick={() => setCurrent(c => c + 1)}>Next</button>
          : <button className="btn btn-gold" onClick={handleSubmit} disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Quiz'}</button>
        }
      </div>
    </div>
  );
};

export default QuizPage;
