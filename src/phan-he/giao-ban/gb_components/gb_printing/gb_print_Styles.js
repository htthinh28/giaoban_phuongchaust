/**
 * FILE: gb_print_Styles.js
 * SỬA LỖI #1: Thêm export GB_PRINT_CSS_STRING (alias của printStyles)
 * để gb_print_TemplateVien.jsx import được đúng tên.
 * Giữ nguyên export printStyles để gb_service_Printing.js không bị ảnh hưởng.
 */

export const printStyles = `
  @media print {
    /* Ẩn toàn bộ các yếu tố UI của App */
    nav, aside, button, .no-print { display: none !important; }
    
    @page {
      size: A4;
      margin: 0;
    }

    body {
      margin: 0;
      padding-left: 3.5cm; /* Lề trái chuẩn đóng tập hồ sơ JCI */
      padding-right: 2cm;
      padding-top: 2cm;
      padding-bottom: 2cm;
      font-family: "Times New Roman", Times, serif;
      font-size: 14pt;
      line-height: 1.5;
      color: #000;
    }

    .gb-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 15px;
    }

    .gb-table th, .gb-table td {
      border: 1px solid black;
      padding: 8px;
      text-align: left;
      font-size: 13pt;
    }

    .text-center { text-align: center; }
    .font-bold { font-weight: bold; }
    .page-break { page-break-before: always; }
  }
`;

// ALIAS: Tên này được dùng trong gb_print_TemplateVien.jsx
// Hai tên trỏ về cùng một chuỗi CSS — không tốn thêm bộ nhớ
export const GB_PRINT_CSS_STRING = printStyles;