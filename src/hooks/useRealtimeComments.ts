import { useState, useEffect, useRef, useCallback } from 'react';
import { CommentItem } from '../types/comment';
import { getInMemoryAuthToken } from '../utils/authSession';

export function useRealtimeComments(targetId: string = 'global') {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [activeViewers, setActiveViewers] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const socketRef = useRef<WebSocket | null>(null);
  const broadcastChannelRef = useRef<BroadcastChannel | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Helper for cross-tab broadcast fallback
  useEffect(() => {
    try {
      broadcastChannelRef.current = new BroadcastChannel('gpc_realtime_comments');
      broadcastChannelRef.current.onmessage = (event) => {
        const { type, payload } = event.data;
        if (type === 'comment:created' && (payload.targetId === targetId || targetId === 'all')) {
          setComments((prev) => {
            if (prev.some((c) => c.id === payload.id)) return prev;
            return [payload, ...prev];
          });
        } else if (type === 'comment:deleted') {
          setComments((prev) => prev.filter((c) => c.id !== payload.commentId));
        } else if (type === 'comment:updated') {
          setComments((prev) =>
            prev.map((c) => (c.id === payload.comment.id ? payload.comment : c))
          );
        }
      };
    } catch {
      // BroadcastChannel not available in some older contexts
    }

    return () => {
      broadcastChannelRef.current?.close();
    };
  }, [targetId]);

  // Initial HTTP fetch from Neon DB API
  const fetchCommentsHttp = useCallback(async () => {
    try {
      const res = await fetch(`/api/comments?targetId=${encodeURIComponent(targetId)}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.comments)) {
          const valid = data.comments.filter((c: CommentItem) => !c.id.startsWith('cmt-seed-'));
          setComments(valid);
        }
      }
    } catch {
      // Keep current state if server is temporarily unreachable
    }
  }, [targetId]);

  // Setup WebSocket connection with HTTP polling fallback (for Vercel Serverless)
  useEffect(() => {
    fetchCommentsHttp();
    let wsFailures = 0;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    function connectWs() {
      if (wsFailures >= 3) return;
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}`;
        const ws = new WebSocket(wsUrl);
        socketRef.current = ws;

        ws.onopen = () => {
          wsFailures = 0;
          setIsConnected(true);
          ws.send(JSON.stringify({ type: 'join', targetId }));
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'init') {
              if (Array.isArray(data.comments)) {
                setComments(data.comments);
              }
            } else if (data.type === 'presence') {
              if (data.targetId === targetId || data.targetId === 'all') {
                setActiveViewers(data.activeViewers || 1);
              }
            } else if (data.type === 'comment:created') {
              const item = data.comment as CommentItem;
              if (item && (item.targetId === targetId || targetId === 'all')) {
                setComments((prev) => {
                  if (prev.some((c) => c.id === item.id)) return prev;
                  return [item, ...prev];
                });
              }
            } else if (data.type === 'comment:deleted') {
              setComments((prev) => prev.filter((c) => c.id !== data.commentId));
            } else if (data.type === 'comment:updated') {
              setComments((prev) =>
                prev.map((c) => (c.id === data.comment.id ? data.comment : c))
              );
            }
          } catch (err) {
            console.error('Error parsing WebSocket message:', err);
          }
        };

        ws.onclose = () => {
          setIsConnected(false);
          wsFailures += 1;
          if (wsFailures < 3) {
            reconnectTimeoutRef.current = setTimeout(connectWs, 2500);
          }
        };

        ws.onerror = () => {
          setIsConnected(false);
        };
      } catch {
        setIsConnected(false);
        wsFailures += 1;
      }
    }

    connectWs();
    pollTimer = setInterval(() => {
      if (
        !document.hidden &&
        (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN)
      ) {
        fetchCommentsHttp();
      }
    }, 15000);

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (pollTimer) {
        clearInterval(pollTimer);
      }
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [targetId, fetchCommentsHttp]);

  // Submit comment in real-time
  const addComment = async (data: {
    authorName: string;
    authorRole: string;
    content: string;
    rating?: number;
    isOwner?: boolean;
  }) => {
    setIsSubmitting(true);
    const tempId = `cmt-temp-${Date.now()}`;
    const newComment: CommentItem = {
      id: tempId,
      targetId,
      authorName: data.authorName.trim(),
      authorRole: data.authorRole,
      content: data.content.trim(),
      rating: data.rating,
      isOwner: data.isOwner,
      createdAt: new Date().toISOString(),
      likes: 0,
    };

    // Optimistic UI update
    setComments((prev) => [newComment, ...prev]);

    // Send through WebSocket if open
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          type: 'comment:create',
          targetId,
          ...data,
        })
      );
    } else {
      // Fallback to HTTP POST
      try {
        const res = await fetch('/api/comments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetId, ...data }),
        });
        if (res.ok) {
          const resData = await res.json();
          setComments((prev) =>
            prev.map((c) => (c.id === tempId ? resData.comment : c))
          );
        }
      } catch {
        // Keep optimistic comment
      }
    }

    // Cross-tab broadcast
    try {
      broadcastChannelRef.current?.postMessage({
        type: 'comment:created',
        payload: newComment,
      });
    } catch {
      // ignore
    }

    setIsSubmitting(false);
  };

  // Delete comment in real-time (authenticated admin action)
  const deleteComment = async (commentId: string) => {
    const token = getInMemoryAuthToken();
    setComments((prev) => prev.filter((c) => c.id !== commentId));

    try {
      await fetch(`/api/comments/${encodeURIComponent(commentId)}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
    } catch {
      // ignore
    }

    try {
      broadcastChannelRef.current?.postMessage({
        type: 'comment:deleted',
        payload: { commentId, targetId },
      });
    } catch {
      // ignore
    }
  };

  // Like comment in real-time
  const likeComment = (commentId: string) => {
    setComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, likes: (c.likes || 0) + 1 } : c))
    );

    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          type: 'comment:like',
          commentId,
          targetId,
        })
      );
    } else {
      fetch(`/api/comments/${encodeURIComponent(commentId)}/like`, {
        method: 'POST',
      }).catch(() => {});
    }
  };

  return {
    comments,
    isConnected,
    activeViewers,
    isSubmitting,
    addComment,
    deleteComment,
    likeComment,
  };
}
