/**
 * FILE: dich-vu-gemini-ai.js
 *
 * BƯỚC 6 — BẢO MẬT API KEY:
 * ─────────────────────────────────────────────────────────────────────────
 * TRƯỚC: API key Gemini hardcode trong hàm → lộ trong bundle JS
 *
 * SAU:   Đọc từ EXPO_PUBLIC_GEMINI_API_KEY trong .env
 *
 * BỔ SUNG:
 *   - Retry tự động 1 lần nếu gặp lỗi mạng thoáng qua
 *   - Timeout 15 giây để không treo app
 *   - Validate response trước khi trả về
 *   - Thông báo lỗi khác nhau theo loại lỗi (key sai, hết quota, mất mạng)
 * ─────────────────────────────────────────────────────────────────────────
 */

// ── ĐỌC API KEY TỪ BIẾN MÔI TRƯỜNG ──────────────────────────────────────────
const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const GEMINI_MODEL   = 'gemini-flash-least';
const GEMINI_URL     = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const TIMEOUT_MS     = 15000; // 15 giây

// Kiểm tra key khi module load
if (!GEMINI_API_KEY) {
  console.error(
    '[Gemini AI] ⛔ Thiếu EXPO_PUBLIC_GEMINI_API_KEY trong file .env\n' +
    '👉 Lấy key tại: https://aistudio.google.com/app/apikey'
  );
}

// ── HELPER: Fetch với timeout ─────────────────────────────────────────────────
const fetchWithTimeout = (url, options, timeoutMs = TIMEOUT_MS) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(timer));
};

// ── HELPER: Phân tích loại lỗi ───────────────────────────────────────────────
const phanTichLoiAI = (error, status) => {
  if (error.name === 'AbortError')
    return 'Kết nối AI quá chậm (timeout 15s). Vui lòng thử lại.';
  if (!GEMINI_API_KEY)
    return 'Chưa cấu hình API Key AI. Liên hệ quản trị hệ thống.';
  if (status === 400)
    return 'Nội dung yêu cầu không hợp lệ. Vui lòng thử lại với nội dung khác.';
  if (status === 403)
    return 'API Key AI không hợp lệ hoặc đã hết hạn. Liên hệ quản trị hệ thống.';
  if (status === 429)
    return 'Hệ thống AI đang quá tải. Vui lòng thử lại sau 30 giây.';
  if (status >= 500)
    return 'Máy chủ Google AI đang gặp sự cố. Vui lòng thử lại sau.';
  return 'Không thể kết nối với AI. Kiểm tra kết nối mạng nội bộ.';
};

/**
 * Gọi Gemini AI để phân tích lâm sàng / tổng hợp báo cáo.
 *
 * @param {string} prompt  - Câu hỏi / nội dung cần AI phân tích
 * @param {object} options - Tùy chọn: { maxTokens, temperature, retry }
 * @returns {Promise<string>} - Câu trả lời dạng text
 */
export const goiAiPhanTichLamSang = async (prompt, options = {}) => {
  const {
    maxTokens   = 1024,
    temperature = 0.4,   // Thấp hơn = ổn định hơn, phù hợp với dữ liệu y tế
    retry       = true   // Tự retry 1 lần nếu lỗi mạng thoáng qua
  } = options;

  if (!GEMINI_API_KEY) {
    return 'Chưa cấu hình API Key AI. Liên hệ quản trị hệ thống.';
  }

  if (!prompt?.trim()) {
    return 'Không có nội dung để phân tích.';
  }

  const requestBody = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      maxOutputTokens: maxTokens,
      temperature:     temperature,
      topP:            0.8,
    },
    // Cài đặt an toàn cho môi trường y tế
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT',        threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_HATE_SPEECH',       threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' }
    ]
  };

  const callAPI = async () => {
    const response = await fetchWithTimeout(
      `${GEMINI_URL}?key=${GEMINI_API_KEY}`,
      {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(requestBody)
      },
      TIMEOUT_MS
    );

    // Xử lý HTTP error
    if (!response.ok) {
      const loiText = phanTichLoiAI(new Error(), response.status);
      console.error(`[Gemini AI] HTTP ${response.status}:`, loiText);
      throw Object.assign(new Error(loiText), { status: response.status });
    }

    const data = await response.json();

    // Validate cấu trúc response
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      // Kiểm tra xem có bị block bởi safety filter không
      const blockReason = data?.candidates?.[0]?.finishReason;
      if (blockReason === 'SAFETY') {
        return 'Nội dung phân tích bị từ chối bởi bộ lọc an toàn AI. Vui lòng điều chỉnh câu hỏi.';
      }
      throw new Error('Response AI không hợp lệ: thiếu text');
    }

    return text;
  };

  // ── Thực thi với retry ────────────────────────────────────────────────────
  try {
    return await callAPI();
  } catch (error) {
    // Retry 1 lần cho lỗi mạng thoáng qua (không retry lỗi 4xx)
    if (retry && (!error.status || error.status >= 500)) {
      console.warn('[Gemini AI] Lỗi lần 1, đang retry...', error.message);
      await new Promise(r => setTimeout(r, 2000)); // Chờ 2 giây
      try {
        return await callAPI();
      } catch (retryError) {
        console.error('[Gemini AI] Lỗi sau retry:', retryError.message);
        return phanTichLoiAI(retryError, retryError.status);
      }
    }

    console.error('[Gemini AI] Lỗi:', error.message);
    return phanTichLoiAI(error, error.status);
  }
};

/**
 * Kiểm tra kết nối AI — dùng trong màn hình cài đặt hoặc health check.
 * @returns {Promise<{ ok: boolean, message: string, latencyMs: number }>}
 */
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