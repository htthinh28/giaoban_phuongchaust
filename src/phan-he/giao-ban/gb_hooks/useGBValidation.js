import { Alert } from 'react-native';

/**
 * HOOK: Kiểm định chất lượng dữ liệu Giao ban
 * Đảm bảo tuân thủ đầy đủ cấu trúc SBAR và quy định JCI
 */
export const useGBValidation = () => {
  const kiemTraSBAR = (dataSBAR) => {
    const { s, b, a, r } = dataSBAR;
    const errors = [];

    if (!s?.trim()) errors.push("Tình hình hiện tại (S)");
    if (!b?.trim()) errors.push("Bối cảnh bệnh lý (B)");
    if (!a?.trim()) errors.push("Đánh giá chuyên môn (A)");
    if (!r?.trim()) errors.push("Xử trí & Đề xuất (R)");

    if (errors.length > 0) {
      Alert.alert(
        "Dữ liệu chưa đạt chuẩn JCI",
        `Vui lòng bổ sung các thông tin sau trước khi chốt sổ:\n- ${errors.join("\n- ")}`,
        [{ text: "Đã hiểu" }]
      );
      return false;
    }
    return true;
  };

  return { kiemTraSBAR };
};