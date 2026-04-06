import * as Print from 'expo-print';
import { layDuLieu } from '../gb_components/gb_shared/TienIchLuuTru';

export const handleInBienBanGiaoBan = async () => {
  // 1. THU THẬP DỮ LIỆU TỪ CÁC KHO
    const chiDaoBGD = await Promise.resolve(layDuLieu('CH\u1ec8_\u0110\u1ea0O_\u0110ANG_CH\u1ea0Y', []));
  const dataMarketing = await Promise.resolve(layDuLieu('PC_FORM_MARKETING_DATA', {}));
  const dataAnNinh = await Promise.resolve(layDuLieu('DATA_GB_AN NINH', {}));
  // (Bác sĩ có thể thêm tiếp các phòng ban khác tại đây...)

  const ngayIn = new Date().toLocaleDateString('vi-VN');
  const gioIn = new Date().toLocaleTimeString('vi-VN');

  // 2. THIẾT KẾ MẪU HTML (PHONG CÁCH PHƯƠNG CHÂU)
  const htmlContent = `
    <html>
      <head>
        <style>
          body { font-family: 'Arial'; padding: 20px; color: #1e293b; }
          .header { display: flex; justify-content: space-between; border-bottom: 2px solid #E3007B; padding-bottom: 10px; }
          .logo-box { color: #E3007B; font-weight: bold; font-size: 18px; }
          .title-box { text-align: center; flex: 1; }
          h1 { font-size: 22px; margin: 0; color: #1e293b; }
          .meta { font-size: 12px; font-style: italic; margin-top: 5px; }
          
          .section { margin-top: 20px; }
          .section-title { background: #F1F5F9; padding: 8px; font-weight: bold; color: #0369A1; text-transform: uppercase; border-left: 4px solid #E3007B; }
          .content-box { padding: 10px; border: 1px solid #E2E8F0; border-top: none; line-height: 1.6; }
          
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th, td { border: 1px solid #CBD5E1; padding: 8px; text-align: left; font-size: 13px; }
          th { background-color: #f8fafc; }

          .footer { margin-top: 50px; display: flex; justify-content: space-around; text-align: center; }
          .sig-box { width: 200px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo-box">TĐYT PHƯƠNG CHÂU</div>
          <div class="title-box">
            <h1>BIÊN BẢN GIAO BAN TOÀN VIỆN</h1>
            <div class="meta">Ngày lập: ${ngayIn} - Giờ in: ${gioIn}</div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">I. CHỈ ĐẠO TỪ BAN GIÁM ĐỐC (VĂN BẢN HIỆU LỰC)</div>
          <div class="content-box">
            ${chiDaoBGD.length > 0 ? 
              `<ul>${chiDaoBGD.map(i => `<li><b>${i.unit}:</b> ${i.content}</li>`).join('')}</ul>` : 
              '<i>Không có chỉ đạo mới.</i>'}
          </div>
        </div>

        <div class="section">
          <div class="section-title">II. BÁO CÁO KHỐI VẬN HÀNH</div>
          <table>
            <tr>
              <th width="20%">Bộ phận</th>
              <th>Nội dung báo cáo trọng tâm</th>
              <th width="20%">Sự cố / Đề xuất</th>
            </tr>
            <tr>
              <td>Marketing</td>
              <td>KPI hoàn thành: ${dataMarketing.statsList?.reduce((a, b) => a + (Number(b.value) || 0), 0) || 0} sản phẩm.</td>
              <td>${dataMarketing.suCo || 'Ổn định'}</td>
            </tr>
            <tr>
              <td>An ninh</td>
              <td>${dataAnNinh.kpi || 'Báo cáo trống'}</td>
              <td>${dataAnNinh.suCo || 'Bình thường'}</td>
            </tr>
          </table>
        </div>

        <div class="footer">
          <div class="sig-box">
            <b>THƯ KÝ GIAO BAN</b><br><br><br><br>
            (Ký và ghi rõ họ tên)
          </div>
          <div class="sig-box">
            <b>TRỰC LÃNH ĐẠO</b><br><br><br><br>
            (Ký và ghi rõ họ tên)
          </div>
        </div>
      </body>
    </html>
  `;

  // 3. THỰC THI LỆNH IN
  try {
    await Print.printAsync({ html: htmlContent });
  } catch (error) {
    console.error("Lỗi in ấn:", error);
  }
};