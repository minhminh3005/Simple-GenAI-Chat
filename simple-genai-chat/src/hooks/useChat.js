
import { useState, useCallback, useEffect } from 'react';
import { streamMessage, getAvailableModels } from '../lib/gemini-client';

export function useChat() {
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const [error, setError] = useState(null);
    const [apiKey, setApiKey] = useState(localStorage.getItem('gemini_api_key') || '');
    const [model, setModel] = useState(localStorage.getItem('gemini_model') || 'gemini-1.5-flash');
    const [availableModels, setAvailableModels] = useState([]);

    const updateApiKey = (key) => {
        setApiKey(key);
        localStorage.setItem('gemini_api_key', key);
        if (key) {
            getAvailableModels(key).then(setAvailableModels);
        }
    };

    const updateModel = (newModel) => {
        setModel(newModel);
        localStorage.setItem('gemini_model', newModel);
    };

    useEffect(() => {
        if (apiKey && availableModels.length === 0) {
            getAvailableModels(apiKey).then(setAvailableModels);
        }
    }, [apiKey]);

    const addMessage = useCallback(async (content) => {
        // Add user message
        const userMsg = { role: 'user', content };
        const newHistory = [...messages, userMsg];

        setMessages(newHistory);
        setIsLoading(true);
        setError(null);

        try {
            setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

            let fullContent = "";
            const stream = streamMessage(newHistory, apiKey, model);

            for await (const chunk of stream) {
                fullContent += chunk;
                setMessages(prev => {
                    const last = prev[prev.length - 1];
                    if (last.role === 'assistant') {
                        return [...prev.slice(0, -1), { ...last, content: fullContent }];
                    }
                    return prev;
                });
            }
        } catch (err) {
            setError(err.message);
            setMessages(prev => {
                const last = prev[prev.length - 1];
                if (last.role === 'assistant' && last.content === '') {
                    return [...prev.slice(0, -1), { ...last, content: `Error: ${err.message}` }];
                }
                return [...prev, { role: 'assistant', content: `Error: ${err.message}` }];
            });
        } finally {
            setIsLoading(false);
        }
    }, [messages, apiKey, model]);

    const clearChat = () => setMessages([]);

    return {
        messages,
        isLoading,
        error,
        apiKey,
        model,
        availableModels,
        updateApiKey,
        updateModel,
        addMessage,
        clearChat
    };
}
