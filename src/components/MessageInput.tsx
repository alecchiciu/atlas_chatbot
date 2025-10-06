import { useState, useRef, useCallback } from "react";
import useAppStore from "../stores/useAppStore";

interface MessageInputProps {
  conversationId: string;
}

const MessageInput = ({ conversationId }: MessageInputProps) => {
  const [message, setMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const { addMessage, isOnline } = useAppStore();

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      if (e) e.preventDefault();

      if (!message.trim() || isLoading || !isOnline) return;

      const userMessage = message.trim();
      setMessage("");
      setIsLoading(true);

      // Add user message
      addMessage(conversationId, {
        role: "user",
        content: userMessage,
      });

      try {
        // Send message to backend server which will proxy to n8n
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(window as any).__AUTH_TOKEN__ ? { Authorization: `Bearer ${(window as any).__AUTH_TOKEN__}` } : {},
          },
          body: JSON.stringify({
            message: userMessage,
            conversationId,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          addMessage(conversationId, {
            role: "assistant",
            content:
              data.message ||
              "Sorry, I didn't receive a proper response. Please try again.",
          });
        } else {
          const errorData = await response
            .json()
            .catch(() => ({ error: "Unknown error" }));
          throw new Error(errorData.error || "Network response was not ok");
        }
      } catch (error) {
        console.error("Error sending message:", error);
        addMessage(conversationId, {
          role: "assistant",
          content:
            "I'm sorry, I'm having trouble connecting right now. Please try again later.",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [message, isLoading, isOnline, conversationId, addMessage],
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // TODO: Implement file upload to n8n webhook
      console.log("File selected:", file);
      // For now, just add a message indicating file was attached
      addMessage(conversationId, {
        role: "user",
        content: `[File attached: ${file.name}]`,
        attachments: [
          {
            id: crypto.randomUUID(),
            name: file.name,
            type: file.type,
            size: file.size,
          },
        ],
      });
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(chunks, { type: "audio/webm" });
        const audioUrl = URL.createObjectURL(audioBlob);

        // TODO: Send audio to n8n webhook for processing
        console.log("Audio recorded:", audioUrl);

        // For now, just add a message indicating audio was recorded
        addMessage(conversationId, {
          role: "user",
          content: "[Voice message recorded]",
          audio: {
            id: crypto.randomUUID(),
            mime: "audio/webm",
            durationMs: 0,
            blobUrl: audioUrl,
          },
        });

        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error("Error accessing microphone:", error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <div className="p-4">
      <form onSubmit={handleSubmit} className="relative">
        <div className="flex items-end gap-2 p-3 border border-border rounded-xl bg-background focus-within:ring-2 focus-within:ring-accent/20">
          {/* File upload button */}
          <button
            type="button"
            onClick={handleFileUpload}
            className="p-2 text-text-muted hover:text-text hover:bg-surface rounded-lg transition-colors"
            disabled={isLoading || !isOnline}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
              />
            </svg>
          </button>

          {/* Message input */}
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="flex-1 resize-none bg-transparent focus:outline-none text-text placeholder-text-muted min-h-[24px] max-h-32"
            rows={1}
            disabled={isLoading || !isOnline}
          />

          {/* Voice recording button */}
          <button
            type="button"
            onClick={toggleRecording}
            className={`p-2 rounded-lg transition-colors ${
              isRecording
                ? "text-red-500 bg-red-50 hover:bg-red-100"
                : "text-text-muted hover:text-text hover:bg-surface"
            }`}
            disabled={isLoading || !isOnline}
          >
            {isRecording ? (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <rect x="6" y="6" width="12" height="12" rx="2" />
              </svg>
            ) : (
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
            )}
          </button>

          {/* Send button */}
          <button
            type="submit"
            disabled={!message.trim() || isLoading || !isOnline}
            className="p-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <svg
                className="w-5 h-5 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  className="opacity-25"
                />
                <path
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  className="opacity-75"
                />
              </svg>
            ) : (
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                />
              </svg>
            )}
          </button>
        </div>
      </form>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileChange}
        className="hidden"
        accept="*/*"
      />

      {!isOnline && (
        <div className="mt-2 text-center text-sm text-red-500">
          You are offline. Messages will be sent when connection is restored.
        </div>
      )}
    </div>
  );
};

export default MessageInput;
