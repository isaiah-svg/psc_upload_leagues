import { GoogleGenAI } from "@google/genai";

const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        console.warn("Gemini API Key is missing");
        return null;
    }
    return new GoogleGenAI({ apiKey });
}

export const getMatchAnalysis = async (matchTitle: string, homeTeam: string, awayTeam: string): Promise<string> => {
    const ai = getClient();
    if (!ai) return "AI Analysis unavailable: API Key missing.";

    try {
        const model = 'gemini-3-flash-preview'; // Good for quick text tasks
        const prompt = `
        Analyze the sports matchup between ${homeTeam} and ${awayTeam}. 
        The match title is ${matchTitle}.
        Provide a concise, professional analysis (under 100 words) focusing on:
        1. Historical rivalry or context.
        2. Key factors for victory.
        3. A brief prediction style conclusion.
        Keep the tone exciting and professional like a sports broadcaster.
        `;

        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
        });

        return response.text || "Analysis currently unavailable.";
    } catch (error) {
        console.error("Gemini Error:", error);
        return "Unable to generate analysis at this time.";
    }
};

export const getTeamInsight = async (teamName: string, description: string): Promise<string> => {
    const ai = getClient();
    if (!ai) return "Team Insight unavailable: API Key missing.";

    try {
        const model = 'gemini-3-flash-preview';
        const prompt = `
        Based on the team ${teamName} and the following description: "${description.substring(0, 500)}...",
        generate a short "Identity Insight" card (under 80 words).
        Focus on their playing style, legacy, or what they are known for in the sports world today.
        Use a bold, inspiring tone.
        `;

        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
        });

        return response.text || "Insight currently unavailable.";
    } catch (error) {
        console.error("Gemini Error:", error);
        return "Unable to generate team insight.";
    }
};
