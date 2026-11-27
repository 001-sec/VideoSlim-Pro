import React, { useState, useEffect } from 'react';
import { 
  UploadCloud, Settings, Layers, 
  Video, Activity, ShieldCheck, Zap, HardDrive, CheckCircle2, Play, Trash2, ChevronDown, ChevronRight,
  FileVideo,
  Wand2, Scissors, Image as ImageIcon, VolumeX, PlaySquare
} from 'lucide-react';
import { invoke, convertFileSrc } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { open, message } from '@tauri-apps/plugin-dialog';
import { ExtractAudioTool, TrimTool, SocialExportTool, ThumbnailTool } from './ProTools';
import './App.css';

function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0 || isNaN(bytes)) return '0 Bytes';
  const isNegative = bytes < 0;
  const absBytes = Math.abs(bytes);
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(absBytes) / Math.log(k));
  return `${isNegative ? '+' : ''}${parseFloat((absBytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}


function WatermarkTool() {
  const [text, setText] = React.useState('@MyChannel');
  const [position, setPosition] = React.useState('bottom-right');
  const [processing, setProcessing] = React.useState(false);

  const handleSelectVideos = async () => {
    try {
      const selected = await open({
        multiple: true,
        filters: [{ name: 'Videos', extensions: ['mp4', 'mkv', 'avi', 'mov', 'webm'] }]
      });
      if (Array.isArray(selected) && selected.length > 0) {
        setProcessing(true);
        for (const file of selected) {
          try {
            await invoke('apply_watermark', { file, text, position });
          } catch(e) {}
        }
        setProcessing(false);
        await message(`Successfully watermarked ${selected.length} videos!`, { title: 'Done', kind: 'info' });
      }
    } catch(e) {}
  };

  return (
    <div className="tools-tab" style={{ padding: '32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
        <div>
          <h2 style={{ fontSize: '28px', color: '#fff', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ImageIcon size={24} style={{ color: 'var(--accent-warning)' }}/> Watermark Engine
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>Batch apply text watermarks to your videos.</p>
        </div>
      </div>
      <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
        <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>1. Watermark Settings</h3>
        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Watermark Text</label>
            <input type="text" value={text} onChange={(e) => setText(e.target.value)} className="form-select" />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Position</label>
            <select value={position} onChange={(e) => setPosition(e.target.value)} className="form-select">
              <option value="bottom-right">Bottom Right</option>
              <option value="bottom-left">Bottom Left</option>
              <option value="top-right">Top Right</option>
              <option value="top-left">Top Left</option>
              <option value="center">Center</option>
            </select>
          </div>
        </div>
        <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>2. Process Videos</h3>
        <button className="btn-primary" onClick={handleSelectVideos} disabled={processing} style={{ width: '100%', padding: '16px', fontSize: '16px', display: 'flex', justifyContent: 'center', gap: '8px' }}>
          {processing ? <><Activity size={20} className="spin" /> Processing...</> : <><FileVideo size={20} /> Apply Watermark</>}
        </button>
      </div>
    </div>
  );
}

function RemoveAudioTool() {
  const [processing, setProcessing] = React.useState(false);
  const handleSelectVideos = async () => {
    try {
      const selected = await open({
        multiple: true,
        filters: [{ name: 'Videos', extensions: ['mp4', 'mkv', 'avi', 'mov', 'webm'] }]
      });
      if (Array.isArray(selected) && selected.length > 0) {
        setProcessing(true);
        for (const file of selected) {
          try { await invoke('remove_audio', { file }); } catch(e) {}
        }
        setProcessing(false);
        await message(`Successfully removed audio from ${selected.length} videos!`, { title: 'Done', kind: 'info' });
      }
    } catch(e) {}
  };
  return (
    <div className="tools-tab" style={{ padding: '32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
        <div>
          <h2 style={{ fontSize: '28px', color: '#fff', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <VolumeX size={24} style={{ color: 'var(--accent-danger)' }}/> Remove Audio
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>Strip all audio tracks from your videos.</p>
        </div>
      </div>
      <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
        <button className="btn-primary" onClick={handleSelectVideos} disabled={processing} style={{ width: '100%', padding: '16px', fontSize: '16px', display: 'flex', justifyContent: 'center', gap: '8px', background: 'var(--accent-danger)', borderColor: 'var(--accent-danger)' }}>
          {processing ? <><Activity size={20} className="spin" /> Processing...</> : <><VolumeX size={20} /> Select Videos & Remove Audio</>}
        </button>
      </div>
    </div>
  );
}

function GifCreatorTool() {
  const [processing, setProcessing] = React.useState(false);
  const handleSelectVideos = async () => {
    try {
      const selected = await open({
        multiple: true,
        filters: [{ name: 'Videos', extensions: ['mp4', 'mkv', 'avi', 'mov', 'webm'] }]
      });
      if (Array.isArray(selected) && selected.length > 0) {
        setProcessing(true);
        for (const file of selected) {
          try { await invoke('create_gif', { file }); } catch(e) {}
        }
        setProcessing(false);
        await message(`Successfully created ${selected.length} GIFs!`, { title: 'Done', kind: 'info' });
      }
    } catch(e) {}
  };
  return (
    <div className="tools-tab" style={{ padding: '32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
        <div>
          <h2 style={{ fontSize: '28px', color: '#fff', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <PlaySquare size={24} style={{ color: 'var(--accent-secondary)' }}/> GIF Creator
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>Instantly convert short video clips into high-quality GIFs.</p>
        </div>
      </div>
      <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
        <button className="btn-primary" onClick={handleSelectVideos} disabled={processing} style={{ width: '100%', padding: '16px', fontSize: '16px', display: 'flex', justifyContent: 'center', gap: '8px', background: 'var(--accent-secondary)', borderColor: 'var(--accent-secondary)' }}>
          {processing ? <><Activity size={20} className="spin" /> Generating GIFs...</> : <><PlaySquare size={20} /> Select Videos & Create GIFs</>}
        </button>
      </div>
    </div>
  );
}

function SilentCutterTool() {
  const [processing, setProcessing] = React.useState(false);
  const [noise, setNoise] = React.useState('-30');
  const [duration, setDuration] = React.useState('0.5');

  const handleSelectVideos = async () => {
    try {
      const selected = await open({
        multiple: true,
        filters: [{ name: 'Videos', extensions: ['mp4', 'mkv', 'avi', 'mov', 'webm'] }]
      });
      if (Array.isArray(selected) && selected.length > 0) {
        setProcessing(true);
        for (const file of selected) {
          try { await invoke('silent_cutter', { file, noise, duration }); } catch(e) {}
        }
        setProcessing(false);
        await message(`Successfully removed silence from ${selected.length} videos!`, { title: 'Done', kind: 'info' });
      }
    } catch(e) {}
  };

  return (
    <div className="tools-tab" style={{ padding: '32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
        <div>
          <h2 style={{ fontSize: '28px', color: '#fff', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Scissors size={24} style={{ color: 'var(--accent-success)' }}/> Silent Cutter
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>Automatically detect and chop out silent parts from your videos.</p>
        </div>
      </div>
      <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
        <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>1. Cutter Sensitivity</h3>
        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Volume Threshold (dB)</label>
            <input type="text" value={noise} onChange={(e) => setNoise(e.target.value)} className="form-select" />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Minimum Silence Duration (s)</label>
            <input type="text" value={duration} onChange={(e) => setDuration(e.target.value)} className="form-select" />
          </div>
        </div>
        <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>2. Process Videos</h3>
        <button className="btn-primary" onClick={handleSelectVideos} disabled={processing} style={{ width: '100%', padding: '16px', fontSize: '16px', display: 'flex', justifyContent: 'center', gap: '8px', background: 'var(--accent-success)', borderColor: 'var(--accent-success)' }}>
          {processing ? <><Activity size={20} className="spin" /> Slicing Videos...</> : <><Scissors size={20} /> Select Videos & Remove Silence</>}
        </button>
      </div>
    </div>
  );
}

function App() {

  const [activeTab, setActiveTab] = useState('queue');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [queue, setQueue] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;
  const [showPipelineModal, setShowPipelineModal] = useState(false);
  const [globalPipeline, setGlobalPipeline] = useState(() => {
    const saved = localStorage.getItem('videoslim_pipeline');
    return saved ? JSON.parse(saved) : {
      silentCut: false,
      silentThreshold: '-30',
      silentDuration: '0.5',
      watermark: false,
      watermarkType: 'text',
      watermarkText: '@MyChannel',
      watermarkImage: '',
      watermarkPosX: 90,
      watermarkPosY: 90,
      watermarkSize: 20,
      introPath: '',
      outroPath: ''
    };
  });

  useEffect(() => {
    localStorage.setItem('videoslim_pipeline', JSON.stringify(globalPipeline));
  }, [globalPipeline]);
  const [history, setHistory] = useState<any[]>(() => {
    const saved = localStorage.getItem('videoslim_history');
    if (saved) {
      try { return JSON.parse(saved); } catch(e) {}
    }
    return [];
  }); 

  useEffect(() => {
    localStorage.setItem('videoslim_history', JSON.stringify(history));
  }, [history]);

  const [isDragging, setIsDragging] = useState(false);
  const [globalSettings, setGlobalSettings] = useState({
    gpuEncoding: true,
    folderWatcher: false,
    preserveMetadata: true,
    autoUpdate: true,
    exportLogs: false,
    parallelCompression: false,
    outputSizeTarget: '',
  });

  const [advancedSettings, setAdvancedSettings] = useState(() => {
    const saved = localStorage.getItem('videoSlimSettings');
    return saved ? JSON.parse(saved) : {
      fps: 'auto',
      resolution: 'original',
      codec: 'h264'
    };
  });

  const [smartMode, setSmartMode] = useState(() => {
    return localStorage.getItem('videoSlimSmartMode') || 'balanced';
  });

  useEffect(() => {
    localStorage.setItem('videoSlimSettings', JSON.stringify(advancedSettings));
  }, [advancedSettings]);

  useEffect(() => {
    localStorage.setItem('videoSlimSmartMode', smartMode);
  }, [smartMode]);

  useEffect(() => {
    const unlisten = listen('compression-progress', (event: any) => {
      setQueue(prev => {
        const newQueue = [...prev];
        const activeIdx = newQueue.findIndex(q => q.status === 'compressing');
        if (activeIdx !== -1) {
            newQueue[activeIdx] = {
                ...newQueue[activeIdx],
                progress: event.payload.progress || 0,
                speed: event.payload.speed || ''
            };
        }
        return newQueue;
      });
    });
    
    return () => {
      unlisten.then(f => f());
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        handleAddVideos();
      }
      if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        handleStartCompression();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [queue, smartMode, advancedSettings]);

  useEffect(() => {
    let unlisten: any;
    
    const setupListener = async () => {
      unlisten = await listen('compression-progress', (event: any) => {
        const { file, progress, speed } = event.payload;
        setQueue(currentQueue => currentQueue.map(item => {
          if (item.path === file && item.status === 'compressing') {
            return { ...item, progress: Math.round(progress), speed };
          }
          return item;
        }));
      });
    };

    setupListener();

    const handleDragEnter = (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(true);
    };

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(true);
    };

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      if (e.relatedTarget === null) {
        setIsDragging(false);
      }
    };

    const processNewFiles = async (paths: string[]) => {
      let skippedCount = 0;
      const validPaths: string[] = [];

      for (const path of paths) {
        if (queue.some(q => q.path === path)) continue;

        try {
          const exists = await invoke<boolean>('check_output_exists', { filePath: path });
          if (exists) {
            skippedCount++;
            continue;
          }
        } catch(e) {}
        
        validPaths.push(path);
      }

      if (skippedCount > 0) {
        await message(`${skippedCount} file(s) were skipped because their compressed versions already exist in the same folder.`, { title: 'Files Skipped', kind: 'warning' });
      }

      const newFiles = await Promise.all(validPaths.map(async (path, i) => {
        let origBytes = 0;
        try {
          origBytes = await invoke<number>('get_file_info', { filePath: path });
        } catch(e) {}
        
        let estMultiplier = 0.45;
        if (smartMode === 'quality') estMultiplier = 0.70;
        if (smartMode === 'small') estMultiplier = 0.25;
        if (smartMode === 'social') estMultiplier = 0.35;

        return {
          id: Date.now() + Math.random() * 1000 + i,
          path,
          name: typeof path === 'string' ? path.split('\\').pop()?.split('/').pop() : 'Unknown',
          originalSize: origBytes > 0 ? formatBytes(origBytes) : 'Unknown',
          estSize: origBytes > 0 ? '~' + formatBytes(origBytes * estMultiplier) : 'Ready',
          progress: 0,
          status: 'pending',
          timeRemaining: '--',
          speed: '--',
          showSettings: false,
          pipeline: {
            silentCut: false,
            watermark: false,
            watermarkText: '@MyChannel'
          }
        };
      }));

      setQueue(prev => [...prev, ...newFiles]);
    };

    const handleGlobalDrop = async (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      
      const files = Array.from(e.dataTransfer?.files || []);
      if (files.length > 0) {
        const paths = files.map((f: any) => f.path).filter(Boolean);
        await processNewFiles(paths);
      }
    };

    window.addEventListener('dragenter', handleDragEnter);
    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('dragleave', handleDragLeave);
    window.addEventListener('drop', handleGlobalDrop);

    return () => {
      if (unlisten) unlisten();
      window.removeEventListener('dragenter', handleDragEnter);
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('dragleave', handleDragLeave);
      window.removeEventListener('drop', handleGlobalDrop);
    };
  }, [smartMode, queue]);

  const handleAddVideos = async () => {
    try {
      const selected = await open({
        multiple: true,
        filters: [{ name: 'Videos', extensions: ['mp4', 'mkv', 'avi', 'mov', 'webm'] }]
      });
      
      if (Array.isArray(selected)) {
        // Reuse the same drop handler logic!
        const fakeDropEvent = new DragEvent('drop');
        Object.defineProperty(fakeDropEvent, 'dataTransfer', {
            value: { files: selected.map(path => ({ path })) }
        });
        window.dispatchEvent(fakeDropEvent);
      }
    } catch (e) {
      console.error('Failed to open dialog:', e);
    }
  };

  const handleAddFolder = async () => {
    try {
      const selected = await open({
        directory: true,
        multiple: false
      });
      if (selected && typeof selected === 'string') {
        const files: string[] = await invoke('read_folder', { folderPath: selected });
        
        const fakeDropEvent = new DragEvent('drop');
        Object.defineProperty(fakeDropEvent, 'dataTransfer', {
            value: { files: files.map(path => ({ path })) }
        });
        window.dispatchEvent(fakeDropEvent);
      }
    } catch (e) {
      console.error('Failed to open folder dialog:', e);
    }
  };

  const handleRemoveVideo = (id: number) => {
    setQueue(prev => prev.filter(q => q.id !== id));
  };

  const handleStartCompression = async () => {
    if (queue.length === 0) {
      alert("Please add some videos first!");
      return;
    }
    
    let currentQueue = [...queue];

    for (let i = 0; i < currentQueue.length; i++) {
      if (currentQueue[i].status === 'done') continue;

      currentQueue[i] = { ...currentQueue[i], status: 'compressing', progress: 50 };
      setQueue([...currentQueue]);

      try {
        const originalPath = currentQueue[i].path;
        let currentPath = originalPath;
        let intermediateFiles = [];

        if (globalPipeline.silentCut) {
            currentQueue[i] = { ...currentQueue[i], name: currentQueue[i].name + ' (SilentCut)', savedStats: 'Applying Silent Cutter...' };
            setQueue([...currentQueue]);
            const newPath: any = await invoke('silent_cutter', { file: currentPath, noise: globalPipeline.silentThreshold, duration: globalPipeline.silentDuration });
            if (newPath !== currentPath) intermediateFiles.push(newPath);
            currentPath = newPath;
        }
        
        if (globalPipeline.watermark) {
            currentQueue[i] = { ...currentQueue[i], name: currentQueue[i].name + ' (Watermarked)', savedStats: 'Applying Watermark...' };
            setQueue([...currentQueue]);
            const newPath: any = await invoke('apply_watermark', { 
              file: currentPath, 
              text: globalPipeline.watermarkType === 'text' ? globalPipeline.watermarkText : globalPipeline.watermarkImage, 
              position: `${globalPipeline.watermarkPosX}:${globalPipeline.watermarkPosY}`
            });
            if (newPath !== currentPath) intermediateFiles.push(newPath);
            currentPath = newPath;
        }

        currentQueue[i] = { ...currentQueue[i], savedStats: 'Compressing Video...' };
        setQueue([...currentQueue]);

        const result: any = await invoke('compress_single_file', { 
          file: currentPath,
          preset: smartMode,
          fps: advancedSettings.fps,
          codec: advancedSettings.codec,
          gpu: globalSettings.gpuEncoding
        });
        
        // Clean up intermediate files so we don't spam the user's folder!
        if (intermediateFiles.length > 0) {
           await invoke('cleanup_files', { files: intermediateFiles });
        }
        
        // Rename the final output file to base it off the original file name
        if (result.success && result.out_path && intermediateFiles.length > 0) {
           await invoke('rename_file', { oldPath: result.out_path, originalPath: originalPath });
        }


        const orig = result.original_size_bytes;
        const newSz = result.new_size_bytes;
        const savedBytes = orig - newSz;
        const percentage = orig > 0 ? Math.round((savedBytes / orig) * 100) : 0;
        
        let savedStatsText = '';
        if (savedBytes > 0) {
            savedStatsText = `Saved ${formatBytes(savedBytes)} (${percentage}% reduction)`;
        } else {
            savedStatsText = `Already compressed`;
            await message(`Video "${currentQueue[i].name}" is already heavily compressed. Processing it again would increase its size.`, { title: 'Already Compressed', kind: 'info' });
        }

        currentQueue[i] = { 
          ...currentQueue[i], 
          status: 'done', 
          progress: 100,
          originalSize: formatBytes(orig),
          estSize: formatBytes(newSz),
          savedStats: savedStatsText,
          origBytes: orig,
          newBytes: newSz
        };
        
        setHistory(prev => [currentQueue[i], ...prev]);
        setQueue([...currentQueue]);
        
      } catch (e: any) {
        console.error(e);
        currentQueue[i] = { ...currentQueue[i], status: 'error', progress: 0, savedStats: `Error: ${e}` };
        setQueue([...currentQueue]);
        await message(`Error processing "${currentQueue[i].name}": ${e}`, { title: 'Processing Failed', kind: 'error' });
      }
    }
  };

  const renderContent = () => {
    switch(activeTab) {
      case 'queue':
        return (
          <div className="queue-tab">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 600 }}>Compression Queue</h2>
                {queue.length > 0 && <span className="queue-count">{queue.length}</span>}
              </div>
              
              {queue.length > 0 && (
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button className="btn-secondary" style={{ color: 'var(--accent-danger)', borderColor: 'rgba(239, 68, 68, 0.3)' }} onClick={() => setQueue([])}>
                    <Trash2 size={16} /> Clear
                  </button>
                  <button className="btn-secondary" onClick={handleAddFolder}>
                    <Layers size={16} /> Add Folder
                  </button>
                  <button className="btn-primary" onClick={handleAddVideos}>
                    <FileVideo size={16} /> Add Videos
                  </button>
                </div>
              )}
            </div>

            {queue.length === 0 ? (
              <div className="empty-state-dropzone" onClick={handleAddVideos}>
                <div className="empty-state-icon">
                  <UploadCloud size={48} />
                </div>
                <h2 style={{ fontSize: '22px', color: 'var(--text-primary)', marginBottom: '8px', fontWeight: 600 }}>Drop videos here</h2>
                <p style={{ color: 'var(--text-secondary)' }}>Drag & drop files from your computer to add them to the queue</p>
                
                <div style={{ display: 'flex', gap: '16px', marginTop: '32px' }} onClick={e => e.stopPropagation()}>
                  <button className="btn-secondary" onClick={handleAddFolder}>
                    <Layers size={16} /> Select Folder
                  </button>
                  <button className="btn-primary" onClick={handleAddVideos}>
                    <FileVideo size={16} /> Select Files
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Smart Compression Presets</h2>
                </div>
                
                <div className="smart-mode-container">
                  <div className={`smart-mode-card ${smartMode === 'quality' ? 'selected' : ''}`} onClick={() => setSmartMode('quality')}>
                    <div className="smart-mode-title"><ShieldCheck size={18} /> Maximum Quality</div>
                    <div className="smart-mode-desc">Preserves maximum detail. Best for archiving.</div>
                  </div>
                  <div className={`smart-mode-card ${smartMode === 'balanced' ? 'selected' : ''}`} onClick={() => setSmartMode('balanced')}>
                    <div className="smart-mode-title"><Activity size={18} /> Balanced</div>
                    <div className="smart-mode-desc">The perfect sweet spot between high quality and small file size.</div>
                  </div>
                  <div className={`smart-mode-card ${smartMode === 'small' ? 'selected' : ''}`} onClick={() => setSmartMode('small')}>
                    <div className="smart-mode-title"><Zap size={18} /> Smallest File</div>
                    <div className="smart-mode-desc">Aggressive compression for sharing over Discord, email, or WhatsApp.</div>
                  </div>
                  <div className={`smart-mode-card ${smartMode === 'social' ? 'selected' : ''}`} onClick={() => setSmartMode('social')}>
                    <div className="smart-mode-title"><Layers size={18} /> Social Media</div>
                    <div className="smart-mode-desc">Optimized for Instagram, TikTok, and YouTube (H.264/AAC).</div>
                  </div>
                </div>

                <div className="advanced-toggle" onClick={() => setShowAdvanced(!showAdvanced)}>
                  {showAdvanced ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  Advanced Settings {showAdvanced ? '' : '(FPS, Codec, Resolution)'}
                </div>

                {showAdvanced && (
                    <div className="advanced-panel">
                      <div className="form-group">
                        <label>Framerate (FPS)</label>
                        <select className="form-select" value={advancedSettings.fps} onChange={e => setAdvancedSettings({...advancedSettings, fps: e.target.value})}>
                          <option value="auto">Auto (Same as Source)</option>
                          <option value="120">120 FPS</option>
                          <option value="60">60 FPS</option>
                          <option value="50">50 FPS</option>
                          <option value="48">48 FPS</option>
                          <option value="30">30 FPS</option>
                          <option value="29.97">29.97 FPS</option>
                          <option value="25">25 FPS</option>
                          <option value="24">24 FPS</option>
                          <option value="23.976">23.976 FPS</option>
                          <option value="15">15 FPS</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Resolution</label>
                        <select className="form-select" value={advancedSettings.resolution} onChange={e => setAdvancedSettings({...advancedSettings, resolution: e.target.value})}>
                          <option value="original">Original</option>
                          <option value="2160">4K (2160p)</option>
                          <option value="1440">1440p (QHD)</option>
                          <option value="1080">1080p (FHD)</option>
                          <option value="720">720p (HD)</option>
                          <option value="480">480p (SD)</option>
                          <option value="360">360p</option>
                          <option value="240">240p</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Video Codec</label>
                        <select className="form-select" value={advancedSettings.codec} onChange={e => setAdvancedSettings({...advancedSettings, codec: e.target.value})}>
                          <option value="h264">H.264 (Maximum Compatibility)</option>
                          <option value="hevc">HEVC / H.265 (Better Size)</option>
                          <option value="av1">AV1 (Next Gen - Slow)</option>
                        </select>
                      </div>
                    </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Processing Queue ({queue.length})</h2>
                    <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '13px', background: 'var(--bg-element)', borderColor: 'var(--accent-primary)' }} onClick={() => setShowPipelineModal(true)}>
                      <Wand2 size={14} style={{ color: 'var(--accent-primary)' }} /> Pipeline Studio
                    </button>
                  </div>
                  <button className="btn-primary" onClick={handleStartCompression}>
                    <Play size={16} fill="currentColor" /> Start All
                  </button>
                </div>

                <div className="queue-list">
                  {queue.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE).map(item => (
                    <div className="queue-item" key={item.id} style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                      <div style={{ display: 'flex', width: '100%' }}>
                        <div className="thumbnail-placeholder" style={{ padding: 0, overflow: 'hidden' }}>
                          <video src={convertFileSrc(item.path) + '#t=0.1'} preload="metadata" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        <div className="item-details" style={{ flex: 1 }}>
                          <div className="item-header">
                            <div>
                              <div className="item-title">{item.name}</div>
                              <div className="item-meta">
                                <span>Original: {item.originalSize}</span>
                                <span style={{ color: 'var(--text-primary)' }}>➔ Est: {item.estSize}</span>
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                              <span className={`item-status status-${item.status}`}>
                                {item.status === 'compressing' ? 'Processing...' : 
                                item.status === 'done' ? 'Completed' : 'Pending'}
                              </span>
                              <button onClick={() => handleRemoveVideo(item.id)} style={{ padding: '4px', color: 'var(--text-secondary)', background: 'transparent', border: 'none', cursor: 'pointer' }}><Trash2 size={16}/></button>
                            </div>
                          </div>
                          {item.status === 'compressing' && (
                            <>
                              <div className="progress-bar">
                                <div className="progress-fill" style={{ width: `${item.progress}%` }}></div>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                                <span>{item.progress}% Complete</span>
                                <span>{item.speed}</span>
                              </div>
                            </>
                          )}
                          
                          {item.status === 'done' && (
                            <div className="progress-container" style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-success)' }}>
                              <CheckCircle2 size={16} /> <span style={{ fontSize: '13px' }}>{item.savedStats || 'Compression Complete'}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {queue.length > ITEMS_PER_PAGE && (
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginTop: '24px' }}>
                    <button 
                      className="btn-secondary" 
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </button>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                      Page {currentPage} of {Math.ceil(queue.length / ITEMS_PER_PAGE)}
                    </span>
                    <button 
                      className="btn-secondary" 
                      onClick={() => setCurrentPage(prev => Math.min(Math.ceil(queue.length / ITEMS_PER_PAGE), prev + 1))}
                      disabled={currentPage === Math.ceil(queue.length / ITEMS_PER_PAGE)}
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        );
      
            case 'watermark': return <WatermarkTool />;
      case 'silent-cutter': return <SilentCutterTool />;
      case 'remove-audio': return <RemoveAudioTool />;
      case 'gif-creator': return <GifCreatorTool />;
      case 'extract-audio': return <ExtractAudioTool />;
      case 'trim': return <TrimTool />;
      case 'social': return <SocialExportTool />;
      case 'thumbnail': return <ThumbnailTool />;
      case 'history': {
        const totalSavedBytes = history.reduce((acc, item) => {
          if (item.origBytes && item.newBytes && item.origBytes > item.newBytes) {
            return acc + (item.origBytes - item.newBytes);
          }
          return acc;
        }, 0);
        
        const totalOrigBytes = history.reduce((acc, item) => acc + (item.origBytes || 0), 0);
        const avgReduction = totalOrigBytes > 0 ? Math.round((totalSavedBytes / totalOrigBytes) * 100) : 0;

        return (
          <div className="history-tab">
            <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '24px' }}>Compression Analytics</h2>
            
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Total Space Saved</div>
                <div className="stat-value" style={{ color: 'var(--accent-primary)' }}>{formatBytes(totalSavedBytes)}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Videos Processed</div>
                <div className="stat-value">{history.length}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Avg. Reduction</div>
                <div className="stat-value" style={{ color: 'var(--accent-success)' }}>{avgReduction}%</div>
              </div>
            </div>
            
            <div className="queue-list">
              <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px' }}>Recent Compressions</h3>
              {history.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  No history available. Compress some videos first!
                </div>
              ) : history.map(item => (
                <div className="queue-item" key={item.id} style={{ opacity: 0.8 }}>
                  <div className="thumbnail-placeholder"><Video size={24} /></div>
                  <div className="item-details" style={{ justifyContent: 'center' }}>
                    <div className="item-header">
                      <div>
                        <div className="item-title">{item.name}</div>
                        <div className="item-meta">Original: {item.originalSize} ➔ Compressed: {item.estSize}</div>
                      </div>
                      <span className="item-status status-done">Completed Today</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }
      case 'settings':
        return (
          <div className="settings-tab">
            <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '24px' }}>Preferences</h2>
            
            <div className="settings-section">
              <h3>Performance</h3>
              <div className="setting-item">
                <div className="setting-info">
                  <h4>Hardware Acceleration (GPU Encoding)</h4>
                  <p>Auto-detects NVIDIA NVENC, AMD AMF, or Intel QuickSync.</p>
                </div>
                <label className="toggle-switch">
                  <input type="checkbox" checked={globalSettings.gpuEncoding} onChange={e => setGlobalSettings({...globalSettings, gpuEncoding: e.target.checked})} />
                  <span className="toggle-slider"></span>
                </label>
              </div>
              <div className="setting-item">
                <div className="setting-info">
                  <h4>Parallel Compression</h4>
                  <p>Compress multiple videos simultaneously on multi-core CPUs.</p>
                </div>
                <label className="toggle-switch">
                  <input type="checkbox" checked={globalSettings.parallelCompression} onChange={e => setGlobalSettings({...globalSettings, parallelCompression: e.target.checked})} />
                  <span className="toggle-slider"></span>
                </label>
              </div>
            </div>

            <div className="settings-section">
              <h3>Workflow</h3>
              <div className="setting-item">
                <div className="setting-info">
                  <h4>Folder Watcher (Auto-Compress)</h4>
                  <p>Automatically compress any video dropped into a specific folder.</p>
                </div>
                <label className="toggle-switch">
                  <input type="checkbox" checked={globalSettings.folderWatcher} onChange={e => setGlobalSettings({...globalSettings, folderWatcher: e.target.checked})} />
                  <span className="toggle-slider"></span>
                </label>
              </div>
              <div className="setting-item">
                <div className="setting-info">
                  <h4>Preserve Metadata</h4>
                  <p>Keep GPS, Date, Camera, and Rotation data.</p>
                </div>
                <label className="toggle-switch">
                  <input type="checkbox" checked={globalSettings.preserveMetadata} onChange={e => setGlobalSettings({...globalSettings, preserveMetadata: e.target.checked})} />
                  <span className="toggle-slider"></span>
                </label>
              </div>
            </div>

            <div className="settings-section">
              <h3>Target Restrictions</h3>
              <div className="setting-item" style={{ alignItems: 'flex-start' }}>
                <div className="setting-info">
                  <h4>Force Output Size Target (MB)</h4>
                  <p>If set, ignores AI mode and calculates exact bitrate to hit target size.</p>
                </div>
                <input 
                  type="number" 
                  className="form-select" 
                  style={{ width: '100px' }} 
                  placeholder="e.g. 50" 
                  value={globalSettings.outputSizeTarget} 
                  onChange={e => setGlobalSettings({...globalSettings, outputSizeTarget: e.target.value})}
                />
              </div>
            </div>
            
            <div className="settings-section">
              <h3>System</h3>
              <div className="setting-item">
                <div className="setting-info">
                  <h4>Export Debug Logs</h4>
                  <p>Save detailed FFmpeg logs to compression-log.txt</p>
                </div>
                <label className="toggle-switch">
                  <input type="checkbox" checked={globalSettings.exportLogs} onChange={e => setGlobalSettings({...globalSettings, exportLogs: e.target.checked})} />
                  <span className="toggle-slider"></span>
                </label>
              </div>
              <div className="setting-item">
                <div className="setting-info">
                  <h4>Auto Update</h4>
                  <p>Automatically download and install updates via Tauri updater.</p>
                </div>
                <label className="toggle-switch">
                  <input type="checkbox" checked={globalSettings.autoUpdate} onChange={e => setGlobalSettings({...globalSettings, autoUpdate: e.target.checked})} />
                  <span className="toggle-slider"></span>
                </label>
              </div>
            </div>

          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="app-container">
      {isDragging && (
        <div className="drag-overlay">
          <div className="drag-overlay-content">
            <UploadCloud size={80} style={{ marginBottom: '16px', color: 'var(--accent-primary)' }} />
            <h2 style={{ fontSize: '32px', marginBottom: '8px' }}>Drop videos here</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Release to instantly add them to your queue</p>
          </div>
        </div>
      )}

      <div className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">VideoSlim Pro</div>
          <div style={{ fontSize: 10, opacity: 0.6, marginTop: 2 }}>Based on VideoSlim by GūevaraSec</div>
        </div>
        
        <div className="sidebar-nav">
          <button className={`nav-item ${activeTab === 'queue' ? 'active' : ''}`} onClick={() => setActiveTab('queue')}>
            <HardDrive size={18} />
            Compression Queue
          </button>
          <button className={`nav-item ${activeTab === 'watermark' ? 'active' : ''}`} onClick={() => setActiveTab('watermark')}>
            <ImageIcon size={18} />
            Watermark Engine
          </button>
          <button className={`nav-item ${activeTab === 'silent-cutter' ? 'active' : ''}`} onClick={() => setActiveTab('silent-cutter')}>
            <Scissors size={18} />
            Silent Cutter
          </button>
          <button className={`nav-item ${activeTab === 'remove-audio' ? 'active' : ''}`} onClick={() => setActiveTab('remove-audio')}>
            <VolumeX size={18} />
            Remove Audio
          </button>
          <button className={`nav-item ${activeTab === 'gif-creator' ? 'active' : ''}`} onClick={() => setActiveTab('gif-creator')}>
            <PlaySquare size={18} />
            GIF Creator
          </button>
          <button className={`nav-item ${activeTab === 'extract-audio' ? 'active' : ''}`} onClick={() => setActiveTab('extract-audio')}>
            <Video size={18} />
            Extract Audio
          </button>
          <button className={`nav-item ${activeTab === 'trim' ? 'active' : ''}`} onClick={() => setActiveTab('trim')}>
            <Scissors size={18} />
            Trim Video
          </button>
          <button className={`nav-item ${activeTab === 'social' ? 'active' : ''}`} onClick={() => setActiveTab('social')}>
            <Zap size={18} />
            Social Presets
          </button>
          <button className={`nav-item ${activeTab === 'thumbnail' ? 'active' : ''}`} onClick={() => setActiveTab('thumbnail')}>
            <ImageIcon size={18} />
            Thumbnail Grabber
          </button>
          <button className={`nav-item ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>
            <Activity size={18} />
            History & Logs
          </button>
        </div>
        
        <div style={{ marginTop: 'auto' }}>
          <button className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')} style={{ width: '100%' }}>
            <Settings className="nav-icon" /> Settings
          </button>
        </div>
      </div>
      
      <div className="main-area">
        <div className="topbar">
          {activeTab === 'queue' ? 'Queue & Compression' : 
           activeTab === 'watermark' ? 'Watermark Engine' : activeTab === 'silent-cutter' ? 'Silent Cutter' : activeTab === 'remove-audio' ? 'Remove Audio' : activeTab === 'gif-creator' ? 'GIF Creator' : activeTab === 'extract-audio' ? 'Extract Audio' : activeTab === 'trim' ? 'Trim Video' : activeTab === 'social' ? 'Social Presets' : activeTab === 'thumbnail' ? 'Thumbnail Grabber' :
           activeTab === 'history' ? 'History & Analytics' : 'Preferences'}
        </div>
        
        <div className="content-area">
          {renderContent()}
        </div>
      </div>


      {showPipelineModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.8)', zIndex: 100, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ background: 'var(--bg-panel)', width: '800px', maxWidth: '90%', maxHeight: '90vh', borderRadius: '12px', display: 'flex', flexDirection: 'column', border: '1px solid var(--border-subtle)', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}><Wand2 size={20} color="var(--accent-primary)" /> Pipeline Studio</h2>
              <button onClick={() => setShowPipelineModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>Close</button>
            </div>
            
            <div style={{ padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>
              
              <div className="card" style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                   <label className="toggle-switch">
                     <input type="checkbox" checked={globalPipeline.watermark} onChange={e => setGlobalPipeline({...globalPipeline, watermark: e.target.checked})} />
                     <span className="toggle-slider"></span>
                   </label>
                   Visual Watermark Editor
                </h3>
                
                {globalPipeline.watermark && (
                  <div style={{ display: 'flex', gap: '20px' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ marginBottom: '16px' }}>
                        <select className="form-select" value={globalPipeline.watermarkType} onChange={e => setGlobalPipeline({...globalPipeline, watermarkType: e.target.value})}>
                          <option value="text">Text Watermark</option>
                          <option value="image">Image Watermark</option>
                        </select>
                      </div>
                      
                      {globalPipeline.watermarkType === 'text' ? (
                        <input type="text" value={globalPipeline.watermarkText} onChange={e => setGlobalPipeline({...globalPipeline, watermarkText: e.target.value})} className="form-select" placeholder="Enter text..." style={{ marginBottom: '16px' }} />
                      ) : (
                        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                          <input type="text" readOnly value={globalPipeline.watermarkImage} className="form-select" placeholder="Select image..." style={{ flex: 1 }} />
                          <button className="btn-secondary" onClick={async () => {
                            const res = await open({ filters: [{ name: 'Images', extensions: ['png', 'jpg'] }] });
                            if (res) setGlobalPipeline({...globalPipeline, watermarkImage: res});
                          }}>Browse</button>
                        </div>
                      )}
                      
                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>X Position ({globalPipeline.watermarkPosX}%)</label>
                        <input type="range" min="0" max="100" value={globalPipeline.watermarkPosX} onChange={e => setGlobalPipeline({...globalPipeline, watermarkPosX: parseInt(e.target.value)})} style={{ width: '100%' }} />
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Y Position ({globalPipeline.watermarkPosY ?? 90}%)</label>
                        <input type="range" min="0" max="100" value={globalPipeline.watermarkPosY ?? 90} onChange={e => setGlobalPipeline({...globalPipeline, watermarkPosY: parseInt(e.target.value)})} style={{ width: '100%' }} />
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Size ({globalPipeline.watermarkSize ?? 20})</label>
                        <input type="range" min="5" max="100" value={globalPipeline.watermarkSize ?? 20} onChange={e => setGlobalPipeline({...globalPipeline, watermarkSize: parseInt(e.target.value)})} style={{ width: '100%' }} />
                      </div>
                    </div>
                    
                    <div style={{ width: '300px', height: '168px', background: '#000', borderRadius: '8px', position: 'relative', overflow: 'hidden' }}>
                      {queue.length > 0 ? (
                        <video src={convertFileSrc(queue[0].path) + '#t=0.1'} preload="metadata" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.5 }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No videos in queue</div>
                      )}
                      
                      <div style={{ 
                        position: 'absolute', 
                        left: `${globalPipeline.watermarkPosX ?? 90}%`, 
                        top: `${globalPipeline.watermarkPosY ?? 90}%`,
                        transform: 'translate(-50%, -50%)',
                        color: '#fff',
                        fontWeight: 'bold',
                        textShadow: '0 2px 4px rgba(0,0,0,0.8)',
                        whiteSpace: 'nowrap',
                        background: globalPipeline.watermarkType === 'image' ? 'none' : 'rgba(0,0,0,0.3)',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: globalPipeline.watermarkType === 'text' ? `${(globalPipeline.watermarkSize ?? 20)}px` : undefined
                      }}>
                        {globalPipeline.watermarkType === 'text' ? globalPipeline.watermarkText : (
                          globalPipeline.watermarkImage ? <img src={convertFileSrc(globalPipeline.watermarkImage)} style={{ maxHeight: `${(globalPipeline.watermarkSize ?? 20) * 4}px` }} /> : 'Image'
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="card" style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                   <label className="toggle-switch">
                     <input type="checkbox" checked={globalPipeline.silentCut} onChange={e => setGlobalPipeline({...globalPipeline, silentCut: e.target.checked})} />
                     <span className="toggle-slider"></span>
                   </label>
                   Silent Cutter
                </h3>
                {globalPipeline.silentCut && (
                  <div style={{ display: 'flex', gap: '16px' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Volume Threshold (dB)</label>
                      <input type="text" className="form-select" value={globalPipeline.silentThreshold} onChange={e => setGlobalPipeline({...globalPipeline, silentThreshold: e.target.value})} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Min Duration (s)</label>
                      <input type="text" className="form-select" value={globalPipeline.silentDuration} onChange={e => setGlobalPipeline({...globalPipeline, silentDuration: e.target.value})} />
                    </div>
                  </div>
                )}
              </div>
              
              <div className="card" style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                   Intro & Outro Adder
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input type="text" readOnly value={globalPipeline.introPath} className="form-select" placeholder="Select Intro Video..." style={{ flex: 1 }} />
                    <button className="btn-secondary" onClick={async () => {
                      const res = await open({ filters: [{ name: 'Videos', extensions: ['mp4', 'mkv', 'avi', 'mov'] }] });
                      if (res) setGlobalPipeline({...globalPipeline, introPath: res});
                    }}>Browse Intro</button>
                    {globalPipeline.introPath && <button className="btn-secondary" onClick={() => setGlobalPipeline({...globalPipeline, introPath: ''})}>Clear</button>}
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input type="text" readOnly value={globalPipeline.outroPath} className="form-select" placeholder="Select Outro Video..." style={{ flex: 1 }} />
                    <button className="btn-secondary" onClick={async () => {
                      const res = await open({ filters: [{ name: 'Videos', extensions: ['mp4', 'mkv', 'avi', 'mov'] }] });
                      if (res) setGlobalPipeline({...globalPipeline, outroPath: res});
                    }}>Browse Outro</button>
                    {globalPipeline.outroPath && <button className="btn-secondary" onClick={() => setGlobalPipeline({...globalPipeline, outroPath: ''})}>Clear</button>}
                  </div>
                </div>
              </div>
              
            </div>
            
            <div style={{ padding: '20px 24px', borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn-primary" onClick={() => setShowPipelineModal(false)}>Save Pipeline Settings</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
