import { useState, useEffect } from 'react';

/**
 * HOOK: Kết nối Master Data Khoa Phòng
 * Lấy dữ liệu thực từ danh mục quản trị hệ thống
 */
export const useGBKhoaPhong = (loaiKhoa = 'Lâm sàng') => {
  const [danhSachKhoa, setDanhSachKhoa] = useState([]);

  useEffect(() => {
    // Trong thực tế, đây sẽ là API gọi vào CSDL chung hoặc Redux Store
    // Hiện tại chúng ta giả lập việc import từ qtht_dm_KhoaPhong
    const getMasterData = async () => {
      const dbKhoaPhong = [
        { maKhoa: 'K01', tenKhoa: 'Khoa Sản', loai: 'Lâm sàng' },
        { maKhoa: 'K02', tenKhoa: 'Khoa Nhi', loai: 'Lâm sàng' },
        { maKhoa: 'K03', tenKhoa: 'Khoa Ngoại', loai: 'Lâm sàng' },
        { maKhoa: 'K04', tenKhoa: 'Hồi sức (ICU)', loai: 'Lâm sàng' },
        { maKhoa: 'K05', tenKhoa: 'Xét nghiệm', loai: 'Cận lâm sàng' },
        { maKhoa: 'P01', tenKhoa: 'Phòng Kế hoạch Tổng hợp', loai: 'Phòng ban' },
        { maKhoa: 'P02', tenKhoa: 'Phòng Quản lý Chất lượng', loai: 'Phòng ban' }
      ];

      // Lọc danh sách theo loại khoa (Lâm sàng, Cận lâm sàng, Phòng ban)
      const dataLoc = dbKhoaPhong.filter(k => k.loai === loaiKhoa);
      setDanhSachKhoa(dataLoc);
    };

    getMasterData();
  }, [loaiKhoa]);

  return { danhSachKhoa };
};