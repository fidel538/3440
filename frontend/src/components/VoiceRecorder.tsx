import React, { useState } from 'react';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { FaMicrophone, FaStop, FaPaperPlane, FaTimes } from 'react-icons/fa';

interface VoiceRecorderProps {
  onSendVoiceNote: (blob: Blob, duration: number) => Promise<void>;
  disabled?: boolean;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  onSendVoiceNote,
  disabled = false,
}) => {
  const recorder = useVoiceRecorder();
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    if (recorder.recordedBlob) {
      setIsSending(true);
      try {
        await onSendVoiceNote(recorder.recordedBlob, recorder.duration);
        recorder.resetRecording();
      } catch (error) {
        console.error('Failed to send voice note:', error);
      } finally {
        setIsSending(false);
      }
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (recorder.recordedBlob && !recorder.isRecording) {
    return (
      <div className="voice-recorder-preview">
        <p>Voice note recorded: {formatTime(recorder.duration)}</p>
        <div className="voice-recorder-actions">
          <button
            onClick={() => recorder.resetRecording()}
            disabled={isSending}
          >
            <FaTimes /> Discard
          </button>
          <button
            onClick={handleSend}
            disabled={isSending}
          >
            <FaPaperPlane /> Send
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="voice-recorder">
      {recorder.error && (
        <p className="error">{recorder.error}</p>
      )}
      
      {recorder.isRecording ? (
        <div className="recording">
          <span className="recording-indicator">● Recording</span>
          <span className="duration">{formatTime(recorder.duration)}</span>
          <button
            onClick={() => recorder.stopRecording()}
            className="stop-btn"
          >
            <FaStop /> Stop
          </button>
        </div>
      ) : (
        <button
          onClick={() => recorder.startRecording()}
          disabled={disabled}
          className="record-btn"
        >
          <FaMicrophone /> Record
        </button>
      )}
    </div>
  );
};
