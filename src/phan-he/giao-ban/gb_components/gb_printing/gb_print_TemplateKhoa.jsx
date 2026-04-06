/**
 * TEMPLATE IN BIÊN BẢN GIAO BAN KHOA (CHUẨN HÀNH CHÍNH & JCI)
 * Đặc tính: Times New Roman 14, Dãn dòng 1.5, Lề trái 3.5cm
 */

export const generateHtmlKhoa = (tenKhoa, data, styles, thoiGianIn) => {
  const ngayHienTai = new Date();
  
  // Xử lý danh sách người bệnh nặng/theo dõi sát
  const danhSachBenhNhan = data.dsBenhNhan || [];

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          /* Nhúng toàn bộ Stylesheet bác sĩ đã định nghĩa */
          ${styles}
          
          /* Bổ sung định dạng đặc thù cho biên bản khoa */
          @page { size: A4; margin: 0; }
          body { 
            font-family: "Times New Roman", Times, serif; 
            font-size: 14pt; 
            line-height: 1.5; 
            padding-left: 3.5cm; /* Lề trái chuẩn lưu trữ hồ sơ */
            padding-right: 2cm;
            padding-top: 2cm;
            padding-bottom: 2cm;
          }
          .hospital-name { font-weight: bold; text-transform: uppercase; font-size: 14pt; }
          .dept-name { font-weight: bold; text-transform: uppercase; font-size: 13pt; margin-top: 5px; }
          .report-title { font-weight: bold; font-size: 18pt; text-align: center; margin-top: 30px; margin-bottom: 5px; }
          .report-date { font-style: italic; text-align: center; margin-bottom: 30px; }
          
          .gb-table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          .gb-table th, .gb-table td { border: 1px solid black; padding: 8px; text-align: left; vertical-align: top; }
          .gb-table th { text-align: center; background-color: #f2f2f2; }
          
          .signature-section { display: flex; justify-content: space-between; margin-top: 50px; page-break-inside: avoid; }
          .sig-box { text-align: center; width: 45%; }
          .sig-title { font-weight: bold; text-transform: uppercase; }
          .sig-sub { font-style: italic; font-size: 12pt; }
        </style>
      </head>
      <body>
        <div style="text-align: center; width: 100%;">
          <div class="hospital-name">BỆNH VIỆN QUỐC TẾ PHƯƠNG CHÂU</div>
          <div class="dept-name">KHOA: ${tenKhoa.toUpperCase()}</div>
          <div style="margin: 5px auto; width: 150px; border-top: 1px solid black;"></div>
        </div>

        <div class="report-title">BIÊN BẢN GIAO BAN LÂM SÀNG</div>
        <div class="report-date">
          Ngày ${ngayHienTai.getDate()} tháng ${ngayHienTai.getMonth() + 1} năm ${ngayHienTai.getFullYear()}
        </div>

        <div class="section">
          <b>I. TÌNH HÌNH CHUNG TRONG CA TRỰC:</b>
          <div style="margin-left: 0.5cm;">
            <div>- Tổng số người bệnh hiện diện: ${data.hienDien || '......'}</div>
            <div>- Số người bệnh nhập viện mới: ${data.nhapVien || '......'}</div>
            <div>- Số người bệnh xuất viện/chuyển viện: ${data.xuatVien || '......'}</div>
          </div>
        </div>

        <div class="section" style="margin-top: 20px;">
          <b>II. DANH SÁCH NGƯỜI BỆNH NẶNG/THEO DÕI SÁT:</b>
          <table class="gb-table">
            <thead>
              <tr>
                <th style="width: 8%;">STT</th>
                <th style="width: 25%;">Họ tên BN (Tuổi)</th>
                <th style="width: 47%;">Chẩn đoán & Diễn biến</th>
                <th style="width: 20%;">Mức độ</th>
              </tr>
            </thead>
            <tbody>
              ${danhSachBenhNhan.length > 0 
                ? danhSachBenhNhan.map((bn, idx) => `
                    <tr>
                      <td style="text-align: center;">${idx + 1}</td>
                      <td>${bn.hoTen} (${bn.tuoi}t)</td>
                      <td>${bn.chanDoan} - ${bn.tinhTrang}</td>
                      <td style="text-align: center;">${bn.mucDo?.label || 'Theo dõi'}</td>
                    </tr>
                  `).join('')
                : `<tr><td colspan="4" style="text-align: center; font-style: italic;">Không có diễn biến bệnh nặng trong ca trực</td></tr>`
              }
            </tbody>
          </table>
        </div>

        <div class="section" style="margin-top: 20px;">
          <b>III. Ý KIẾN CHỈ ĐẠO CỦA LÃNH ĐẠO KHOA:</b>
          <div style="min-height: 80px;">
            ${data.chiDao || '........................................................................................................'}
          </div>
        </div>

        <div class="signature-section">
          <div class="sig-box">
            <div class="sig-title">LÃNH ĐẠO KHOA</div>
            <div class="sig-sub">(Ký và ghi rõ họ tên)</div>
          </div>
          <div class="sig-box">
            <div class="sig-title">NGƯỜI LẬP BẢNG</div>
            <div class="sig-sub">(Ký và ghi rõ họ tên)</div>
          </div>
        </div>

        <div style="position: fixed; bottom: 0.5cm; right: 0.5cm; font-size: 8pt; color: #666;">
          Giờ in: ${thoiGianIn} | Hệ thống Giao ban Phương Châu
        </div>
      </body>
    </html>
  `;
};