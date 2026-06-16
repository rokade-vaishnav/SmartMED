import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { Mic, MicOff, Video, VideoOff, PhoneOff, MessageSquare, Send, X } from 'lucide-react';

export default function VideoConsultation() {
  const { roomId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const localVideoRef  = useRef();
  const remoteVideoRef = useRef();
  const peerRef        = useRef();
  const socketRef      = useRef();
  const localStreamRef = useRef();

  const [connected, setConnected] = useState(false);
  const [audioOn, setAudioOn]     = useState(true);
  const [videoOn, setVideoOn]     = useState(true);
  const [showChat, setShowChat]   = useState(false);
  const [messages, setMessages]   = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [remotePeerId, setRemotePeerId] = useState(null);
  const [status, setStatus] = useState('Connecting…');

  useEffect(() => {
    const socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000');
    socketRef.current = socket;

    const initMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video:true, audio:true });
        localStreamRef.current = stream;
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;

        socket.emit('join-room', { roomId, userId: user._id, role: user.role });
        setStatus('Waiting for other participant…');

        socket.on('user-joined', async ({ socketId }) => {
          setRemotePeerId(socketId);
          setStatus('Creating connection…');
          const pc = createPeerConnection(socket, socketId, stream);
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket.emit('offer', { roomId, offer, to: socketId });
        });

        socket.on('offer', async ({ offer, from }) => {
          setRemotePeerId(from);
          const pc = createPeerConnection(socket, from, stream);
          await pc.setRemoteDescription(offer);
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit('answer', { answer, to: from });
        });

        socket.on('answer', async ({ answer }) => {
          await peerRef.current?.setRemoteDescription(answer);
        });

        socket.on('ice-candidate', async ({ candidate }) => {
          try { await peerRef.current?.addIceCandidate(candidate); } catch {}
        });

        socket.on('user-left', () => {
          if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
          setConnected(false);
          setStatus('Other participant left the call');
        });

        socket.on('chat-message', (msg) => {
          setMessages(prev => [...prev, msg]);
        });
      } catch (err) {
        setStatus(`Camera/mic error: ${err.message}`);
      }
    };

    initMedia();
    return () => {
      localStreamRef.current?.getTracks().forEach(t => t.stop());
      peerRef.current?.close();
      socket.disconnect();
    };
  }, [roomId]);

  const createPeerConnection = (socket, targetId, stream) => {
    const pc = new RTCPeerConnection({
      iceServers: [{ urls:'stun:stun.l.google.com:19302' }, { urls:'stun:stun1.l.google.com:19302' }]
    });
    peerRef.current = pc;
    stream.getTracks().forEach(t => pc.addTrack(t, stream));
    pc.ontrack = e => {
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = e.streams[0];
      setConnected(true); setStatus('Connected');
    };
    pc.onicecandidate = e => {
      if (e.candidate) socket.emit('ice-candidate', { candidate: e.candidate, to: targetId });
    };
    return pc;
  };

  const toggleAudio = () => {
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (track) { track.enabled = !track.enabled; setAudioOn(track.enabled); }
  };

  const toggleVideo = () => {
    const track = localStreamRef.current?.getVideoTracks()[0];
    if (track) { track.enabled = !track.enabled; setVideoOn(track.enabled); }
  };

  const sendMessage = () => {
    if (!chatInput.trim()) return;
    socketRef.current?.emit('chat-message', { roomId, message: chatInput, sender: user._id, senderName: user.name });
    setMessages(prev => [...prev, { message: chatInput, senderName: 'You', time: new Date(), sender: user._id }]);
    setChatInput('');
  };

  const hangUp = () => {
    localStreamRef.current?.getTracks().forEach(t => t.stop());
    peerRef.current?.close();
    socketRef.current?.disconnect();
    navigate(-1);
  };

  return (
    <div style={{ background:'#0F172A', minHeight:'100vh', display:'flex', flexDirection:'column', color:'white' }}>
      {/* Header */}
      <div style={{ padding:'1rem 1.5rem', display:'flex', alignItems:'center', justifyContent:'space-between', borderBottom:'1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ fontFamily:"'DM Serif Display', serif", fontSize:20, color:'#0EA5E9' }}>⚕️ SmartMed Consultation</div>
        <div style={{ fontSize:13, color: connected ? '#10B981' : '#F59E0B' }}>● {status}</div>
        <button onClick={() => setShowChat(s => !s)} className="btn btn-outline" style={{ color:'white', borderColor:'rgba(255,255,255,0.2)' }}>
          <MessageSquare size={16} /> Chat
        </button>
      </div>

      <div style={{ flex:1, display:'flex', position:'relative' }}>
        {/* Remote video */}
        <div style={{ flex:1, position:'relative', background:'#1E293B', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <video ref={remoteVideoRef} autoPlay playsInline style={{ width:'100%', height:'100%', objectFit:'cover' }} />
          {!connected && (
            <div style={{ position:'absolute', textAlign:'center', color:'rgba(255,255,255,0.5)' }}>
              <div style={{ fontSize:48, marginBottom:8 }}>👨‍⚕️</div>
              <div>{status}</div>
            </div>
          )}
          {/* Local video PiP */}
          <div style={{ position:'absolute', bottom:16, right:16, width:160, height:120, background:'#0F172A', borderRadius:12, overflow:'hidden', border:'2px solid rgba(255,255,255,0.1)' }}>
            <video ref={localVideoRef} autoPlay playsInline muted style={{ width:'100%', height:'100%', objectFit:'cover' }} />
          </div>
        </div>

        {/* Chat panel */}
        {showChat && (
          <div style={{ width:320, background:'#1E293B', borderLeft:'1px solid rgba(255,255,255,0.08)', display:'flex', flexDirection:'column' }}>
            <div style={{ padding:'1rem', borderBottom:'1px solid rgba(255,255,255,0.08)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <span style={{ fontWeight:600 }}>Chat</span>
              <button onClick={() => setShowChat(false)} style={{ background:'none', border:'none', color:'rgba(255,255,255,0.5)', cursor:'pointer' }}><X size={16} /></button>
            </div>
            <div style={{ flex:1, overflowY:'auto', padding:'1rem', display:'flex', flexDirection:'column', gap:8 }}>
              {messages.map((m, i) => (
                <div key={i}>
                  <div style={{ fontSize:11, color:'rgba(255,255,255,0.4)', marginBottom:2 }}>{m.senderName}</div>
                  <div style={{ background:'rgba(255,255,255,0.08)', borderRadius:8, padding:'8px 12px', fontSize:14 }}>{m.message}</div>
                </div>
              ))}
            </div>
            <div style={{ padding:'1rem', borderTop:'1px solid rgba(255,255,255,0.08)', display:'flex', gap:8 }}>
              <input value={chatInput} onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key==='Enter' && sendMessage()}
                placeholder="Type a message…"
                style={{ flex:1, background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, padding:'8px 12px', color:'white', fontSize:14, outline:'none' }} />
              <button onClick={sendMessage} style={{ background:'var(--primary)', border:'none', borderRadius:8, padding:'8px 12px', color:'white', cursor:'pointer' }}>
                <Send size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div style={{ padding:'1.5rem', display:'flex', alignItems:'center', justifyContent:'center', gap:16, borderTop:'1px solid rgba(255,255,255,0.08)' }}>
        <button onClick={toggleAudio} style={{ width:56, height:56, borderRadius:9999, border:'2px solid', borderColor: audioOn?'rgba(255,255,255,0.2)':'#EF4444', background: audioOn?'rgba(255,255,255,0.1)':'rgba(239,68,68,0.2)', color:'white', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
          {audioOn ? <Mic size={22} /> : <MicOff size={22} color="#EF4444" />}
        </button>
        <button onClick={toggleVideo} style={{ width:56, height:56, borderRadius:9999, border:'2px solid', borderColor: videoOn?'rgba(255,255,255,0.2)':'#EF4444', background: videoOn?'rgba(255,255,255,0.1)':'rgba(239,68,68,0.2)', color:'white', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
          {videoOn ? <Video size={22} /> : <VideoOff size={22} color="#EF4444" />}
        </button>
        <button onClick={hangUp} style={{ width:64, height:64, borderRadius:9999, background:'#EF4444', border:'none', color:'white', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <PhoneOff size={26} />
        </button>
      </div>
    </div>
  );
}
