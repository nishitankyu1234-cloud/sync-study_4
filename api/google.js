import { GoogleGenAI } from "@google/genai";

export default async function handler(req, res) {
  // 1. 環境変数から5つのAPIキーを取得
  const apiKeys = [
    process.env.GOOGLE_API_KEY_1,
    process.env.GOOGLE_API_KEY_2,
    process.env.GOOGLE_API_KEY_3,
    process.env.GOOGLE_API_KEY_4,
    process.env.GOOGLE_API_KEY_5
  ].filter(Boolean);

  if (apiKeys.length === 0) {
    return res.status(500).json({ error: 'API keys are not configured.' });
  }

  // 2. ランダムにキーを選択（ローテーション）
  const selectedKey = apiKeys[Math.floor(Math.random() * apiKeys.length)];
  const genAI = new GoogleGenAI(selectedKey);

  // 3. リクエストボディから必要な情報を取得
  const { action, model, contents, config, history, message } = req.body;

  try {
    if (action === 'generateContent') {
      const aiModel = genAI.getGenerativeModel({ 
        model: model || 'gemini-3-flash-preview',
        systemInstruction: config?.systemInstruction
      });
      const result = await aiModel.generateContent({
        contents: contents || [{ role: 'user', parts: [{ text: message }] }],
        generationConfig: {
          responseMimeType: config?.responseMimeType,
          responseSchema: config?.responseSchema
        }
      });
      const response = await result.response;
      return res.status(200).json({ text: response.text() });
    } 
    
    if (action === 'chat') {
      // チャット（ストリーミングなしの簡易版または一括取得）
      const aiModel = genAI.getGenerativeModel({ 
        model: model || 'gemini-3.1-pro-preview',
        systemInstruction: config?.systemInstruction
      });
      const chat = aiModel.startChat({
        history: history,
        generationConfig: {
          tools: config?.tools,
          thinkingConfig: config?.thinkingConfig
        }
      });
      const result = await chat.sendMessage(message);
      const response = await result.response;
      return res.status(200).json({ text: response.text() });
    }

    return res.status(400).json({ error: 'Invalid action' });
  } catch (error) {
    console.error('Gemini API Error:', error);
    return res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
}
