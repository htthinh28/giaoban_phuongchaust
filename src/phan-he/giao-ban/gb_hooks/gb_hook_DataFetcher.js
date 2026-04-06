import { useState, useEffect } from 'react';
import { layDuLieu } from '../gb_components/gb_shared/TienIchLuuTru';

export const useGBData = (refreshInterval = 30000) => {
  const [loading, setLoading] = useState(true);
  const [danhSachKhoa, setDanhSachKhoa] = useState([]);

  const fetchData = async () => {
    try {
      // Giả lập lấy danh sách báo cáo từ các khoa (Sản, Nhi, Đa khoa...)
      // Sau này sẽ thay bằng API thực từ gb_api_GiaoBan.js
      const data = await layDuLieu('DS_BAO__CAO_KHOA_PHONG', [
        { id: 'K01', ten: 'KHOA SẢN', trangThai: 'Đã gửi', thoiGian: '07:30', bsTruc: 'BS. Nguyễn Văn A', caSanh: 3, benhNang: 1 },
        { id: 'K02', ten: 'KHOA NHI', trangThai: 'Đã gửi', thoiGian: '07:45', bsTruc: 'BS. Trần Thị B', caSanh: 0, benhNang: 2 },
        { id: 'K03', ten: 'KHOA ĐA KHOA', trangThai: 'Chưa gửi', thoiGian: '--:--', bsTruc: 'BS. Lê Văn C', caSanh: 0, benhNang: 0 },
      ]);
      setDanhSachKhoa(data);
    } catch (error) {
      console.error("Lỗi fetch dữ liệu giao ban:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const timer = setInterval(fetchData, refreshInterval);
    return () => clearInterval(timer);
  }, [refreshInterval]);

  return { danhSachKhoa, loading, refetch: fetchData };
};