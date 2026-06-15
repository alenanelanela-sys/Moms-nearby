import React, { useEffect, useRef, useState, useCallback } from 'react';
import Peer from 'simple-peer';
import { io, Socket } from 'socket.io-client';

const SIGNAL_SERVER = 'https://localhost:3001';

interface Props {
  myProfileId: string;
  partnerProfileId: string;
  onEnd: () => void;
}

export function VideoChat({ myProfileId, partnerProfileId, onEnd }: Props) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isCamOff, setIsCamOff] = useState(false);
  const [connectionState, setConnectionState] = useState<string>('connecting');

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerRef = useRef<Peer.Instance | null>(null);
  const socketRef = useRef<Socket | null>(null);

  const roomId = [myProfileId, partnerProfileId].sort().join('_');

  const cleanup = useCallback(() => {
    peerRef.current?.destroy();
    localStream?.getTracks().forEach((t) => t.stop());
    socketRef.current?.disconnect();
  }, [localStream]);

  useEffect(() => {
    const socket = io(SIGNAL_SERVER, {
      query: { profileId: myProfileId, room: roomId },
    });
    socketRef.current = socket;

    let peer: Peer.Instance;

    async function start() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
          audio: true,
        });

        setLocalStream(stream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        socket.emit('join_video_room', roomId);

        // Determine initiator
        socket.on('video_room_ready', ({ initiator }: { initiator: boolean }) => {
          peer = new Peer({
            initiator,
            trickle: true,
            stream,
            config: {
              iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' },
              ],
            },
          });

          peer.on('signal', (signalData) => {
            socket.emit('video_signal', { room: roomId, signal: signalData });
          });

          peer.on('stream', (remStream) => {
            setRemoteStream(remStream);
            if (remoteVideoRef.current) {
              remoteVideoRef.current.srcObject = remStream;
            }
            setConnectionState('connected');
          });

          peer.on('connect', () => {
            setConnectionState('connected');
          });

          peer.on('error', (err) => {
            console.error('Peer error:', err);
            setConnectionState('error');
          });

          peer.on('close', () => {
            setConnectionState('ended');
          });

          peerRef.current = peer;
        });

        socket.on('video_signal', ({ signal }: { signal: any }) => {
          if (peerRef.current) {
            peerRef.current.signal(signal);
          }
        });

        socket.on('video_partner_left', () => {
          setConnectionState('ended');
          setTimeout(onEnd, 1500);
        });
      } catch (err) {
        console.error('getUserMedia failed:', err);
        setConnectionState('error');
      }
    }

    start();

    return () => {
      cleanup();
    };
  }, []);

  const toggleMute = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach((t) => {
        t.enabled = !t.enabled;
      });
      setIsMuted(!isMuted);
    }
  };

  const toggleCamera = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach((t) => {
        t.enabled = !t.enabled;
      });
      setIsCamOff(!isCamOff);
    }
  };

  const endCall = () => {
    cleanup();
    socketRef.current?.emit('leave_video_room', roomId);
    onEnd();
  };

  return (
    <div className="video-chat-container">
      {/* Remote video */}
      <video
        ref={remoteVideoRef}
        className="video-remote"
        autoPlay
        playsInline
      />

      {/* Local video */}
      <video
        ref={localVideoRef}
        className="video-local"
        autoPlay
        playsInline
        muted
      />

      {/* Connection state overlay */}
      {connectionState !== 'connected' && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            color: 'white',
            fontSize: 18,
            fontWeight: 600,
            textAlign: 'center',
            zIndex: 5,
          }}
        >
          {connectionState === 'connecting' && (
            <>
              <div className="spinner" style={{ filter: 'brightness(10)' }} />
              <div>Подключение...</div>
            </>
          )}
          {connectionState === 'error' && <div>❌ Ошибка подключения</div>}
          {connectionState === 'ended' && <div>📞 Звонок завершён</div>}
        </div>
      )}

      {/* Controls */}
      <div className="video-controls">
        <button
          className="video-btn video-btn--toggle"
          onClick={toggleMute}
        >
          {isMuted ? '🔇' : '🔊'}
        </button>
        <button
          className="video-btn video-btn--end"
          onClick={endCall}
        >
          📞
        </button>
        <button
          className="video-btn video-btn--toggle"
          onClick={toggleCamera}
        >
          {isCamOff ? '🚫' : '📷'}
        </button>
      </div>
    </div>
  );
}