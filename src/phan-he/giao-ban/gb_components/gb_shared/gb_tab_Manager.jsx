import React from 'react';

// Import chính xác 4 file Tab hiện có
import GB_Tab_DashboardAI from '../gb_tabs/gb_tab_DashboardAI.jsx';
import GB_Tab_FormNhapLieu from '../gb_tabs/gb_tab_FormNhapLieu.jsx';
import GB_Tab_BenhTheoDoi from '../gb_tabs/gb_tab_BenhTheoDoi.jsx';
import GB_Tab_ThongBao from '../gb_tabs/gb_tab_ThongBao.jsx';

export default function GB_Tab_Manager({ currentTab }) {
  switch (currentTab) {
    case 'DASHBOARD': return <GB_Tab_DashboardAI />;
    case 'NHAP_LIEU': return <GB_Tab_FormNhapLieu />;
    case 'BENH_NANG': return <GB_Tab_BenhTheoDoi />;
    case 'THONG_BAO': return <GB_Tab_ThongBao />;
    default: return <GB_Tab_DashboardAI />;
  }
}