import { Subtitle } from './types';

// Convert SRT time string (HH:MM:SS,mmm) to seconds
export const timeToSeconds = (timeStr: string): number => {
  if (!timeStr) return 0;
  // Handle both comma and dot as decimal separator
  const normalizedTimeStr = timeStr.replace('.', ',');
  const parts = normalizedTimeStr.split(',');
  const timeParts = parts[0].split(':');
  
  if (timeParts.length !== 3) return 0;

  const hours = parseInt(timeParts[0], 10);
  const minutes = parseInt(timeParts[1], 10);
  const seconds = parseInt(timeParts[2], 10);
  const milliseconds = parts[1] ? parseInt(parts[1], 10) : 0;

  return hours * 3600 + minutes * 60 + seconds + milliseconds / 1000;
};

// Convert seconds to SRT time string (HH:MM:SS,mmm)
export const secondsToTime = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);
  const milliseconds = Math.floor((totalSeconds % 1) * 1000);

  const pad = (num: number, size: number = 2) => {
    let s = num + "";
    while (s.length < size) s = "0" + s;
    return s;
  };

  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)},${pad(milliseconds, 3)}`;
};

// Parse SRT file content into Subtitle array
export const parseSRT = (data: string): Subtitle[] => {
  // Normalize line endings and split by double newline
  const blocks = data.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim().split(/\n{2,}/);
  
  const subtitles: Subtitle[] = [];

  blocks.forEach((block) => {
    const lines = block.split('\n');
    if (lines.length >= 3) {
      const id = parseInt(lines[0].trim(), 10);
      const timeLine = lines[1];
      
      // Match timecode line: 00:00:01,000 --> 00:00:04,000
      const timeMatch = timeLine.match(/(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}[,.]\d{3})/);
      
      if (timeMatch) {
        const originalStartTimeStr = timeMatch[1];
        const originalEndTimeStr = timeMatch[2];
        const startTime = timeToSeconds(originalStartTimeStr);
        const endTime = timeToSeconds(originalEndTimeStr);
        
        // Join remaining lines as text
        const text = lines.slice(2).join('\n');
        
        if (!isNaN(startTime) && !isNaN(endTime)) {
          subtitles.push({
            id,
            startTime,
            endTime,
            text,
            originalStartTimeStr,
            originalEndTimeStr
          });
        }
      }
    }
  });

  return subtitles;
};

// Generate SRT file content from Subtitle array
export const generateSRT = (subtitles: Subtitle[]): string => {
  return subtitles.map((sub, index) => {
    const startStr = secondsToTime(sub.startTime);
    const endStr = secondsToTime(sub.endTime);
    return `${index + 1}\n${startStr} --> ${endStr}\n${sub.text}\n`;
  }).join('\n');
};

// Generate WebVTT file content from Subtitle array (for native HTML5 video track)
export const generateVTT = (subtitles: Subtitle[]): string => {
  let vtt = 'WEBVTT\n\n';
  
  // Sort by start time to properly detect and fix overlaps
  const sortedSubs = [...subtitles].sort((a, b) => a.startTime - b.startTime);
  
  sortedSubs.forEach((sub, index) => {
    let actualStartTime = sub.startTime;
    let actualEndTime = sub.endTime;
    
    // Prevent overlap with the next subtitle to ensure only one shows at a time
    if (index < sortedSubs.length - 1) {
      const nextSub = sortedSubs[index + 1];
      if (actualEndTime >= nextSub.startTime) {
        // Leave a 10ms gap to prevent the browser from rendering both cues at the exact boundary
        actualEndTime = nextSub.startTime - 0.01;
      }
    }

    // Ensure start time is strictly before end time
    if (actualStartTime >= actualEndTime) {
      actualEndTime = actualStartTime + 0.01;
    }

    // VTT uses dot instead of comma for milliseconds
    const startStr = secondsToTime(actualStartTime).replace(',', '.');
    const endStr = secondsToTime(actualEndTime).replace(',', '.');
    vtt += `${sub.id}\n${startStr} --> ${endStr}\n${sub.text}\n\n`;
  });
  
  return vtt;
};
