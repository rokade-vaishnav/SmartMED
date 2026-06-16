import React, { useState, useRef, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import Webcam from 'react-webcam';

import {
  Brain,
  Send,
  Plus,
  X,
  AlertTriangle,
  Stethoscope,
  Camera
} from 'lucide-react';

import { Link } from 'react-router-dom';

export default function AIAssistant() {

  const [tab, setTab] = useState('chat');

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "Hi! I'm your SmartMed AI assistant. Ask me about symptoms, appointments, or general health questions.",
      time: new Date()
    }
  ]);

  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const [symptoms, setSymptoms] = useState([]);
  const [symptomInput, setSymptomInput] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);

  const [image, setImage] = useState(null);

  const webcamRef = useRef(null);
  const messagesEnd = useRef();

  useEffect(() => {

    messagesEnd.current?.scrollIntoView({
      behavior: 'smooth'
    });

  }, [messages]);

  // =========================
  // CHAT
  // =========================
  const sendMessage = async (e) => {

    e.preventDefault();

    if (!input.trim()) return;

    const userMsg = {
      role: 'user',
      text: input,
      time: new Date()
    };

    setMessages(m => [...m, userMsg]);

    setInput('');

    setChatLoading(true);

    try {

      const { data } = await api.post('/ai/chat', {
        message: input
      });

      setMessages(m => [
        ...m,
        {
          role: 'assistant',
          text: data.reply,
          time: new Date(data.timestamp)
        }
      ]);

    } catch {

      setMessages(m => [
        ...m,
        {
          role: 'assistant',
          text: "Sorry, I'm having trouble right now. Please try again.",
          time: new Date()
        }
      ]);

    } finally {

      setChatLoading(false);

    }

  };

  // =========================
  // CAMERA
  // =========================
  const capture = () => {

    const screenshot =
      webcamRef.current.getScreenshot();

    setImage(screenshot);

  };

  // =========================
  // IMAGE ANALYSIS
  // =========================
  const analyzeImage = async () => {

    if (!image) {

      toast.error('Upload or capture image first');

      return;
    }

    try {

      setChatLoading(true);

      const { data } = await api.post(
        '/ai/analyze-image',
        { image }
      );

      setMessages(m => [
        ...m,
        {
          role: 'assistant',
          text: data.result,
          time: new Date()
        }
      ]);

    } catch (err) {

      console.error(err);

      toast.error('Image analysis failed');

    } finally {

      setChatLoading(false);

    }

  };

  // =========================
  // SYMPTOMS
  // =========================
  const addSymptom = () => {

    const s = symptomInput.trim();

    if (!s || symptoms.includes(s))
      return;

    setSymptoms(prev => [...prev, s]);

    setSymptomInput('');

  };

  const analyzeSymptoms = async () => {

    if (symptoms.length === 0) {

      toast.error('Add at least one symptom');

      return;
    }

    setAnalysisLoading(true);

    try {

      const { data } = await api.post(
        '/ai/symptom-check',
        { symptoms }
      );

      setAnalysis(data.data);

    } catch {

      toast.error('Analysis failed');

    } finally {

      setAnalysisLoading(false);

    }

  };

  return (

    <div>

      {/* HEADER */}
      <div className="page-header">

        <div>

          <h1 className="page-title">
            AI Health Assistant
          </h1>

          <p className="page-subtitle">
            Powered by SmartMed AI — Not a substitute for professional medical advice
          </p>

        </div>

      </div>

      {/* TABS */}
      <div
        className="hover-card"
        style={{
          display: 'flex',
          gap: 4,
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 4,
          width: 'fit-content',
          marginBottom: '1.5rem'
        }}
      >

        {[['chat', '💬 AI Chat'], ['symptom', '🩺 Symptom Checker']]
          .map(([v, l]) => (

          <button
            key={v}
            onClick={() => setTab(v)}
            className="btn btn-sm hover-soft"
            style={{
              background:
                tab === v
                  ? 'var(--primary)'
                  : 'transparent',

              color:
                tab === v
                  ? 'white'
                  : 'var(--text-muted)',

              border: 'none'
            }}
          >
            {l}
          </button>

        ))}

      </div>

      {/* CHAT */}
      {tab === 'chat' && (

        <div
          className="card hover-card glow-hover"
          style={{
            display: 'flex',
            flexDirection: 'column',
            height: 650,
            padding: 0,
            overflow: 'hidden'
          }}
        >

          {/* CAMERA */}
          <div
            style={{
              padding: '1rem',
              borderBottom: '1px solid var(--border)'
            }}
          >

            <h3 style={{ marginBottom: 10 }}>
              Medical Camera Scanner
            </h3>

            <Webcam
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              className="hover-soft"
              style={{
                width: '100%',
                maxWidth: 400,
                borderRadius: 10
              }}
            />

            <div
              style={{
                display: 'flex',
                gap: 10,
                marginTop: 10,
                flexWrap: 'wrap'
              }}
            >

              <button
                className="btn btn-primary hover-soft"
                onClick={capture}
              >
                <Camera size={16} />
                Capture
              </button>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => {

                  const file = e.target.files[0];

                  const reader = new FileReader();

                  reader.onloadend = () => {
                    setImage(reader.result);
                  };

                  if (file) {
                    reader.readAsDataURL(file);
                  }

                }}
              />

              <button
                className="btn btn-primary hover-soft"
                onClick={analyzeImage}
              >
                Analyze Image
              </button>

            </div>

            {image && (

              <img
                src={image}
                alt="preview"
                className="hover-soft"
                style={{
                  width: 220,
                  marginTop: 15,
                  borderRadius: 10
                }}
              />

            )}

          </div>

          {/* MESSAGES */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: 12
            }}
          >

            {messages.map((m, i) => (

              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent:
                    m.role === 'user'
                      ? 'flex-end'
                      : 'flex-start',

                  gap: 8,
                  alignItems: 'flex-end'
                }}
              >

                {m.role === 'assistant' && (

                  <div
                    className="hover-soft"
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 9999,
                      background: 'var(--primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <Brain size={16} color="white" />
                  </div>

                )}

                <div>

                  <div
                    className={`chat-bubble ${
                      m.role === 'user'
                        ? 'sent'
                        : 'received'
                    }`}
                  >
                    {m.text}
                  </div>

                  <div
                    style={{
                      fontSize: 11,
                      color: 'var(--text-muted)',
                      marginTop: 2,
                      textAlign:
                        m.role === 'user'
                          ? 'right'
                          : 'left'
                    }}
                  >
                    {m.time &&
                      new Date(m.time).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                  </div>

                </div>

              </div>

            ))}

            {/* THINKING */}
            {chatLoading && (

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  marginTop: 10
                }}
              >

                <div
                  className="spinner"
                  style={{
                    width: 18,
                    height: 18,
                    border: '2px solid var(--border)',
                    borderTopColor: 'var(--primary)'
                  }}
                />

                <div
                  style={{
                    fontSize: 14,
                    color: 'var(--text-muted)',
                    fontWeight: 500
                  }}
                >
                  SmartMed AI is thinking...
                </div>

              </div>

            )}

            <div ref={messagesEnd} />

          </div>

          {/* INPUT */}
          <form
            onSubmit={sendMessage}
            style={{
              borderTop: '1px solid var(--border)',
              padding: '1rem',
              display: 'flex',
              gap: 8
            }}
          >

            <input
              className="form-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about symptoms, medications, appointments…"
              style={{ flex: 1 }}
            />

            <button
              type="submit"
              className="btn btn-primary hover-soft"
              disabled={!input.trim() || chatLoading}
            >
              <Send size={16} />
            </button>

          </form>

        </div>

      )}

    </div>
  );
}