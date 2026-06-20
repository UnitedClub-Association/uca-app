import React, { useRef, useEffect, useState, useCallback } from 'react';

// ─── Prop types ─────────────────────────────────────────────────────────────

export interface LiveComment {
  id: string;
  username: string;
  avatarUrl: string;
  text: string;
  timestamp: number;
}

export interface LivePlayerProps {
  /** Simulated canvas overlay or background colour when not streaming */
  streamerName: string;
  /** Mock viewer count */
  viewerCount?: number;
  /** Whether the stream is currently "live" */
  isLive?: boolean;
  /** External live comments (inject from store/socket) */
  comments?: LiveComment[];
  /** Callback when user submits a chat message */
  onSendMessage?: (message: string) => void;
  /** Video stream URL; if provided, renders a <video> element */
  streamUrl?: string;
  /** Duration of mock "live" animation cycle in ms */
  mockCycleDurationMs?: number;
}

// ─── Mock comment generator ─────────────────────────────────────────────────

const MOCK_USERNAMES = [
  'alex_rivera', 'morgan_chen', 'jordan_kim', 'taylor_smith',
  'sam_wilson', 'casey_patel', 'luna_art', 'nova_codes',
];

const MOCK_MESSAGES = [
  '🔥🔥🔥',
  'Let\'s gooo!',
  'First time watching!',
  'This is amazing!',
  'Hello from the chat!',
  'Can you see my message?',
  '❤️',
  'Great stream!',
  'What song is this?',
  'How do I join?',
  'So cool!',
  '👋👋👋',
  'Keep it up!',
  'Just joined',
  '🔥',
  'This is fire!',
];

function generateMockComment(id: number): LiveComment {
  const username = MOCK_USERNAMES[Math.floor(Math.random() * MOCK_USERNAMES.length)];
  const text = MOCK_MESSAGES[Math.floor(Math.random() * MOCK_MESSAGES.length)];
  return {
    id: `mock-comment-${id}`,
    username,
    avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}${id}`,
    text,
    timestamp: Date.now(),
  };
}

// ─── Animated LIVE badge ────────────────────────────────────────────────────

const LiveBadge: React.FC<{ isLive: boolean }> = ({ isLive }) => {
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (!isLive) return;
    const interval = setInterval(() => {
      setPulse((prev) => !prev);
    }, 800);
    return () => clearInterval(interval);
  }, [isLive]);

  if (!isLive) return null;

  return (
    <div className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1 shadow-lg shadow-red-600/30">
      <span
        className={`h-2 w-2 rounded-full bg-white transition-opacity duration-300 ${
          pulse ? 'opacity-100' : 'opacity-40'
        }`}
      />
      <span className="text-[11px] font-bold uppercase tracking-wider text-white">
        LIVE
      </span>
      <span className="ml-1 text-[10px] text-white/70">
        (mock)
      </span>
    </div>
  );
};

// ─── Simulated video canvas ─────────────────────────────────────────────────

interface MockCanvasProps {
  streamerName: string;
  isLive: boolean;
  cycleMs: number;
}

const MockCanvas: React.FC<MockCanvasProps> = ({
  streamerName,
  isLive,
  cycleMs,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isLive) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions
    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
      }
    };
    resize();
    window.addEventListener('resize', resize);

    startTimeRef.current = Date.now();

    const animate = () => {
      const elapsed = (Date.now() - startTimeRef.current) % cycleMs;
      const t = elapsed / cycleMs; // 0 → 1

      // Dark background
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Animated gradient waves
      const gradient = ctx.createLinearGradient(
        0,
        canvas.height * 0.5,
        canvas.width,
        canvas.height * 0.5,
      );

      const hue1 = (t * 360) % 360;
      const hue2 = (hue1 + 120) % 360;

      gradient.addColorStop(0, `hsl(${hue1}, 80%, 20%)`);
      gradient.addColorStop(0.5, `hsl(${hue2}, 80%, 15%)`);
      gradient.addColorStop(1, `hsl(${(hue1 + 240) % 360}, 80%, 10%)`);

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Animated circles (pulsing)
      for (let i = 0; i < 5; i++) {
        const cx = (canvas.width * ((i + 1) * 0.2 + Math.sin(t * Math.PI * 2 + i) * 0.05));
        const cy = canvas.height * (0.3 + 0.4 * Math.sin(t * Math.PI * 2 + i * 1.5) * 0.2);
        const radius = 30 + 20 * Math.sin(t * Math.PI * 2 + i * 2);
        const alpha = 0.1 + 0.1 * Math.sin(t * Math.PI * 2 + i * 3);

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${(hue1 + i * 60) % 360}, 80%, 50%, ${alpha})`;
        ctx.fill();
      }

      // Streamer name overlay
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`📡 ${streamerName}`, canvas.width / 2, canvas.height / 2);

      ctx.font = '14px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillText('(simulated stream preview)', canvas.width / 2, canvas.height / 2 + 30);

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationRef.current);
    };
  }, [isLive, streamerName, cycleMs]);

  if (!isLive) return null;

  return (
    <canvas
      ref={canvasRef}
      className="h-full w-full object-cover"
      aria-label={`Simulated live stream for ${streamerName}`}
    />
  );
};

// ─── Comment ticker ─────────────────────────────────────────────────────────

interface CommentTickerProps {
  comments: LiveComment[];
}

const CommentTicker: React.FC<CommentTickerProps> = ({ comments }) => {
  const tickerRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  // Auto-scroll to bottom on new comments
  useEffect(() => {
    if (!autoScroll || !tickerRef.current) return;
    tickerRef.current.scrollTop = tickerRef.current.scrollHeight;
  }, [comments, autoScroll]);

  const handleScroll = useCallback(() => {
    const el = tickerRef.current;
    if (!el) return;
    const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
    setAutoScroll(isAtBottom);
  }, []);

  return (
    <div
      ref={tickerRef}
      onScroll={handleScroll}
      className="flex h-full flex-col gap-2 overflow-y-auto px-3 py-2"
    >
      {comments.length === 0 && (
        <div className="flex flex-1 items-center justify-center">
          <p className="text-xs text-neutral-500">No messages yet...</p>
        </div>
      )}
      {comments.map((comment) => (
        <div
          key={comment.id}
          className="flex items-start gap-2 rounded-lg bg-white/5 px-2.5 py-1.5 backdrop-blur-sm"
        >
          <img
            src={comment.avatarUrl}
            alt={comment.username}
            className="mt-0.5 h-5 w-5 shrink-0 rounded-full"
            loading="lazy"
          />
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-semibold text-sky-400">
              {comment.username}
            </span>
            <span className="ml-1.5 text-[12px] text-neutral-200">
              {comment.text}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

// ─── LivePlayer Component ───────────────────────────────────────────────────

const LivePlayer: React.FC<LivePlayerProps> = ({
  streamerName,
  viewerCount = 0,
  isLive = true,
  comments: externalComments,
  onSendMessage,
  streamUrl,
  mockCycleDurationMs = 8000,
}) => {
  const [internalComments, setInternalComments] = useState<LiveComment[]>([]);
  const [chatInput, setChatInput] = useState('');
  const commentIdRef = useRef(0);

  // Seed mock comments and simulate incoming messages
  useEffect(() => {
    if (!isLive) return;

    // Seed initial comments
    const initial = Array.from({ length: 8 }, () => {
      commentIdRef.current += 1;
      return generateMockComment(commentIdRef.current);
    });
    setInternalComments(initial);

    // Simulate new messages every 3-6 seconds
    const interval = setInterval(() => {
      commentIdRef.current += 1;
      setInternalComments((prev) => [
        ...prev,
        generateMockComment(commentIdRef.current),
      ]);
    }, 3000 + Math.random() * 3000);

    return () => clearInterval(interval);
  }, [isLive]);

  // Use external comments if provided, otherwise internal
  const displayComments = externalComments ?? internalComments;

  // ── Handle chat send ──────────────────────────────────────────────────
  const handleSend = useCallback(() => {
    if (chatInput.trim().length === 0) return;
    onSendMessage?.(chatInput.trim());
    setChatInput('');
  }, [chatInput, onSendMessage]);

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 shadow-xl">
      {/* ── Video / Canvas area ──────────────────────────────────────── */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-neutral-950">
        {streamUrl ? (
          <video
            src={streamUrl}
            className="h-full w-full object-cover"
            autoPlay
            muted
            playsInline
            loop
          />
        ) : (
          <MockCanvas
            streamerName={streamerName}
            isLive={isLive}
            cycleMs={mockCycleDurationMs}
          />
        )}

        {/* If not live, show offline overlay */}
        {!isLive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-950/90 backdrop-blur-sm">
            <div className="mb-2 text-5xl">📺</div>
            <p className="text-lg font-semibold text-neutral-300">Stream Offline</p>
            <p className="mt-1 text-sm text-neutral-500">
              {streamerName} is not currently streaming
            </p>
          </div>
        )}

        {/* ── Overlay badges ─────────────────────────────────────────── */}
        <div className="absolute left-3 top-3 z-10 flex items-center gap-2">
          <LiveBadge isLive={isLive} />
          {isLive && viewerCount > 0 && (
            <div className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 backdrop-blur-sm">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-3 w-3 text-red-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                />
              </svg>
              <span className="text-[11px] font-medium text-white">
                {viewerCount.toLocaleString()}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ── Split bottom: comments + chat input ──────────────────────── */}
      <div className="border-t border-neutral-800">
        {/* Comment ticker */}
        <div className="h-36 overflow-hidden border-b border-neutral-800">
          <CommentTicker comments={displayComments} />
        </div>

        {/* Chat input */}
        <div className="flex items-center gap-2 px-3 py-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
            placeholder="Send a message..."
            className="flex-1 rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-neutral-200 placeholder:text-neutral-500 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/30"
            aria-label="Chat message input"
            disabled={!isLive}
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={!isLive || chatInput.trim().length === 0}
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Send message"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default LivePlayer;