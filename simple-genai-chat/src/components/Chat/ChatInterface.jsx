
import { useRef, useEffect, useState } from 'react';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import { useChat } from '../../hooks/useChat';
import styles from './ChatInterface.module.css';

export default function ChatInterface() {
    const { messages, isLoading, apiKey, updateApiKey, model, updateModel, availableModels, addMessage, clearChat } = useChat();
    const messagesEndRef = useRef(null);
    const [showSettings, setShowSettings] = useState(false);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    return (
        <div className={styles.container}>
            {/* Header */}
            <header className={styles.header}>
                <div className={styles.title}>
                    <h1>Simple GenAI Chat</h1>
                    <span className={styles.badge}>{apiKey ? 'Live Mode' : 'Mock Mode'}</span>
                </div>
                <button
                    className={styles.settingsBtn}
                    onClick={() => setShowSettings(!showSettings)}
                >
                    {showSettings ? 'Close Settings' : 'Settings'}
                </button>
            </header>

            {/* Settings Panel */}
            {showSettings && (
                <div className={styles.settingsPanel}>
                    <div className={styles.settingItem}>
                        <label>Gemini API Key</label>
                        <input
                            type="password"
                            value={apiKey}
                            onChange={(e) => updateApiKey(e.target.value)}
                            placeholder="AIzaSy..."
                            className={styles.input}
                        />
                        <p className={styles.helpText}>
                            Leave empty to use Mock Mode (Simulation).
                            <br />
                            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)' }}>Get a free Gemini API Key</a>
                        </p>
                    </div>

                    <div className={styles.settingItem}>
                        <label>AI Model</label>
                        <select
                            value={model}
                            onChange={(e) => updateModel(e.target.value)}
                            className={styles.input}
                        >
                            <optgroup label="Detected Models (From Your Key)">
                                {availableModels.map(m => (
                                    <option key={m} value={m}>{m}</option>
                                ))}
                            </optgroup>
                            <optgroup label="Manual Presets">
                                <option value="gemini-1.5-flash">Gemini 1.5 Flash (Recommended)</option>
                                <option value="gemini-1.5-flash-latest">Gemini 1.5 Flash (Latest)</option>
                                <option value="gemini-1.5-flash-8b">Gemini 1.5 Flash-8B</option>
                                <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
                                <option value="gemini-1.0-pro">Gemini 1.0 Pro</option>
                            </optgroup>
                        </select>
                        <p className={styles.helpText}>
                            If one model fails, try another.
                        </p>
                    </div>
                    <button onClick={clearChat} className={styles.clearBtn}>
                        Clear History
                    </button>
                </div>
            )}

            {/* Messages Area */}
            <div className={styles.messagesArea}>
                {messages.length === 0 && (
                    <div className={styles.emptyState}>
                        <h2>Welcome to GenAI Chat!</h2>
                        <p>Type a message below to start a conversation.</p>
                        {!apiKey && <p className={styles.mockNote}>Running in Mock Mode because no API key is set.</p>}
                    </div>
                )}

                {messages.map((msg, index) => (
                    <MessageBubble key={index} role={msg.role} content={msg.content} />
                ))}

                {isLoading && (
                    <div className={styles.loadingIndicator}>
                        <div className={styles.dot}></div>
                        <div className={styles.dot}></div>
                        <div className={styles.dot}></div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <ChatInput onSendMessage={addMessage} disabled={isLoading} />
        </div>
    );
}
