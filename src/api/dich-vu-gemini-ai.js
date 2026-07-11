import { daCauHinhGemini, layGeminiApiKey } from '../cau-hinh/bien-moi-truong';

const GEMINI_API_KEY = layGeminiApiKey();
const GEMINI_MODEL = 'gemini-2.0-flash';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const TIMEOUT_MS = 15000;

const fetchWithTimeout = (url, options, timeoutMs = TIMEOUT_MS) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(timer));
};

const phanTichLoiAI = (error, status) => {
  if (error.name === 'AbortError') {
    return 'Kết nối AI quá chậm (timeout 15s). Vui lòng thử lại.';
  }
  if (!daCauHinhGemini()) {
    return 'Chưa cấu hình API Key AI. Liên hệ quản trị hệ thống.';
  }
  if (status === 400) {
    return 'Nội dung yêu cầu không hợp lệ. Vui lòng thử lại với nội dung khác.';
  }
  if (status === 403) {
    return 'API Key AI không hợp lệ hoặc đã hết hạn. Liên hệ quản trị hệ thống.';
  }
  if (status === 429) {
    return 'Hệ thống AI đang quá tải. Vui lòng thử lại sau 30 giây.';
  }
  if (status >= 500) {
    return 'Máy chủ Google AI đang gặp sự cố. Vui lòng thử lại sau.';
  }
  return 'Không thể kết nối với AI. Kiểm tra kết nối mạng nội bộ.';
};

export const goiAiPhanTichLamSang = async (prompt, options = {}) => {
  const {
    maxTokens = 1024,
    temperature = 0.4,
    retry = true,
  } = options;

  if (!daCauHinhGemini()) {
    return 'Chưa cấu hình API Key AI. Liên hệ quản trị hệ thống.';
  }

  if (!prompt?.trim()) {
    return 'Không có nội dung để phân tích.';
  }

  const requestBody = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      maxOutputTokens: maxTokens,
      temperature,
      topP: 0.8,
    },
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
    ],
  };

  const callAPI = async () => {
    const response = await fetchWithTimeout(
      `${GEMINI_URL}?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      },
      TIMEOUT_MS,
    );

    if (!response.ok) {
      const loiText = phanTichLoiAI(new Error(), response.status);
      throw Object.assign(new Error(loiText), { status: response.status });
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      const blockReason = data?.candidates?.[0]?.finishReason;
      if (blockReason === 'SAFETY') {
        return 'Nội dung phân tích bị từ chối bởi bộ lọc an toàn AI. Vui lòng điều chỉnh câu hỏi.';
      }
      throw new Error('Response AI không hợp lệ: thiếu text');
    }

    return text;
  };

  try {
    return await callAPI();
  } catch (error) {
    if (retry && (!error.status || error.status >= 500)) {
      await new Promise((r) => setTimeout(r, 2000));
      try {
        return await callAPI();
      } catch (retryError) {
        return phanTichLoiAI(retryError, retryError.status);
      }
    }

    return phanTichLoiAI(error, error.status);
  }
};

export const kiemTraKetNoiAI = async () => {
  const start = Date.now();
  try {
    const result = await goiAiPhanTichLamSang('Trả lời đúng 1 từ: OK', { maxTokens: 10, retry: false });
    const ok = !result.toLowerCase().includes('lỗi') && !result.toLowerCase().includes('không thể');
    return { ok, message: ok ? 'Kết nối AI bình thường' : result, latencyMs: Date.now() - start };
  } catch {
    return { ok: false, message: 'Không thể kết nối AI', latencyMs: Date.now() - start };
  }
};
