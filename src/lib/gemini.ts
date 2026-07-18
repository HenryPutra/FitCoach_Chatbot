import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY || "";

export const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Initialize Gemini Flash model
export const geminiModel = genAI ? genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite" }) : null;
