/**
 * Tính BMI theo chuẩn WHO cho người Châu Á
 * Công thức: $BMI = \frac{W}{H^2}$ (W tính bằng kg, H tính bằng mét)
 */
export const tinhBmiChuan = (canNang, chieuCaoCm) => {
  const chieuCaoMet = chieuCaoCm / 100;
  const bmi = canNang / (chieuCaoMet * chieuCaoMet);
  
  let phanLoai = "";
  if (bmi < 18.5) phanLoai = "Gầy";
  else if (bmi < 23) phanLoai = "Bình thường";
  else if (bmi < 25) phanLoai = "Tiền béo phì";
  else phanLoai = "Béo phì";

  return { chiSo: bmi.toFixed(2), phanLoai };
};

/**
 * Tính nhu cầu năng lượng cơ bản (BMR) theo công thức Mifflin-St Jeor
 */
export const tinhBmrChuan = (canNang, chieuCao, tuoi, gioiTinh) => {
  if (gioiTinh === "Nam") {
    return 10 * canNang + 6.25 * chieuCao - 5 * tuoi + 5;
  }
  return 10 * canNang + 6.25 * chieuCao - 5 * tuoi - 161;
};