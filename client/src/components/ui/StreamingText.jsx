import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';

export default function StreamingText({ text = '', speed = 15, isLiveStream = false, onComplete }) {
  const [displayedText, setDisplayedText] = useState('');
  const [isDone, setIsDone] = useState(false);
  const textIndexRef = useRef(0);

  // Scenario 1: Text is received chunk-by-chunk from an active Server-Sent Event stream
  useEffect(() => {
    if (isLiveStream) {
      setDisplayedText(text);
      setIsDone(false);
    }
  }, [text, isLiveStream]);

  // Scenario 2: Static text that we want to render in typewriter mode
  useEffect(() => {
    if (isLiveStream) return;
    
    setDisplayedText('');
    setIsDone(false);
    textIndexRef.current = 0;

    if (!text) {
      setIsDone(true);
      return;
    }

    const interval = setInterval(() => {
      const idx = textIndexRef.current;
      if (idx >= text.length) {
        setIsDone(true);
        clearInterval(interval);
        if (onComplete) onComplete();
      } else {
        setDisplayedText((prev) => prev + text.charAt(idx));
        textIndexRef.current += 1;
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed, isLiveStream, onComplete]);

  return (
    <div className="prose prose-invert max-w-none text-slate-200 text-sm md:text-base leading-relaxed">
      <ReactMarkdown>
        {displayedText}
      </ReactMarkdown>
      
      {/* Blinking typewriter cursor */}
      {!isDone && (
        <span className="inline-block w-1.5 h-4 ml-1 bg-cyan-400 animate-pulse animate-blink-cursor align-middle"></span>
      )}
    </div>
  );
}
