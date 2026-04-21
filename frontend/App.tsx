import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Subtitle } from './types';
import { parseSRT, generateSRT, generateVTT } from './utils';

// --- Icons ---
const UploadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>;
const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>;
const VideoIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>;
const FileTextIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></svg>;
const SubtitlesIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="10" rx="2" ry="2"/><path d="M6 15h.01"/><path d="M10 15h8"/></svg>;
const SubtitlesOffIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 7v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/><path d="M6 15h.01"/><path d="M10 15h8"/><line x1="2" y1="2" x2="22" y2="22"/></svg>;
const CheckIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;
const XIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;

// --- Subtitle Editor Item Component ---
interface SubtitleEditorItemProps {
  subtitle: Subtitle;
  isActive: boolean;
  onSave: (id: number, newText: string) => void;
  onSeek: (startTime: number) => void;
}

const SubtitleEditorItem: React.FC<SubtitleEditorItemProps> = ({ subtitle, isActive, onSave, onSeek }) => {
  const [text, setText] = useState(subtitle.text);
  const isDirty = text !== subtitle.text;

  useEffect(() => {
    setText(subtitle.text);
  }, [subtitle.text]);

  return (
    <div 
      data-id={subtitle.id}
      className={`
        group relative flex flex-col p-3 rounded-lg border transition-all duration-200
        ${isActive 
          ? 'bg-blue-900/20 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.1)]' 
          : 'bg-gray-800/50 border-gray-700/50 hover:border-gray-600 hover:bg-gray-800'}
        ${isDirty ? 'border-yellow-500/50 bg-yellow-900/10' : ''}
      `}
    >
      {/* Timecode Header */}
      <div 
        className="flex items-center justify-between mb-2 cursor-pointer"
        onClick={() => onSeek(subtitle.startTime)}
        title="Click to seek video to this subtitle"
      >
        <div className="flex items-center gap-2">
          <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${isActive ? 'bg-blue-500/20 text-blue-300' : 'bg-gray-700 text-gray-400'}`}>
            #{subtitle.id}
          </span>
          <span className={`text-xs font-mono ${isActive ? 'text-blue-200' : 'text-gray-400 group-hover:text-gray-300'}`}>
            {subtitle.originalStartTimeStr.split(',')[0]}
          </span>
          {isDirty && <span className="text-xs text-yellow-500 font-medium ml-2">Unsaved changes</span>}
        </div>
        <div className={`opacity-0 group-hover:opacity-100 transition-opacity text-xs ${isActive ? 'text-blue-400' : 'text-gray-500'}`}>
          Seek ↗
        </div>
      </div>
      
      {/* Text Editor */}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        className={`
          w-full bg-transparent resize-none outline-none text-sm leading-relaxed
          ${isActive ? 'text-white' : 'text-gray-300'}
          placeholder-gray-600
        `}
        rows={Math.max(2, text.split('\n').length)}
        spellCheck="false"
      />

      {/* Save / Cancel Actions */}
      {isDirty && (
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-700/50">
          <button
            onClick={(e) => { e.stopPropagation(); onSave(subtitle.id, text); }}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-green-600 rounded hover:bg-green-700 transition-colors"
          >
            <CheckIcon /> Save
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setText(subtitle.text); }}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-300 bg-gray-700 rounded hover:bg-gray-600 transition-colors"
          >
            <XIcon /> Cancel
          </button>
        </div>
      )}
    </div>
  );
};

// --- Main App Component ---
export default function App() {
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [videoFileName, setVideoFileName] = useState<string>('');
  const [subtitles, setSubtitles] = useState<Subtitle[]>([]);
  const [srtFileName, setSrtFileName] = useState<string>('');
  const [activeSubtitleId, setActiveSubtitleId] = useState<number | null>(null);
  
  const [vttUrl, setVttUrl] = useState<string | undefined>();
  const [showSubtitles, setShowSubtitles] = useState<boolean>(true);
  
  // Export Modal State
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [exportName, setExportName] = useState<string>('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const subtitleListRef = useRef<HTMLDivElement>(null);

  // Handle Video Upload
  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setVideoSrc(url);
      setVideoFileName(file.name);
    }
  };

  // Handle SRT Upload
  const handleSrtUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSrtFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        if (content) {
          const parsed = parseSRT(content);
          setSubtitles(parsed);
        }
      };
      reader.readAsText(file);
    }
  };

  // Generate VTT URL whenever subtitles change
  useEffect(() => {
    if (subtitles.length > 0) {
      const vttContent = generateVTT(subtitles);
      const blob = new Blob([vttContent], { type: 'text/vtt' });
      const url = URL.createObjectURL(blob);
      setVttUrl(url);
      
      return () => {
        URL.revokeObjectURL(url);
      };
    } else {
      setVttUrl(undefined);
    }
  }, [subtitles]);

  // Manage native track visibility and prevent duplicate tracks
  useEffect(() => {
    if (videoRef.current) {
      const tracks = videoRef.current.textTracks;
      
      // First, hide ALL tracks to prevent ghosting/duplicates from previous VTT URLs
      for (let i = 0; i < tracks.length; i++) {
        tracks[i].mode = 'hidden';
      }
      
      // Then, if we want to show subtitles, only enable the LAST track (the newest one)
      if (showSubtitles && tracks.length > 0) {
        tracks[tracks.length - 1].mode = 'showing';
      }
    }
  }, [showSubtitles, vttUrl]);

  // Update active subtitle based on video time
  const handleTimeUpdate = useCallback(() => {
    if (!videoRef.current || subtitles.length === 0) return;
    
    const currentTime = videoRef.current.currentTime;
    
    const activeSub = subtitles.find(
      (sub) => currentTime >= sub.startTime && currentTime <= sub.endTime
    );

    if (activeSub) {
      if (activeSubtitleId !== activeSub.id) {
        setActiveSubtitleId(activeSub.id);
      }
    } else {
      if (activeSubtitleId !== null) {
        setActiveSubtitleId(null);
      }
    }
  }, [subtitles, activeSubtitleId]);

  // Auto-scroll to active subtitle
  useEffect(() => {
    if (activeSubtitleId !== null && subtitleListRef.current) {
      const activeElement = subtitleListRef.current.querySelector(`[data-id="${activeSubtitleId}"]`);
      if (activeElement) {
        activeElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    }
  }, [activeSubtitleId]);

  // Handle subtitle text save
  const handleSubtitleSave = useCallback((id: number, newText: string) => {
    setSubtitles(prev => 
      prev.map(sub => sub.id === id ? { ...sub, text: newText } : sub)
    );
  }, []);

  // Seek video to subtitle start time
  const handleSubtitleClick = useCallback((startTime: number) => {
    if (videoRef.current) {
      // Add a small 10ms offset to avoid hitting the exact boundary of the previous subtitle
      videoRef.current.currentTime = startTime + 0.01;
      videoRef.current.play().catch(() => {
        // Ignore play errors
      });
    }
  }, []);

  // Export edited SRT
  const handleExportClick = async () => {
    if (subtitles.length === 0) return;
    
    const defaultFileName = srtFileName ? `edited_${srtFileName}` : 'edited_subtitles.srt';

    try {
      // Try modern File System Access API first (allows choosing destination folder)
      if ('showSaveFilePicker' in window) {
        const handle = await (window as any).showSaveFilePicker({
          suggestedName: defaultFileName,
          types: [{
            description: 'SubRip Subtitle File',
            accept: { 'text/plain': ['.srt'] },
          }],
        });
        const writable = await handle.createWritable();
        const srtContent = generateSRT(subtitles);
        await writable.write(srtContent);
        await writable.close();
        return; // Success, exit early
      }
    } catch (err: any) {
      // If user cancelled the native dialog, just exit
      if (err.name === 'AbortError') return;
      console.warn('showSaveFilePicker failed, falling back to custom modal:', err);
    }

    // Fallback: Open custom React modal to ask for filename
    // (Native prompt() is often blocked in sandboxed environments)
    setExportName(defaultFileName);
    setShowExportModal(true);
  };

  // Confirm export from fallback modal
  const confirmExport = () => {
    if (!exportName.trim()) return;
    
    const srtContent = generateSRT(subtitles);
    const blob = new Blob([srtContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    // Ensure the file has the .srt extension
    a.download = exportName.toLowerCase().endsWith('.srt') ? exportName : `${exportName}.srt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setShowExportModal(false);
  };

  return (
    <div className="flex flex-col h-full bg-gray-950 text-gray-200 font-sans relative">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-gray-900 border-b border-gray-800 shrink-0">
        <div className="flex items-center">
          {/* Logo */}
          <img src="logo.png" alt="SUB Logo" className="h-12 object-contain" />
        </div>
        
        <div className="flex items-center gap-4">
          {subtitles.length > 0 && (
            <>
              <button
                onClick={() => setShowSubtitles(!showSubtitles)}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 ${
                  showSubtitles 
                    ? 'text-white bg-gray-700 hover:bg-gray-600 focus:ring-gray-500' 
                    : 'text-gray-400 bg-gray-800 hover:bg-gray-700 focus:ring-gray-600'
                }`}
                title={showSubtitles ? "Hide Subtitles in Player" : "Show Subtitles in Player"}
              >
                {showSubtitles ? <SubtitlesIcon /> : <SubtitlesOffIcon />}
                {showSubtitles ? 'Subtitles On' : 'Subtitles Off'}
              </button>
              
              <button
                onClick={handleExportClick}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
              >
                <DownloadIcon />
                Export SRT
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 overflow-hidden">
        
        {/* Left Panel: Video Player */}
        <div className="flex-1 flex flex-col bg-black relative border-r border-gray-800">
          {!videoSrc ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-20 h-20 mb-6 rounded-full bg-gray-800 flex items-center justify-center text-gray-400">
                <UploadIcon />
              </div>
              <h2 className="text-2xl font-semibold text-white mb-2">Load a Video</h2>
              <p className="text-gray-400 mb-8 max-w-md">Select a local video file from your device to begin editing subtitles. Everything stays on your computer.</p>
              <label className="cursor-pointer inline-flex items-center gap-2 px-6 py-3 text-base font-medium text-white bg-gray-800 border border-gray-700 rounded-lg hover:bg-gray-700 transition-colors">
                <VideoIcon />
                Select Video File
                <input type="file" accept="video/*" className="hidden" onChange={handleVideoUpload} />
              </label>
            </div>
          ) : (
            <div className="relative w-full h-full flex items-center justify-center group">
              <video
                ref={videoRef}
                src={videoSrc}
                className="max-w-full max-h-full w-auto h-auto outline-none"
                controls
                onTimeUpdate={handleTimeUpdate}
              >
                {/* Native HTML5 Track for Subtitles */}
                {vttUrl && (
                  <track 
                    key={vttUrl}
                    kind="subtitles" 
                    src={vttUrl} 
                    srcLang="en" 
                    label="English" 
                    default={showSubtitles} 
                  />
                )}
              </video>
              
              {/* Video Info Overlay (Top) - Always visible */}
              <div className="absolute top-4 left-4 right-4 flex justify-between pointer-events-none z-10">
                <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded text-xs font-medium text-gray-300 border border-white/10 shadow-sm">
                  {videoFileName}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel: Subtitle Editor */}
        <div className="w-[450px] flex flex-col bg-gray-900 shrink-0">
          {/* Subtitle Header/Upload */}
          <div className="p-4 border-b border-gray-800 bg-gray-900/95 backdrop-blur z-10 shrink-0">
            {!subtitles.length ? (
               <div className="flex flex-col items-center justify-center py-12 text-center">
                 <div className="w-12 h-12 mb-4 rounded-full bg-gray-800 flex items-center justify-center text-gray-400">
                   <FileTextIcon />
                 </div>
                 <h3 className="text-lg font-medium text-white mb-2">Load Subtitles</h3>
                 <p className="text-sm text-gray-400 mb-6">Select an .srt file to edit</p>
                 <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-gray-800 border border-gray-700 rounded-md hover:bg-gray-700 transition-colors">
                   <UploadIcon />
                   Select .srt File
                   <input type="file" accept=".srt" className="hidden" onChange={handleSrtUpload} />
                 </label>
               </div>
            ) : (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 overflow-hidden">
                  <FileTextIcon />
                  <span className="text-sm font-medium truncate text-gray-300" title={srtFileName}>
                    {srtFileName}
                  </span>
                </div>
                <span className="text-xs font-medium px-2.5 py-1 bg-gray-800 text-gray-400 rounded-full">
                  {subtitles.length} lines
                </span>
              </div>
            )}
          </div>

          {/* Subtitle List */}
          {subtitles.length > 0 && (
            <div 
              ref={subtitleListRef}
              className="flex-1 overflow-y-auto p-4 space-y-3 scroll-smooth custom-scrollbar"
            >
              {subtitles.map((sub) => (
                <SubtitleEditorItem
                  key={sub.id}
                  subtitle={sub}
                  isActive={activeSubtitleId === sub.id}
                  onSave={handleSubtitleSave}
                  onSeek={handleSubtitleClick}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Export Fallback Modal */}
      {showExportModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-xl font-semibold text-white mb-2">Save Subtitles</h3>
            <p className="text-sm text-gray-400 mb-6">
              Enter a name for your exported file. The destination folder depends on your browser's download settings.
            </p>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-2">File Name</label>
              <input
                type="text"
                value={exportName}
                onChange={(e) => setExportName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && confirmExport()}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                autoFocus
              />
            </div>
            
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowExportModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={confirmExport}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Save File
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Global Styles for Scrollbar and Native Video Cues */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #374151;
          border-radius: 20px;
        }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb {
          background-color: #4b5563;
        }
        
        /* Style the native HTML5 video subtitles (cues) */
        video::cue {
          background-color: rgba(0, 0, 0, 0.75);
          color: white;
          font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
          font-size: 1.25rem;
          padding: 0.25em 0.5em;
          border-radius: 4px;
          text-shadow: 1px 1px 2px rgba(0,0,0,0.8);
        }
      `}} />
    </div>
  );
}
