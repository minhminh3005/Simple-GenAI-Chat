import { GoogleGenerativeAI } from "@google/generative-ai";

export async function* streamMessage(history, apiKey, modelName = "gemini-1.5-flash") {
    if (!apiKey) {
        yield* simulateMockStream();
        return;
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: modelName || "gemini-1.5-flash" });

    const chatHistory = history.slice(0, -1).map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
    }));

    const lastMessage = history[history.length - 1].content;

    try {
        const chat = model.startChat({
            history: chatHistory,
            generationConfig: {
                maxOutputTokens: 8000,
            },
        });

        const result = await chat.sendMessageStream(lastMessage);

        for await (const chunk of result.stream) {
            const chunkText = chunk.text();
            yield chunkText;
        }
    } catch (error) {
        console.error("Gemini SDK Error:", error);
        throw transformError(error);
    }
}

export async function sendMessage(history, apiKey, modelName = "gemini-1.5-flash") {
    let text = "";
    for await (const chunk of streamMessage(history, apiKey, modelName)) {
        text += chunk;
    }
    return text;
}

export async function getAvailableModels(apiKey) {
    if (!apiKey) return [];
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        if (!response.ok) throw new Error("Failed");
        const data = await response.json();
        return data.models
            ?.filter(m => m.supportedGenerationMethods?.includes("generateContent"))
            ?.map(m => m.name.replace("models/", "")) || [];
    } catch (e) {
        return [];
    }
}

function transformError(error) {
    const msg = error.message || "";
    if (msg.includes("429") || msg.includes("quota")) {
        return new Error("Quota exceeded. Please try a different model (like gemini-1.5-flash).");
    }
    if (msg.includes("not found")) {
        return new Error("Model not found. Please select a valid model.");
    }
    return error;
}

async function* simulateMockStream() {
    const response = "I am a Mock Gemini (Simulation). Streaming is working! Add a valid API Key to chat with real models.";
    const chunks = response.split(" ");
    for (const chunk of chunks) {
        yield chunk + " ";
        await new Promise(r => setTimeout(r, 100));
    }
}
