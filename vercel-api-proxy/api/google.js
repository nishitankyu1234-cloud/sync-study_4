export default async function handler(req, res) {
  // 環境変数から5つのAPIキーを取得し、設定されているものだけを配列にする
  const apiKeys = [
    process.env.GOOGLE_API_KEY_1,
    process.env.GOOGLE_API_KEY_2,
    process.env.GOOGLE_API_KEY_3,
    process.env.GOOGLE_API_KEY_4,
    process.env.GOOGLE_API_KEY_5
  ].filter(Boolean);

  // APIキーが1つも設定されていない場合のエラーハンドリング
  if (apiKeys.length === 0) {
    return res.status(500).json({ error: 'Google API keys are not configured on the server.' });
  }

  // リクエストごとにランダムにキーを選択（ローテーションの実現）
  // Vercel Serverless Function はステートレスなため、ランダム選択が最も確実で安全に分散できます。
  const randomIndex = Math.floor(Math.random() * apiKeys.length);
  const selectedKey = apiKeys[randomIndex];

  try {
    // クライアント（フロントエンド）から送られてきたパラメータを取得
    const { query } = req.query;
    
    /* 
      ======================================================
      ここに実際のGoogle APIを呼び出す処理を書きます。
      ======================================================
      例: Google Maps Timezone APIの場合
      const apiUrl = `https://maps.googleapis.com/maps/api/timezone/json?location=39.6,-119.6&timestamp=1331161200&key=${selectedKey}`;
      const response = await fetch(apiUrl);
      const data = await response.json();
      return res.status(200).json(data);
    */

    // 今回は安全なデモ用として、キーを保護したまま「どのキーが選ばれたか（番号のみ）」を返します
    res.status(200).json({
      message: 'Successfully called Google API via Vercel Serverless Function.',
      queryReceived: query || 'No query provided',
      usedKeyIndex: randomIndex + 1, // 1〜5のどれが使われたか
      // 注意: selectedKey(実際のAPIキー文字列)は絶対にレスポンスに含めないでください！
    });
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({ error: 'Failed to fetch data from Google API' });
  }
}
