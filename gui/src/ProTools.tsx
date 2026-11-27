// VideoSlim Pro additions: Extract Audio, Trim, Social Export, Thumbnail.
import React from 'react';
import { Activity, Scissors, Zap, Video, Image as ImageIcon } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';
import { open, message } from '@tauri-apps/plugin-dialog';

const VIDEO_FILTER = [{ name: 'Videos', extensions: ['mp4', 'mkv', 'avi', 'mov', 'webm'] }];

async function pickVideos(multiple: boolean): Promise<string[]> {
  const selected = await open({ multiple, filters: VIDEO_FILTER });
  if (Array.isArray(selected)) return selected;
  if (typeof selected === 'string') return [selected];
  return [];
}

async function runBatch(files: string[], cmd: string, args: Record<string, unknown>) {
  let ok = 0;
  const errors: string[] = [];
  for (const file of files) {
    try {
      await invoke(cmd, { file, ...args });
      ok++;
    } catch (e) {
      errors.push(`${file.split(/[\\/]/).pop()}: ${String(e)}`);
    }
  }
  const text = `${ok} of ${files.length} finished. Output files are saved next to the originals.` +
    (errors.length ? `\n\nErrors:\n${errors.join('\n')}` : '');
  await message(text, { title: errors.length ? 'Done with errors' : 'Done', kind: errors.length ? 'warning' : 'info' });
}

function Header({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
      <div>
        <h2 style={{ fontSize: '28px', color: '#fff', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
          {icon} {title}
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>{text}</p>
      </div>
    </div>
  );
}

const fieldStyle: React.CSSProperties = { width: '100%', marginBottom: '16px' };
const btnStyle: React.CSSProperties = { width: '100%', padding: '16px', fontSize: '16px', display: 'flex', justifyContent: 'center', gap: '8px' };

export function ExtractAudioTool() {
  const [processing, setProcessing] = React.useState(false);
  const go = async () => {
    const files = await pickVideos(true);
    if (!files.length) return;
    setProcessing(true);
    await runBatch(files, 'extract_audio', {});
    setProcessing(false);
  };
  return (
    <div className="tools-tab" style={{ padding: '32px' }}>
      <Header icon={<Video size={24} />} title="Extract Audio" text="Save the audio track of your videos as MP3 files." />
      <div className="card" style={{ padding: '24px' }}>
        <button className="btn-primary" onClick={go} disabled={processing} style={btnStyle}>
          {processing ? <><Activity size={20} className="spin" /> Extracting...</> : <>Select Videos & Extract MP3</>}
        </button>
      </div>
    </div>
  );
}

export function TrimTool() {
  const [processing, setProcessing] = React.useState(false);
  const [start, setStart] = React.useState('0');
  const [end, setEnd] = React.useState('');
  const go = async () => {
    const files = await pickVideos(false);
    if (!files.length) return;
    setProcessing(true);
    await runBatch(files, 'trim_video', { start, end });
    setProcessing(false);
  };
  return (
    <div className="tools-tab" style={{ padding: '32px' }}>
      <Header icon={<Scissors size={24} />} title="Trim Video" text="Cut a clip by start and end time. Use seconds (90) or HH:MM:SS (00:01:30)." />
      <div className="card" style={{ padding: '24px' }}>
        <label>Start time</label>
        <input style={fieldStyle} value={start} onChange={e => setStart(e.target.value)} placeholder="0" />
        <label>End time (leave empty to keep the rest)</label>
        <input style={fieldStyle} value={end} onChange={e => setEnd(e.target.value)} placeholder="00:01:30" />
        <button className="btn-primary" onClick={go} disabled={processing} style={btnStyle}>
          {processing ? <><Activity size={20} className="spin" /> Trimming...</> : <>Select Video & Trim</>}
        </button>
      </div>
    </div>
  );
}

const PRESETS = [
  { id: 'whatsapp', label: 'WhatsApp (480p, small file)' },
  { id: 'telegram', label: 'Telegram (720p)' },
  { id: 'instagram-reel', label: 'Instagram Reel (1080x1920)' },
  { id: 'youtube-1080', label: 'YouTube (1920x1080)' },
];

export function SocialExportTool() {
  const [processing, setProcessing] = React.useState(false);
  const [preset, setPreset] = React.useState('whatsapp');
  const go = async () => {
    const files = await pickVideos(true);
    if (!files.length) return;
    setProcessing(true);
    await runBatch(files, 'social_export', { preset });
    setProcessing(false);
  };
  return (
    <div className="tools-tab" style={{ padding: '32px' }}>
      <Header icon={<Zap size={24} />} title="Social Presets" text="One click export with the right size and format for each platform." />
      <div className="card" style={{ padding: '24px' }}>
        <label>Preset</label>
        <select style={fieldStyle} value={preset} onChange={e => setPreset(e.target.value)}>
          {PRESETS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <button className="btn-primary" onClick={go} disabled={processing} style={btnStyle}>
          {processing ? <><Activity size={20} className="spin" /> Exporting...</> : <>Select Videos & Export</>}
        </button>
      </div>
    </div>
  );
}

export function ThumbnailTool() {
  const [processing, setProcessing] = React.useState(false);
  const [time, setTime] = React.useState('1');
  const go = async () => {
    const files = await pickVideos(true);
    if (!files.length) return;
    setProcessing(true);
    await runBatch(files, 'extract_thumbnail', { time });
    setProcessing(false);
  };
  return (
    <div className="tools-tab" style={{ padding: '32px' }}>
      <Header icon={<ImageIcon size={24} />} title="Thumbnail Grabber" text="Save a frame from your video as a PNG at the time you choose." />
      <div className="card" style={{ padding: '24px' }}>
        <label>Frame time (seconds or HH:MM:SS)</label>
        <input style={fieldStyle} value={time} onChange={e => setTime(e.target.value)} placeholder="1" />
        <button className="btn-primary" onClick={go} disabled={processing} style={btnStyle}>
          {processing ? <><Activity size={20} className="spin" /> Saving...</> : <>Select Videos & Save Frame</>}
        </button>
      </div>
    </div>
  );
}
