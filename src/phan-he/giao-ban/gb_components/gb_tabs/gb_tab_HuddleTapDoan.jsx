import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  Platform,
  Alert,
} from 'react-native';
import * as XLSX from 'xlsx';

import { MAU_SAC } from '../../../../cau-hinh/hang-so-he-thong.js';
import {
  HUDDLE_PILLARS,
  buildMetricValue,
  getHuddleSnapshotForRange,
} from '../gb_shared/HuddleStore.jsx';
import { readBenhTheoDoiHistory } from '../gb_shared/BenhTheoDoiStore.jsx';

const parseVnDate = (value = '') => {
  const trimmed = String(value).trim();
  if (!trimmed) return null;
  const [day, month, year] = trimmed.split('/').map((part) => Number(part));
  if (!day || !month || !year) return null;
  const parsed = new Date(year, month - 1, day);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed;
};

const boardGroups = [
  {
    key: 'ngoaiTru',
    title: 'Ngoại trú',
    fields: [
      { key: 'phongKham', label: 'P. Khám' },
      { key: 'ivf', label: 'IVF' },
      { key: 'capCuu', label: 'Cấp cứu' },
    ],
  },
  {
    key: 'nhapVien',
    title: 'Nhập viện',
    fields: [
      { key: 'san', label: 'Sản' },
      { key: 'phu', label: 'Phụ' },
      { key: 'nhi', label: 'Nhi' },
      { key: 'daKhoa', label: 'Đa khoa' },
    ],
  },
  {
    key: 'hoatDong',
    title: 'Hoạt động 24h',
    fields: [
      { key: 'sanhMo', label: 'Sanh mổ' },
      { key: 'sanhThuong', label: 'Sanh thường' },
      { key: 'phauThuat', label: 'Phẫu thuật' },
      { key: 'thuThuat', label: 'Thủ thuật' },
    ],
  },
  {
    key: 'benhNoiTru',
    title: 'Bệnh nội trú hiện có',
    fields: [
      { key: 'ntSanPhu', label: 'NT Sản phụ' },
      { key: 'sanBe', label: 'Sản bé' },
      { key: 'nhi', label: 'Nhi' },
      { key: 'daKhoa', label: 'Đa khoa' },
      { key: 'ccSan', label: 'CC Sản' },
      { key: 'phongSanh', label: 'Phòng sanh' },
      { key: 'cmhs', label: 'CMHS' },
      { key: 'ccDaKhoa', label: 'CC Đa khoa' },
    ],
  },
];

export default function GbTabHuddleTapDoan() {
  const { width } = useWindowDimensions();
  const todayLabel = new Date().toLocaleDateString('vi-VN');
  const [fromDateInput, setFromDateInput] = useState(todayLabel);
  const [toDateInput, setToDateInput] = useState(todayLabel);
  const [appliedRange, setAppliedRange] = useState({ from: todayLabel, to: todayLabel });
  const [snapshot, setSnapshot] = useState(null);
  const [historyItems, setHistoryItems] = useState([]);
  const [errorText, setErrorText] = useState('');

  const loadSnapshot = useCallback(async (range) => {
    const fromDate = parseVnDate(range.from) || new Date();
    const toDate = parseVnDate(range.to) || fromDate;

    const [nextSnapshot, trackingHistory] = await Promise.all([
      getHuddleSnapshotForRange(fromDate, toDate),
      readBenhTheoDoiHistory(),
    ]);

    const fromTime = new Date(nextSnapshot.fromDateKey).getTime();
    const toTime = new Date(nextSnapshot.toDateKey).getTime();
    const filteredHistory = trackingHistory
      .filter((item) => {
        const itemTime = new Date(item.dateKey).getTime();
        return itemTime >= fromTime && itemTime <= toTime;
      })
      .sort((left, right) => new Date(right.snapshotAt).getTime() - new Date(left.snapshotAt).getTime())
      .slice(0, 20);

    setSnapshot(nextSnapshot);
    setHistoryItems(filteredHistory);
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      await loadSnapshot(appliedRange);
      if (!mounted) return;
    };

    loadData();
    const timer = setInterval(loadData, 10000);

    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [appliedRange, loadSnapshot]);

  const boardColumnWidth = useMemo(() => {
    if (width < 1080) return '100%';
    return '48.5%';
  }, [width]);

  const totalReports = snapshot?.reports?.length || 0;
  const board = snapshot?.board;

  const handleApplyDate = () => {
    const fromDate = parseVnDate(fromDateInput);
    const toDate = parseVnDate(toDateInput);

    if (!fromDate || !toDate) {
      setErrorText('Ngày không hợp lệ. Vui lòng nhập theo định dạng dd/mm/yyyy cho cả hai mốc.');
      return;
    }

    if (fromDate > toDate) {
      setErrorText('Ngày bắt đầu phải nhỏ hơn hoặc bằng ngày kết thúc.');
      return;
    }

    setErrorText('');
    setAppliedRange({ from: fromDateInput.trim(), to: toDateInput.trim() });
  };

  const handleResetToday = () => {
    setErrorText('');
    setFromDateInput(todayLabel);
    setToDateInput(todayLabel);
    setAppliedRange({ from: todayLabel, to: todayLabel });
  };

  const exportToExcel = () => {
    if (!snapshot) {
      Alert.alert('Thông báo', 'Dữ liệu Huddle đang tải, vui lòng thử lại sau vài giây.');
      return;
    }

    const boardRows = boardGroups.flatMap((group) => {
      const groupData = snapshot.board?.[group.key] || {};
      return group.fields.map((field) => ({
        'Nhóm Huddle': group.title,
        'Chỉ số': field.label,
        'Giá trị tổng hợp': groupData[field.key] || 0,
        'Khoảng thời gian': snapshot.dateRangeLabel,
      }));
    }).concat([
      {
        'Nhóm Huddle': 'Khác',
        'Chỉ số': 'Nội soi tiêu hóa',
        'Giá trị tổng hợp': snapshot.board?.noiSoiTieuHoa?.total || 0,
        'Khoảng thời gian': snapshot.dateRangeLabel,
      },
    ]);

    const reportRows = (snapshot.reports || []).map((report) => ({
      'Trụ cột': HUDDLE_PILLARS.find((pillar) => pillar.key === report.pillarKey)?.title || report.pillarKey,
      'Đơn vị': report.departmentName,
      'Tiêu đề': report.title,
      'Số lần gửi trong giai đoạn': report.submissionCount || 1,
      'Cập nhật cuối': report.updatedAt ? new Date(report.updatedAt).toLocaleString('vi-VN') : '',
      'Chỉ số chính': (report.summaryItems || []).map((item) => `${item.label}: ${item.value}`).join(' | '),
      'Ghi chú': (report.notes || []).join(' | '),
    }));

    const historyRows = (historyItems || []).map((item) => ({
      'Bệnh nhân': item.benhNhan,
      'Khoa': item.khoa,
      'Chẩn đoán': item.chanDoan,
      'Nguồn': item.sourceLabel,
      'Cảnh báo': (item.coCanhBao || []).join(', '),
      'Thời điểm': new Date(item.snapshotAt).toLocaleString('vi-VN'),
    }));

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(boardRows), 'Bang_Huddle');
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(reportRows), 'Bao_cao_tru_cot');
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(historyRows), 'Benh_theo_doi');
    XLSX.writeFile(workbook, `Huddle_TapDoan_${snapshot.fromDateKey}_${snapshot.toDateKey}.xlsx`);
  };

  const buildPrintHtml = () => {
    const boardHtml = boardGroups.map((group) => {
      const groupData = snapshot?.board?.[group.key] || {};
      const headerCells = group.fields.map((field) => `<th>${field.label}</th>`).join('');
      const valueCells = group.fields.map((field) => `<td>${buildMetricValue(groupData[field.key] || 0)}</td>`).join('');
      return `
        <section class="card">
          <h2>${group.title}: ${buildMetricValue(groupData.total || 0)}</h2>
          <div class="time-label">${groupData.timeLabel || ''}</div>
          <table>
            <thead><tr>${headerCells}</tr></thead>
            <tbody><tr>${valueCells}</tr></tbody>
          </table>
        </section>`;
    }).join('');

    const reportHtml = HUDDLE_PILLARS.map((pillar) => {
      const reportItems = snapshot?.reportsByPillar?.find((item) => item.key === pillar.key)?.reports || [];
      const itemsHtml = reportItems.length === 0
        ? '<div class="empty">Chưa có dữ liệu trong giai đoạn này.</div>'
        : reportItems.map((report) => `
            <article class="report-card">
              <div class="report-head">
                <strong>${report.title || report.departmentName}</strong>
                <span>${report.submissionCount || 1} lần gửi</span>
              </div>
              <div class="report-dept">${report.departmentName}</div>
              <ul>${(report.summaryItems || []).map((item) => `<li><b>${item.label}:</b> ${item.value}</li>`).join('')}</ul>
              ${(report.notes || []).length > 0 ? `<p>${report.notes.join(' | ')}</p>` : ''}
            </article>`).join('');

      return `
        <section class="card">
          <h2 style="color:${pillar.color}">${pillar.title}</h2>
          ${itemsHtml}
        </section>`;
    }).join('');

    const historyHtml = historyItems.length === 0
      ? '<div class="empty">Không có ca bệnh theo dõi trong giai đoạn này.</div>'
      : historyItems.map((item) => `
          <article class="history-card">
            <div class="report-head">
              <strong>${item.benhNhan}</strong>
              <span>${item.sourceLabel}</span>
            </div>
            <div>${item.khoa} - ${item.chanDoan || 'Chưa có chẩn đoán'}</div>
            ${(item.coCanhBao || []).length > 0 ? `<div class="flag">${item.coCanhBao.join(' • ')}</div>` : ''}
          </article>`).join('');

    return `
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Huddle Tập đoàn</title>
          <style>
            body { font-family: Arial, sans-serif; color: #0f172a; margin: 24px; }
            h1 { color: #be185d; margin-bottom: 6px; }
            .sub { color: #475569; margin-bottom: 20px; }
            .card { border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 16px; }
            .time-label { margin: 4px 0 10px; color: #64748b; font-style: italic; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: center; }
            th { background: #eff6ff; color: #1e3a8a; }
            .report-card, .history-card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; margin-top: 10px; }
            .report-head { display: flex; justify-content: space-between; gap: 12px; }
            .report-dept { margin: 6px 0; color: #475569; }
            .flag { margin-top: 8px; color: #9a3412; font-weight: 700; }
            .empty { color: #64748b; font-style: italic; }
          </style>
        </head>
        <body>
          <h1>BẢNG HUDDLE TẬP ĐOÀN</h1>
          <div class="sub">Khoảng tổng hợp: ${snapshot?.dateRangeLabel || ''}</div>
          ${boardHtml}
          <section class="card">
            <h2>Nội soi tiêu hóa: ${buildMetricValue(snapshot?.board?.noiSoiTieuHoa?.total || 0)}</h2>
          </section>
          ${reportHtml}
          <section class="card">
            <h2>Bệnh theo dõi trong giai đoạn</h2>
            ${historyHtml}
          </section>
        </body>
      </html>`;
  };

  const handlePrint = async () => {
    try {
      if (!snapshot) {
        Alert.alert('Thông báo', 'Dữ liệu Huddle đang tải, vui lòng thử lại sau vài giây.');
        return;
      }
      const html = buildPrintHtml();
      if (Platform.OS === 'web') {
        const printWindow = globalThis.window?.open('', '_blank');
        if (!printWindow) {
          Alert.alert('Lỗi', 'Trình duyệt đang chặn popup in.');
          return;
        }
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        return;
      }

      const Print = await import('expo-print');
      await Print.printAsync({ html });
    } catch (error) {
      Alert.alert('Lỗi', error?.message || 'Không thể in báo cáo Huddle.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.headerBox}>
        <View style={{ flex: 1 }}>
          <Text style={styles.mainTitle}>BẢNG HUDDLE TẬP ĐOÀN</Text>
          <Text style={styles.subTitle}>Tổng hợp số liệu giao ban, trụ cột trọng yếu và lịch sử bệnh theo dõi theo giai đoạn.</Text>
        </View>
        <View style={styles.headerControls}>
          <View style={styles.rangeRow}>
            <TextInput
              style={styles.dateInput}
              value={fromDateInput}
              onChangeText={setFromDateInput}
              placeholder="Từ ngày"
            />
            <TextInput
              style={styles.dateInput}
              value={toDateInput}
              onChangeText={setToDateInput}
              placeholder="Đến ngày"
            />
          </View>
          <View style={styles.actionButtonsRow}>
            <TouchableOpacity style={styles.btnSecondary} onPress={handleResetToday}>
              <Text style={styles.btnSecondaryText}>Hôm nay</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnApply} onPress={handleApplyDate}>
              <Text style={styles.btnApplyText}>Tổng hợp</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.actionButtonsRow}>
            <TouchableOpacity style={styles.btnOutline} onPress={handlePrint}>
              <Text style={styles.btnOutlineText}>In báo cáo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnOutline} onPress={exportToExcel}>
              <Text style={styles.btnOutlineText}>Xuất Excel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {errorText ? <Text style={styles.errorText}>{errorText}</Text> : null}

      <View style={styles.summaryStrip}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Khoảng báo cáo</Text>
          <Text style={[styles.summaryValue, styles.summaryValueSmall]}>{snapshot?.dateRangeLabel || '--/--/----'}</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Đơn vị tổng hợp</Text>
          <Text style={styles.summaryValue}>{totalReports}</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Lượt gửi dữ liệu</Text>
          <Text style={styles.summaryValue}>{snapshot?.totalSubmissions || 0}</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Ca bệnh theo dõi đã lưu</Text>
          <Text style={styles.summaryValue}>{historyItems.length}</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Nội soi tiêu hóa</Text>
          <Text style={styles.summaryValue}>{buildMetricValue(board?.noiSoiTieuHoa?.total || 0)}</Text>
        </View>
      </View>

      <View style={styles.sectionBox}>
        <Text style={styles.sectionTitle}>Bảng Huddle</Text>
        <View style={styles.boardGrid}>
          {boardGroups.map((group) => {
            const groupData = board?.[group.key] || {};
            return (
              <View key={group.key} style={[styles.boardCard, { width: boardColumnWidth }]}>
                <View style={styles.boardHeadingRow}>
                  <Text style={styles.boardTitle}>{group.title}: {buildMetricValue(groupData.total || 0)}</Text>
                </View>
                <Text style={styles.boardTimeLabel}>{groupData.timeLabel || ''}</Text>

                <View style={styles.boardTableHeader}>
                  {group.fields.map((field) => (
                    <Text key={field.key} style={styles.boardTableHeadCell}>{field.label}</Text>
                  ))}
                </View>
                <View style={styles.boardTableRow}>
                  {group.fields.map((field) => (
                    <Text key={field.key} style={styles.boardTableCell}>{buildMetricValue(groupData[field.key] || 0)}</Text>
                  ))}
                </View>
              </View>
            );
          })}

          <View style={[styles.boardCard, styles.boardCompactCard, { width: boardColumnWidth }]}>
            <Text style={styles.boardTitle}>Nội soi tiêu hóa: {buildMetricValue(board?.noiSoiTieuHoa?.total || 0)}</Text>
            <Text style={styles.boardCompactNote}>Nguồn số liệu do Phòng Kế hoạch tổng hợp cập nhật trong biểu mẫu Huddle.</Text>
          </View>
        </View>
      </View>

      <View style={styles.sectionBox}>
        <Text style={styles.sectionTitle}>5 phần báo cáo và 1 trụ cột tăng trưởng</Text>
        {HUDDLE_PILLARS.map((pillar) => {
          const reportItems = snapshot?.reportsByPillar?.find((item) => item.key === pillar.key)?.reports || [];
          return (
            <View key={pillar.key} style={styles.pillarSection}>
              <View style={[styles.pillarHeader, { borderLeftColor: pillar.color }]}> 
                <Text style={[styles.pillarTitle, { color: pillar.color }]}>{pillar.title}</Text>
                <Text style={styles.pillarCount}>{reportItems.length} đơn vị</Text>
              </View>

              {reportItems.length === 0 ? (
                <View style={styles.emptyReportBox}>
                  <Text style={styles.emptyReportText}>Chưa có đơn vị nào gửi dữ liệu cho phần này.</Text>
                </View>
              ) : (
                reportItems.map((report) => (
                  <View key={report.departmentId} style={styles.reportCard}>
                    <View style={styles.reportHeader}>
                      <Text style={styles.reportTitle}>{report.title || report.departmentName}</Text>
                      <Text style={styles.reportTimestamp}>{new Date(report.updatedAt).toLocaleString('vi-VN')}</Text>
                    </View>
                    <Text style={styles.reportDepartment}>{report.departmentName}</Text>
                    <Text style={styles.reportMeta}>Số lần gửi trong giai đoạn: {report.submissionCount || 1}</Text>

                    <View style={styles.metricGrid}>
                      {(report.summaryItems || []).map((item, index) => (
                        <View key={`${report.departmentId}_${index}`} style={styles.metricItem}>
                          <Text style={styles.metricLabel}>{item.label}</Text>
                          <Text style={[styles.metricValue, item.tone === 'danger' && styles.metricValueDanger]}>{item.value}</Text>
                        </View>
                      ))}
                    </View>

                    {(report.notes || []).length > 0 ? (
                      <View style={styles.notesBox}>
                        {(report.notes || []).map((note, index) => (
                          <Text key={`${report.departmentId}_note_${index}`} style={styles.noteText}>• {note}</Text>
                        ))}
                      </View>
                    ) : null}
                  </View>
                ))
              )}
            </View>
          );
        })}
      </View>

      <View style={styles.sectionBox}>
        <Text style={styles.sectionTitle}>Bệnh theo dõi trong ngày</Text>
        {historyItems.length === 0 ? (
          <View style={styles.emptyReportBox}>
            <Text style={styles.emptyReportText}>Chưa có lịch sử bệnh theo dõi được đồng bộ cho ngày này.</Text>
          </View>
        ) : (
          historyItems.map((item) => (
            <View key={item.fingerprint} style={styles.patientHistoryCard}>
              <View style={styles.patientHistoryHeader}>
                <Text style={styles.patientName}>{item.benhNhan}</Text>
                <Text style={styles.patientSource}>{item.sourceLabel}</Text>
              </View>
              <Text style={styles.patientDiagnosis}>{item.chanDoan || 'Chưa ghi chẩn đoán'}</Text>
              <Text style={styles.patientMeta}>{item.khoa} · {new Date(item.snapshotAt).toLocaleTimeString('vi-VN')}</Text>
              {(item.coCanhBao || []).length > 0 ? (
                <Text style={styles.patientFlags}>{item.coCanhBao.join(' • ')}</Text>
              ) : null}
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  contentContainer: { padding: 16, paddingBottom: 48 },
  headerBox: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 18,
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
  },
  mainTitle: { fontSize: 20, fontWeight: '800', color: '#1E293B', fontFamily: 'System' },
  subTitle: { marginTop: 6, color: '#475569', fontSize: 13, fontFamily: 'System' },
  headerControls: { width: 420, gap: 10 },
  rangeRow: { flexDirection: 'row', gap: 10 },
  dateInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: 'System',
    flex: 1,
  },
  actionButtonsRow: { flexDirection: 'row', gap: 10 },
  btnApply: {
    backgroundColor: MAU_SAC?.chinh || '#E3007B',
    borderRadius: 8,
    alignItems: 'center',
    paddingVertical: 11,
    flex: 1,
  },
  btnApplyText: { color: '#FFF', fontWeight: '700', fontFamily: 'System' },
  btnSecondary: {
    backgroundColor: '#E2E8F0',
    borderRadius: 8,
    alignItems: 'center',
    paddingVertical: 11,
    flex: 1,
  },
  btnSecondaryText: { color: '#0F172A', fontWeight: '700', fontFamily: 'System' },
  btnOutline: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    alignItems: 'center',
    paddingVertical: 11,
    flex: 1,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  btnOutlineText: { color: '#0F172A', fontWeight: '700', fontFamily: 'System' },
  errorText: { color: '#DC2626', marginTop: 10, fontWeight: '600', fontFamily: 'System' },
  summaryStrip: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 16 },
  summaryCard: {
    minWidth: 200,
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
  },
  summaryLabel: { fontSize: 12, color: '#64748B', textTransform: 'uppercase', fontFamily: 'System' },
  summaryValue: { marginTop: 6, fontSize: 22, fontWeight: '800', color: '#0F172A', fontFamily: 'System' },
  summaryValueSmall: { fontSize: 18 },
  sectionBox: {
    marginTop: 18,
    backgroundColor: '#FFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 18,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: '#1E293B', marginBottom: 14, fontFamily: 'System' },
  boardGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  boardCard: {
    backgroundColor: '#FFF7FB',
    borderWidth: 1,
    borderColor: '#F3D6E8',
    borderRadius: 12,
    padding: 14,
  },
  boardCompactCard: { justifyContent: 'center', minHeight: 140 },
  boardHeadingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  boardTitle: { fontSize: 18, fontWeight: '800', color: '#111827', textAlign: 'center', fontFamily: 'System' },
  boardTimeLabel: { fontSize: 12, color: '#6B7280', textAlign: 'center', marginTop: 4, marginBottom: 12, fontStyle: 'italic', fontFamily: 'System' },
  boardTableHeader: { flexDirection: 'row', backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BFDBFE' },
  boardTableHeadCell: {
    flex: 1,
    textAlign: 'center',
    paddingVertical: 8,
    fontWeight: '700',
    color: '#1E3A8A',
    borderRightWidth: 1,
    borderRightColor: '#BFDBFE',
    fontFamily: 'System',
  },
  boardTableRow: { flexDirection: 'row', borderWidth: 1, borderTopWidth: 0, borderColor: '#CBD5E1' },
  boardTableCell: {
    flex: 1,
    textAlign: 'center',
    paddingVertical: 10,
    fontWeight: '700',
    color: '#0F172A',
    borderRightWidth: 1,
    borderRightColor: '#CBD5E1',
    fontFamily: 'System',
  },
  boardCompactNote: { marginTop: 10, textAlign: 'center', color: '#6B7280', fontFamily: 'System' },
  pillarSection: { marginTop: 10 },
  pillarHeader: { borderLeftWidth: 5, paddingLeft: 12, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pillarTitle: { fontSize: 15, fontWeight: '800', fontFamily: 'System' },
  pillarCount: { fontSize: 12, color: '#64748B', fontWeight: '700', fontFamily: 'System' },
  emptyReportBox: { padding: 16, borderRadius: 10, backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0' },
  emptyReportText: { color: '#64748B', fontStyle: 'italic', fontFamily: 'System' },
  reportCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 12,
  },
  reportHeader: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  reportTitle: { flex: 1, fontSize: 15, fontWeight: '800', color: '#0F172A', fontFamily: 'System' },
  reportTimestamp: { color: '#64748B', fontSize: 11, fontFamily: 'System' },
  reportDepartment: { marginTop: 4, marginBottom: 10, color: '#475569', fontWeight: '700', fontFamily: 'System' },
  reportMeta: { marginBottom: 10, color: '#64748B', fontSize: 12, fontFamily: 'System' },
  metricGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  metricItem: { minWidth: 180, flex: 1, backgroundColor: '#FFF', borderRadius: 8, padding: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  metricLabel: { fontSize: 11, color: '#64748B', textTransform: 'uppercase', fontFamily: 'System' },
  metricValue: { marginTop: 5, fontSize: 18, fontWeight: '800', color: '#0F172A', fontFamily: 'System' },
  metricValueDanger: { color: '#B91C1C' },
  notesBox: { marginTop: 12, gap: 4 },
  noteText: { color: '#334155', fontFamily: 'System' },
  patientHistoryCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 10,
  },
  patientHistoryHeader: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  patientName: { fontSize: 15, fontWeight: '800', color: '#0F172A', fontFamily: 'System' },
  patientSource: { fontSize: 11, color: '#0369A1', fontWeight: '700', fontFamily: 'System' },
  patientDiagnosis: { marginTop: 6, color: '#B91C1C', fontWeight: '700', fontFamily: 'System' },
  patientMeta: { marginTop: 6, color: '#475569', fontSize: 12, fontFamily: 'System' },
  patientFlags: { marginTop: 8, color: '#7C2D12', fontWeight: '700', fontFamily: 'System' },
});