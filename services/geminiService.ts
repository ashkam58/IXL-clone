import { GoogleGenAI, Type } from "@google/genai";
import { LabGenerationParams, Lab } from '../types';

// NOTE: In a real app, this should be proxied through a backend to protect the key.
// For this demo, we assume the environment variable is injected.
const API_KEY = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const GeminiService = {
  generateLab: async (params: LabGenerationParams): Promise<Lab> => {
    if (!API_KEY) {
      throw new Error("Missing API Key. Please configure process.env.API_KEY");
    }

    const { topic, difficulty, numQuestions } = params;

    const prompt = `
      You are an expert educational coding tutor and illustrator.
      Create an interactive HTML/CSS/JS learning widget AND a cartoon-style educational infographic for a Grade ${topic.grade} student.
      
      Subject: ${topic.subject}
      Topic: ${topic.name} (${topic.category})
      Description: ${topic.description}
      Pedagogical Goal: ${topic.basePrompt}
      
      Requirements:
      1. **Lab Widget**:
         - Difficulty Level: ${difficulty}
         - Generate exactly ${numQuestions} distinct questions/problems.
         - The UI must be kid-friendly, colorful, and responsive.
         - The JavaScript must handle user input, check answers immediately, provide feedback (Correct/Incorrect), and show a final score summary.
         - **State Persistence**: 
           - The JavaScript MUST check for a global object \`window.IXL_LAB_STATE\` ({ score: number, currentQuestion: number, completed: boolean }) at the start. If present, it MUST resume the game from that exact state (skip already answered questions, set initial score).
         - **Communication**:
           - The JavaScript MUST send a message to the parent window whenever the user answers a question or the game state changes.
           - Use: \`window.parent.postMessage({ type: 'IXL_LAB_PROGRESS', score: currentScore, currentQuestion: nextQuestionIndex, total: ${numQuestions} }, '*')\`
         - No external libraries (React, jQuery) for the widget logic.
      
      2. **Lesson Infographic (lessonHtml)**:
         - Create a separate HTML string that acts as a "Study Guide" or "Infographic".
         - Style it like a cartoon or comic strip using CSS and emojis/SVGs.
         - Explain the concept simply and visually BEFORE they play the game.
         - Use bright colors, large fonts, and fun containers.
         - You CAN use Tailwind CSS classes in this HTML as the environment supports it.
         - Include a "Fun Fact" or "Pro Tip" section.

      3. Return ONLY a valid JSON object with keys "html", "css", "js", "lessonHtml".
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              html: { type: Type.STRING, description: "The HTML structure for the interactive lab game (body content only)" },
              css: { type: Type.STRING, description: "CSS styles for the lab game" },
              js: { type: Type.STRING, description: "JavaScript logic for the lab game" },
              lessonHtml: { type: Type.STRING, description: "Complete HTML content (body only) for the cartoon-style infographic lesson" }
            },
            required: ["html", "css", "js", "lessonHtml"]
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("No response from Gemini");

      const code = JSON.parse(text);

      return {
        id: `lab-${Date.now()}`,
        topicId: topic.topicId,
        difficulty: params.difficulty as any,
        numQuestions: params.numQuestions,
        code: code,
        createdAt: new Date().toISOString()
      };
    } catch (error) {
      console.error("Gemini Generation Error:", error);
      throw error;
    }
  }
};