import React, { useState, useEffect, useRef } from 'react';
import { FaUserCircle } from 'react-icons/fa';
import { FaMicrophone, FaMicrophoneSlash, FaVolumeUp } from 'react-icons/fa';
import { FaRegCopy } from "react-icons/fa";
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import '../styles/Bot.css';
import userimage from '../assets/WhatsApp Image 2025-09-04 at 19.44.41_cd778ef3.jpg';
import botimage from '../assets/8649605.png';
const API_URL = import.meta.env.VITE_API_URL;

import TypingInd from './TypingInd';
import TypingSteps from './TypingSteps';

const Bot = () => {
    const [messages, setMessages] = React.useState([]);
    const [showPopup, setShowPopup] = useState(false);
    const [input, setInput] = React.useState("");
    const [loading, setLoading] = React.useState(false);
    const [listening, setListening] = React.useState(false);
    const messageEndRef = React.useRef(null);
    const chatRef = React.useRef(null);
    const recognitionRef = React.useRef(null);
    const popupRef = useRef(null);

    // Close popup when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (popupRef.current && !popupRef.current.contains(e.target)) {
                setShowPopup(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);


    // --- Initialize SpeechRecognition (STT) ---
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.lang = "en-US";
            recognition.interimResults = false;
            recognition.continuous = false;

            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                setInput(transcript);
                setListening(false);
            };

            recognition.onerror = (err) => {
                console.error("Speech recognition error:", err);
                setListening(false);
            };

            recognitionRef.current = recognition;
        }
    }, []);

    // --- Auto-scroll when new messages arrive ---
    useEffect(() => {
        if (chatRef.current) {
            const isAtBottom =
                chatRef.current.scrollHeight - chatRef.current.scrollTop <=
                chatRef.current.clientHeight + 50;

            if (isAtBottom) {
                messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
            }
        }
    }, [messages]);

    // --- TTS (Text-to-Speech) ---
    const speak = (text) => {
        if ("speechSynthesis" in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = "en-US";
            speechSynthesis.speak(utterance);
        }
    };

    // --- Send message handler ---
    const handleSendMessage = async (overrideText = null) => {
        const messageText = overrideText || input; // ✅ take quick reply text if given
        if (!messageText.trim()) return;

        // 👉 Show user message immediately
        setMessages(prev => [...prev, { text: messageText, sender: "user" }]);

        // 👉 Clear input right away so it doesn’t stay in the box
        setInput("");

        setLoading(true);

        try {
            const res = await axios.post(`${API_URL}/api/chatbot/message`, {
                text: messageText,
            });

            if (res.status === 200) {
                setMessages(prev => [
                    ...prev,
                    {
                        text: res.data.botMessage,
                        sender: "bot",
                        type: res.data.type,
                        quickReplies: res.data.quickReplies || [] // ✅ support buttons
                    }
                ]);
            }
        } catch (error) {
            console.error("Error sending message:", error);

            const fallback = "⚠️ Sorry, I couldn’t connect to the AI service.";

            setMessages(prev => [
                ...prev,
                { text: fallback, sender: "bot" }
            ]);
        }

        setInput("");
        setLoading(false);
    };


    // --- Handle Enter press ---
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    // --- Start/Stop Listening (STT) ---
    const toggleListening = () => {
        if (!recognitionRef.current) {
            alert("Speech recognition not supported in this browser.");
            return;
        }

        if (listening) {
            recognitionRef.current.stop();
            setListening(false);
        } else {
            recognitionRef.current.start();
            setListening(true);
        }
    };

    return (
        <div className="bot-container">
            {/* Navbar */}
            <header className="bot-header relative">
                <h1 className="bot-logo">ChatBot Pro </h1>

                <div
                    className="relative"
                    ref={popupRef} // ✅ for outside click
                    onMouseEnter={() => setShowPopup(true)}   // ✅ show on hover
                    onMouseLeave={() => setShowPopup(false)} // ✅ hide on hover out
                >
                    <img
                        src={userimage}
                        alt="Bot"
                        className="bot-avatar cursor-pointer"
                        onClick={() => setShowPopup(prev => !prev)} // ✅ toggle on click
                    />

                    {/* Popup card */}
                    {showPopup && (
                        <div className="absolute right-0 mt-3 w-80 bg-black/90 border border-cyan-400 text-cyan-300 text-sm rounded-xl shadow-lg p-6 animate-fade-in z-50">
                            {/* Avatar centered */}
                            <div className="flex justify-center">
                                <img
                                    src={userimage}
                                    alt="Developer Avatar"
                                    className="w-20 h-20 rounded-full border-2 border-cyan-400 shadow-md"
                                />
                            </div>

                            <h2 className="font-mono text-lg text-center text-cyan-400 mt-3">👨‍💻 Developer Info</h2>

                            <p className="mt-2 font-mono text-center">
                                <span className="text-purple-400">Name:</span> Soumyajeet Saha
                            </p>
                            <p className="font-mono text-center">
                                <span className="text-purple-400">Role:</span> Full-Stack & AI Developer
                            </p>
                            <p className="font-mono text-center">
                                <span className="text-purple-400">Tech:</span> React ⚛️ | Node.js 🚀 | Python 🐍
                            </p>
                            <p className="mt-2 font-mono text-xs text-center text-gray-400">
                                ⚡ Always building bots with style!
                            </p>
                        </div>
                    )}
                </div>
            </header>


            {/* Chat area */}
            <main className={`bot-chat ${messages.length === 0 ? "empty" : "active"}`} ref={chatRef}>
                {messages.length === 0 ? (
                    <div className="bot-welcome">
                        👋 Welcome! I’m <span className="bot-highlight"> ChatBot Pro , developed by Soumyajeet Saha 😉
                        </span>
                    </div>
                ) : (
                    <>
                        {messages.map((msg, idx) => (
                            <div
                                key={idx}
                                className={`bot-message-row ${msg.sender === "user" ? "user-row" : "bot-row"}`}
                            >
                                {/* Avatar */}
                                <div className="avatar">
                                    {msg.sender === "user" ? (
                                        <img
                                            src={botimage}
                                            alt="Bot"
                                            className="bot-avatar"
                                        />
                                    ) : (
                                        <img
                                            src={userimage}
                                            alt="Bot"
                                            className="bot-avatar"
                                        />
                                    )}
                                </div>

                                {/* Message bubble */}
                                <div className={`bot-message ${msg.sender === "user" ? "bot-user" : "bot-bot"}`}>
                                    {/* 👇 Show label only for bot messages */}
                                    {msg.sender === "bot" && msg.type && (
                                        <div className="bot-label">
                                            {msg.type === "symptom" && "🩺 Symptom Triage"}
                                            {msg.type === "vaccination" && "💉 Vaccination Info"}
                                            {msg.type === "general" && "🤖 General Response"}
                                            {msg.type === "error" && "⚠️ Error"}
                                        </div>
                                    )}

                                    {/* Message content */}
                                    {msg.sender === "bot" ? (
                                        <ReactMarkdown
                                            children={msg.text}
                                            components={{
                                                code({ inline, className, children, ...props }) {
                                                    const match = /language-(\w+)/.exec(className || "");
                                                    return !inline && match ? (
                                                        <SyntaxHighlighter
                                                            style={oneDark}
                                                            language={match[1]}
                                                            PreTag="div"
                                                            {...props}
                                                        >
                                                            {String(children).replace(/\n$/, '')}
                                                        </SyntaxHighlighter>
                                                    ) : (
                                                        <code className={className} {...props}>
                                                            {children}
                                                        </code>
                                                    );
                                                }
                                            }}
                                        />
                                    ) : (
                                        msg.text
                                    )}

                                    {/* 👇 Quick Replies */}
                                    {msg.sender === "bot" && msg.quickReplies?.length > 0 && (
                                        <div className="quick-replies">
                                            {msg.quickReplies.map((option, i) => (
                                                <div
                                                    key={i}
                                                    className="quick-reply-bubble"
                                                    onClick={() => handleSendMessage(option)}
                                                >
                                                    {option}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    {/* Copy Button */}
                                    <button
                                        className="copy-btn"
                                        onClick={() => navigator.clipboard.writeText(msg.text)}
                                        title="Copy message"
                                    >
                                        <FaRegCopy size={14} />
                                    </button>



                                    {/* Optional speak button for bot */}
                                    {msg.sender === "bot" && (
                                        <button className="speak-btn" onClick={() => speak(msg.text)}>
                                            <FaVolumeUp size={16} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}

                        {loading && <TypingSteps />}
                        <div ref={messageEndRef} />
                    </>
                )}
            </main>

            {/* Input */}
            <footer className="bot-footer">
                <div className="bot-input-container">
                    <input
                        type="text"
                        className="bot-input"
                        placeholder="Type your message or use microphone..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyPress}
                        disabled={loading}
                    />
                    <button
                        onClick={handleSendMessage}
                        className="bot-send-btn"
                        disabled={loading}
                    >
                        {loading ? "..." : "Send"}
                    </button>
                    <button
                        onClick={toggleListening}
                        className="bot-mic-btn"
                        disabled={loading}
                    >
                        {listening ? <FaMicrophoneSlash size={20} /> : <FaMicrophone size={20} />}
                    </button>
                </div>
            </footer>
        </div>
    );

};

export default Bot;
