// Giả lập lưu trữ trạng thái đăng nhập
let thongTinNguoiDung = {
  ten: "Bác sĩ Phương Châu",
  chucVu: "QUAN_LY",
  maNV: "PC001"
};

export const layThongTinNguoiDung = () => thongTinNguoiDung;

export const capNhatNguoiDung = (moi) => {
  thongTinNguoiDung = { ...thongTinNguoiDung, ...moi };
};