import React, { useState, useRef } from 'react';
import { imagesAPI, integrationsAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

type ToolTab = 'canva' | 'kahoot' | 'padlet' | 'images';

const ToolsPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<ToolTab>('canva');
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';

  // Canva
  const [canvaForm, setCanvaForm] = useState({ designUrl: '', title: '', courseId: '' });

  // Kahoot
  const [kahootForm, setKahootForm] = useState({ kahootId: '', title: '', courseId: '' });

  // Padlet
  const [padletForm, setPadletForm] = useState({ padletUrl: '', title: '', courseId: '' });

  // Image upload
  const [imgOptions, setImgOptions] = useState({ width: '', height: '', quality: '85' });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setPreviewUrl(URL.createObjectURL(f));
    setUploadResult(null);
  };

  const handleUpload = async () => {
    const f = fileRef.current?.files?.[0];
    if (!f) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('image', f);
    fd.append('context', 'tool_upload');
    if (imgOptions.width) fd.append('width', imgOptions.width);
    if (imgOptions.height) fd.append('height', imgOptions.height);
    fd.append('quality', imgOptions.quality);
    try {
      const res = await imagesAPI.upload(fd);
      setUploadResult(res.data);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Upload failed');
    } finally { setUploading(false); }
  };

  const handleEmbedTool = async (tool: ToolTab) => {
    try {
      if (tool === 'canva') await integrationsAPI.embedCanva(canvaForm);
      else if (tool === 'kahoot') await integrationsAPI.embedKahoot(kahootForm);
      else if (tool === 'padlet') await integrationsAPI.embedPadlet(padletForm);
      alert('Tool embedded successfully!');
    } catch (e: any) {
      alert(e.response?.data?.error || 'Failed to embed tool');
    }
  };

  const tools: { id: ToolTab; label: string; color: string; icon: string }[] = [
    { id: 'canva', label: 'Canva', color: '#7d2ae8', icon: 'C' },
    { id: 'kahoot', label: 'Kahoot', color: '#46178f', icon: 'K' },
    { id: 'padlet', label: 'Padlet', color: '#ff6347', icon: 'P' },
    { id: 'images', label: 'Image Processor', color: '#0f1f3d', icon: '🖼' },
  ];

  return (
    <div>
      <div className="mb-32">
        <h1 style={{ marginBottom: 4 }}>Tools & Media</h1>
        <p className="text-muted">Integrate creative tools and process media for your courses.</p>
      </div>

      {/* Tool Tabs */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 28, flexWrap: 'wrap' }}>
        {tools.map(t => (
          <button key={t.id}
            onClick={() => setActiveTab(t.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px',
              border: `2px solid ${activeTab === t.id ? t.color : 'var(--gray-200)'}`,
              borderRadius: 'var(--radius-lg)', background: activeTab === t.id ? t.color : 'white',
              color: activeTab === t.id ? 'white' : 'var(--gray-600)',
              cursor: 'pointer', fontWeight: 500, fontSize: '0.9rem', transition: 'all 0.2s',
            }}>
            <span style={{
              width: 28, height: 28, borderRadius: 6, background: activeTab === t.id ? 'rgba(255,255,255,0.2)' : t.color,
              color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: typeof t.icon === 'string' && t.icon.length === 1 ? '0.85rem' : '1rem',
              fontWeight: 700, flexShrink: 0,
            }}>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* CANVA */}
      {activeTab === 'canva' && (
        <div className="grid-2">
          <div className="card">
            <h3 className="card-title mb-16">Canva Design</h3>
            <p className="text-muted text-sm mb-24">
              Connect a Canva design to your course lesson or assignment.
              Students can view or edit designs directly from the platform.
            </p>
            <div className="form-group">
              <label className="form-label">Canva Design URL</label>
              <input className="form-input" placeholder="https://www.canva.com/design/…/view"
                value={canvaForm.designUrl} onChange={e => setCanvaForm(f => ({ ...f, designUrl: e.target.value }))} />
              <span className="form-hint">Paste the shareable view link from Canva</span>
            </div>
            <div className="form-group">
              <label className="form-label">Title</label>
              <input className="form-input" placeholder="e.g. Week 3 Infographic"
                value={canvaForm.title} onChange={e => setCanvaForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Course ID (optional)</label>
              <input className="form-input" placeholder="Paste course UUID"
                value={canvaForm.courseId} onChange={e => setCanvaForm(f => ({ ...f, courseId: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-outline" onClick={() => window.open('https://canva.com', '_blank')}>
                Open Canva ↗
              </button>
              {isTeacher && (
                <button className="btn" style={{ background: '#7d2ae8', color: 'white' }} onClick={() => handleEmbedTool('canva')}>
                  Embed in Course
                </button>
              )}
            </div>
          </div>
          <div className="card">
            <h3 className="card-title mb-16">Preview</h3>
            {canvaForm.designUrl ? (
              <iframe src={canvaForm.designUrl} title="Canva Preview" className="tool-embed-frame" style={{ height: 380 }} />
            ) : (
              <div className="empty-state">
                <span style={{ fontSize: 48 }}>🎨</span>
                <p style={{ marginTop: 12 }}>Enter a Canva URL to preview</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* KAHOOT */}
      {activeTab === 'kahoot' && (
        <div className="grid-2">
          <div className="card">
            <h3 className="card-title mb-16">Kahoot Activity</h3>
            <p className="text-muted text-sm mb-24">
              Link a Kahoot quiz to a lesson for interactive class participation.
            </p>
            <div className="form-group">
              <label className="form-label">Kahoot Game PIN / ID</label>
              <input className="form-input" placeholder="e.g. 123456 or challenge ID"
                value={kahootForm.kahootId} onChange={e => setKahootForm(f => ({ ...f, kahootId: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Activity Title</label>
              <input className="form-input" placeholder="e.g. Chapter 5 Review"
                value={kahootForm.title} onChange={e => setKahootForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-outline" onClick={() => window.open('https://kahoot.com', '_blank')}>
                Open Kahoot ↗
              </button>
              {isTeacher && (
                <button className="btn" style={{ background: '#46178f', color: 'white' }} onClick={() => handleEmbedTool('kahoot')}>
                  Add to Course
                </button>
              )}
            </div>
          </div>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
            <div style={{ textAlign: 'center' }}>
              <span style={{ fontSize: 64 }}>🎮</span>
              <h3 style={{ marginTop: 16, marginBottom: 8 }}>Ready to play?</h3>
              <p className="text-muted text-sm" style={{ maxWidth: 280 }}>
                Students join at kahoot.it using the game PIN. Real-time leaderboard and reports available.
              </p>
              <button className="btn btn-outline mt-16" onClick={() => window.open('https://kahoot.it', '_blank')}>
                Join at kahoot.it ↗
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PADLET */}
      {activeTab === 'padlet' && (
        <div className="grid-2">
          <div className="card">
            <h3 className="card-title mb-16">Padlet Board</h3>
            <p className="text-muted text-sm mb-24">
              Embed a collaborative Padlet board for brainstorming, reflection walls, or group work.
            </p>
            <div className="form-group">
              <label className="form-label">Padlet URL</label>
              <input className="form-input" placeholder="https://padlet.com/username/boardname"
                value={padletForm.padletUrl} onChange={e => setPadletForm(f => ({ ...f, padletUrl: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Board Title</label>
              <input className="form-input" placeholder="e.g. Week 2 Reflection Wall"
                value={padletForm.title} onChange={e => setPadletForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-outline" onClick={() => window.open('https://padlet.com', '_blank')}>
                Open Padlet ↗
              </button>
              <button className="btn" style={{ background: '#ff6347', color: 'white' }} onClick={() => handleEmbedTool('padlet')}>
                Embed Board
              </button>
            </div>
          </div>
          <div className="card">
            <h3 className="card-title mb-16">Preview</h3>
            {padletForm.padletUrl ? (
              <iframe src={padletForm.padletUrl} title="Padlet" className="tool-embed-frame" style={{ height: 380 }} />
            ) : (
              <div className="empty-state">
                <span style={{ fontSize: 48 }}>📋</span>
                <p style={{ marginTop: 12 }}>Enter a Padlet URL to embed</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* IMAGE PROCESSOR */}
      {activeTab === 'images' && (
        <div className="grid-2">
          <div className="card">
            <h3 className="card-title mb-16">Upload & Process Image</h3>
            <p className="text-muted text-sm mb-24">
              Upload images for course thumbnails, lesson materials, or submissions.
              Images are automatically optimised using Sharp.
            </p>

            <div
              style={{
                border: '2px dashed var(--gray-200)', borderRadius: 'var(--radius-lg)', padding: 32,
                textAlign: 'center', cursor: 'pointer', marginBottom: 20, background: previewUrl ? 'transparent' : 'var(--gray-50)',
                transition: 'border-color 0.2s'
              }}
              onClick={() => fileRef.current?.click()}
            >
              {previewUrl
                ? <img src={previewUrl} alt="Preview" style={{ maxHeight: 200, maxWidth: '100%', borderRadius: 8, objectFit: 'contain' }} />
                : <>
                    <span style={{ fontSize: 40, display: 'block', marginBottom: 8 }}>🖼</span>
                    <p style={{ margin: 0, fontWeight: 500, color: 'var(--navy)' }}>Click to select image</p>
                    <p className="text-muted text-sm">PNG, JPG, WEBP up to 10MB</p>
                  </>
              }
            </div>
            <input type="file" ref={fileRef} accept="image/*" style={{ display: 'none' }} onChange={handleFileChange} />

            <div className="grid-3" style={{ marginBottom: 16, gap: 10 }}>
              <div>
                <label className="form-label">Max width (px)</label>
                <input className="form-input" type="number" placeholder="1200"
                  value={imgOptions.width} onChange={e => setImgOptions(o => ({ ...o, width: e.target.value }))} />
              </div>
              <div>
                <label className="form-label">Max height (px)</label>
                <input className="form-input" type="number" placeholder="auto"
                  value={imgOptions.height} onChange={e => setImgOptions(o => ({ ...o, height: e.target.value }))} />
              </div>
              <div>
                <label className="form-label">Quality (1-100)</label>
                <input className="form-input" type="number" min={1} max={100}
                  value={imgOptions.quality} onChange={e => setImgOptions(o => ({ ...o, quality: e.target.value }))} />
              </div>
            </div>

            <button className="btn btn-primary btn-block" onClick={handleUpload} disabled={uploading || !previewUrl}>
              {uploading ? 'Processing…' : 'Upload & Process'}
            </button>
          </div>

          <div className="card">
            <h3 className="card-title mb-16">Processing Result</h3>
            {uploadResult ? (
              <div>
                <div style={{ background: 'var(--success-bg)', color: 'var(--success)', padding: '10px 14px', borderRadius: 'var(--radius-md)', marginBottom: 20, fontSize: '0.875rem' }}>
                  ✓ Image processed successfully
                </div>
                {uploadResult.thumbnailUrl && (
                  <img src={uploadResult.thumbnailUrl} alt="Thumbnail" style={{ width: '100%', borderRadius: 8, marginBottom: 16, objectFit: 'cover', maxHeight: 160 }} />
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {[
                    { label: 'Original', url: uploadResult.originalUrl },
                    { label: 'Processed (WebP)', url: uploadResult.processedUrl },
                    { label: 'Thumbnail', url: uploadResult.thumbnailUrl },
                  ].map(item => item.url && (
                    <div key={item.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)' }}>
                      <span style={{ fontSize: '0.82rem', color: 'var(--gray-600)' }}>{item.label}</span>
                      <button className="btn btn-outline btn-sm" onClick={() => navigator.clipboard.writeText(item.url)}>
                        Copy URL
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <span style={{ fontSize: 40 }}>⚙️</span>
                <p style={{ marginTop: 12 }}>Upload an image to see processing results</p>
                <p className="text-muted text-sm">Outputs: original, WebP-optimised, and 300×200 thumbnail</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ToolsPage;
