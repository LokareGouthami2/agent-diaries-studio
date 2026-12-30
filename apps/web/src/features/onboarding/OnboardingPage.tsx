import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useStudioStore } from '../../stores/useStudioStore';

const PLATFORM_OPTIONS = ['YouTube', 'YouTube Shorts', 'Instagram Reels', 'Instagram Carousels', 'TikTok'];
const FORMAT_OPTIONS = ['Story-based videos', 'Short-form reels', 'Educational explainers', 'Product demos', 'Behind-the-scenes'];

export function OnboardingPage() {
  const { user, updateProfile } = useStudioStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState(user);

  const toggleItem = (list: string[], value: string) =>
    list.includes(value) ? list.filter((i) => i !== value) : [...list, value];

  const finish = () => {
    updateProfile({ ...draft, onboardingCompleted: true });
    navigate('/');
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 560 }}>
        <div className="row-between">
          <span className="eyebrow">Creator Onboarding · Step {step} of 4</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/')}>
            Skip for now
          </button>
        </div>
        <div className="meter-track">
          <div className="meter-fill" style={{ width: `${(step / 4) * 100}%` }} />
        </div>

        {step === 1 && (
          <div className="col" style={{ gap: 14 }}>
            <h2 style={{ fontSize: 22 }}>Welcome, {draft.displayName}</h2>
            <p className="text-sm text-muted">Customize your studio workspace. You can edit any of these later in Settings.</p>
            <label className="field">
              <span className="field-label">Creator display name</span>
              <input className="input" value={draft.displayName} onChange={(e) => setDraft({ ...draft, displayName: e.target.value })} />
            </label>
            <label className="field">
              <span className="field-label">Niche or main topics</span>
              <input className="input" value={draft.niche} onChange={(e) => setDraft({ ...draft, niche: e.target.value })} />
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="col" style={{ gap: 14 }}>
            <h2 style={{ fontSize: 22 }}>Where do you publish?</h2>
            <div className="row" style={{ flexWrap: 'wrap' }}>
              {PLATFORM_OPTIONS.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`btn btn-sm ${draft.platforms.includes(p) ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setDraft({ ...draft, platforms: toggleItem(draft.platforms, p) })}
                >
                  {p}
                </button>
              ))}
            </div>
            <label className="field mt-2">
              <span className="field-label">Intended audience</span>
              <input className="input" value={draft.audience} onChange={(e) => setDraft({ ...draft, audience: e.target.value })} />
            </label>
          </div>
        )}

        {step === 3 && (
          <div className="col" style={{ gap: 14 }}>
            <h2 style={{ fontSize: 22 }}>Formats &amp; goal</h2>
            <div className="row" style={{ flexWrap: 'wrap' }}>
              {FORMAT_OPTIONS.map((f) => (
                <button
                  key={f}
                  type="button"
                  className={`btn btn-sm ${draft.formats.includes(f) ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setDraft({ ...draft, formats: toggleItem(draft.formats, f) })}
                >
                  {f}
                </button>
              ))}
            </div>
            <div className="grid-2 mt-2">
              <label className="field">
                <span className="field-label">Main goal</span>
                <select className="select" value={draft.goal} onChange={(e) => setDraft({ ...draft, goal: e.target.value })}>
                  <option>Storytelling &amp; consistency</option>
                  <option>Education</option>
                  <option>Community building</option>
                  <option>Brand building</option>
                </select>
              </label>
              <label className="field">
                <span className="field-label">Preferred language</span>
                <input className="input" value={draft.language} onChange={(e) => setDraft({ ...draft, language: e.target.value })} />
              </label>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="col" style={{ gap: 14 }}>
            <h2 style={{ fontSize: 22 }}>Brand tone &amp; colors</h2>
            <label className="field">
              <span className="field-label">Brand voice / tone</span>
              <input className="input" value={draft.tone} onChange={(e) => setDraft({ ...draft, tone: e.target.value })} />
            </label>
            <div className="grid-2">
              <label className="field">
                <span className="field-label">Primary accent</span>
                <div className="row">
                  <input type="color" value={draft.brandPrimary} onChange={(e) => setDraft({ ...draft, brandPrimary: e.target.value })} />
                  <span className="mono text-xs">{draft.brandPrimary}</span>
                </div>
              </label>
              <label className="field">
                <span className="field-label">Secondary accent</span>
                <div className="row">
                  <input type="color" value={draft.brandAccent} onChange={(e) => setDraft({ ...draft, brandAccent: e.target.value })} />
                  <span className="mono text-xs">{draft.brandAccent}</span>
                </div>
              </label>
            </div>
          </div>
        )}

        <div className="row-between mt-2">
          <button type="button" className="btn btn-secondary" disabled={step === 1} onClick={() => setStep((s) => s - 1)}>
            <ArrowLeft size={14} /> Back
          </button>
          {step < 4 ? (
            <button type="button" className="btn btn-primary" onClick={() => setStep((s) => s + 1)}>
              Continue <ArrowRight size={14} />
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={finish}>
              <Check size={14} /> Finish Setup
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
