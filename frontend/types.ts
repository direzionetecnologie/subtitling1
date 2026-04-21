export interface Subtitle {
  id: number;
  startTime: number; // in seconds
  endTime: number; // in seconds
  text: string;
  originalStartTimeStr: string;
  originalEndTimeStr: string;
}
