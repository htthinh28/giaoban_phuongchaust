import { goiAiPhanTichLamSang } from '../../../api/dich-vu-gemini-ai';

export const thucThiPhepTinh = (values, formula) => {
  try {
    if (!formula) return 0;
    let bieuThuc = formula;
    const keys = Object.keys(values).sort((a, b) => b.length - a.length);
    keys.forEach(key => {
      const val = parseFloat(values[key]) || 0;
      const regex = new RegExp(`\\b${key}\\b`, 'g');
      bieuThuc = bieuThuc.replace(regex, val);
    });
    return new Function(`return (${bieuThuc})`)();
  } catch (_error) {
    return 0;
  }
};

export const phanTichXuHuongAI = async (dataSummary) => {
  const prompt = `Dữ liệu giao ban: ${JSON.stringify(dataSummary)}. Hãy phân tích xu hướng và đề xuất 2 hành động cải tiến chuẩn JCI cho bệnh viện.`;
  try {
    return await goiAiPhanTichLamSang(prompt);
  } catch (_error) {
    return "Hệ thống AI đang bận, vui lòng thử lại sau.";
  }
};
