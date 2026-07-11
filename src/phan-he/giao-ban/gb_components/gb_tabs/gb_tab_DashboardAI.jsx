import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Platform, Alert, useWindowDimensions } from 'react-native';
import * as XLSX from 'xlsx';
import * as DocumentPicker from 'expo-document-picker';

import {
  DASHBOARD_METRIC_KEY,
  getDashboardRowsFromStore,
  readMetricStore,
  saveDashboardMetricsForDate,
} from '../gb_shared/DashboardMetricStore.jsx';
import { thucThiInVaLuuTru } from '../../gb_hooks/gb_service_Printing.js';
import { phanTichXuHuongAI } from '../../gb_api/gb_api_Logic.js';

const APP_FONT_FAMILY = 'System';
const COLUMN_COUNT = 10;
const EMPTY_COLUMNS = COLUMN_COUNT - 1;

const parseVnDate = (value = '') => {
  const trimmed = String(value).trim();
  if (!trimmed) return null;
  const [day, month, year] = trimmed.split('/').map((part) => Number(part));
  if (!day || !month || !year) return null;
  const parsed = new Date(year, month - 1, day);
  if (Number.isNaN(parsed.getTime())) return null;
  if (parsed.getDate() !== day || parsed.getMonth() !== month - 1 || parsed.getFullYear() !== year) return null;
  return parsed;
};

const formatNumber = (value, digits = 0) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return '0';
  return n.toLocaleString('vi-VN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
};

const formatAverage = (value) => {
  const rounded = Math.round(Number(value || 0) * 10) / 10;
  return rounded % 1 === 0 ? formatNumber(rounded, 0) : formatNumber(rounded, 1);
};

const compareColor = (value) => {
  if (String(value).startsWith('+')) return '#059669';
  if (String(value).startsWith('-')) return '#DC2626';
  return '#000000';
};

export default function GbTabDashboardAI() {
  const { width } = useWindowDimensions();
  const todayStr = new Date().toLocaleDateString('vi-VN');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState(todayStr);
  const [dangIn, setDangIn] = useState(false);
  const [dangPhanTichAI, setDangPhanTichAI] = useState(false);
  const [ketQuaAI, setKetQuaAI] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const store = await readMetricStore();
      setRows(getDashboardRowsFromStore(store, selectedDate));
    } catch (_error) {
      Alert.alert('Lỗi', 'Không thể tải dữ liệu dashboard.');
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    const timer = setInterval(() => {
      loadDashboard();
    }, 5000);

    return () => clearInterval(timer);
  }, [loadDashboard]);

  const kpiData = useMemo(() => {
    const kpiDefinitions = [
      { key: DASHBOARD_METRIC_KEY.TONG_LUOT_KHAM_NGOAI_TRU, label: 'NGOẠI TRÚ', color: '#0284C7' },
      { key: DASHBOARD_METRIC_KEY.TONG_LUOT_NHAP_VIEN, label: 'NHẬP VIỆN', color: '#DC2626' },
      { key: DASHBOARD_METRIC_KEY.TONG_BENH_NHAN_NOI_TRU, label: 'NỘI TRÚ', color: '#7C3AED' },
      { key: DASHBOARD_METRIC_KEY.TONG_CA_BENH_THEO_DOI, label: 'BỆNH NẶNG (SBAR)', color: '#EA580C' },
      { key: DASHBOARD_METRIC_KEY.TONG_CA_PHAU_THUAT, label: 'CA PHẪU THUẬT', color: '#059669' },
      { key: DASHBOARD_METRIC_KEY.TONG_LUOT_PHAU_THUAT, label: 'LƯỢT PHẪU THUẬT', color: '#D946EF' },
      { key: DASHBOARD_METRIC_KEY.TONG_CA_NOI_SOI_TIEU_HOA, label: 'NỘI SOI TIÊU HÓA', color: '#4F46E5' },
      { key: DASHBOARD_METRIC_KEY.TONG_GOI_SANH, label: 'GÓI SANH', color: '#E3007B' },
      { key: DASHBOARD_METRIC_KEY.TONG_GOI_KHAM, label: 'GÓI KHÁM', color: '#10B981' },
    ];

    return kpiDefinitions.map((kpi) => {
      const row = rows.find((r) => r.key === kpi.key);
      return { ...kpi, today: row ? row.today : 0 };
    });
  }, [rows]);

  const tableLayout = useMemo(() => {
    const firstColWidth = 260;
    const minCellWidth = 126;
    const minWidth = firstColWidth + (minCellWidth * 9);
    const availableWidth = Math.max(width - 40, minWidth);
    const cellWidth = Math.max(minCellWidth, Math.floor((availableWidth - firstColWidth) / 9));

    return {
      firstColWidth,
      cellWidth,
      tableWidth: firstColWidth + (cellWidth * 9),
    };
  }, [width]);

  const handlePrint = async () => {
    if (dangIn) return;
    setDangIn(true);
    try {
      const result = await thucThiInVaLuuTru('VIEN');
      if (!result.success) Alert.alert('Lỗi', result.message);
    } catch (e) {
      Alert.alert('Lỗi', e.message);
    } finally {
      setDangIn(false);
    }
  };

  const handlePhanTichAI = async () => {
    if (dangPhanTichAI) return;
    setDangPhanTichAI(true);
    try {
      const summary = rows
        .filter((item) => !item.isHeader)
        .slice(0, 20)
        .map((item) => ({
          chiSo: item.label,
          homNay: item.today,
          homQua: item.yesterday,
          tuan: item.weekSum,
          thang: item.monthSum,
        }));
      const ketQua = await phanTichXuHuongAI({ ngay: selectedDate.toLocaleDateString('vi-VN'), summary });
      setKetQuaAI(String(ketQua || 'Không nhận được phản hồi từ AI.'));
    } catch (_error) {
      Alert.alert('Lỗi AI', 'Không thể phân tích xu hướng. Kiểm tra EXPO_PUBLIC_GEMINI_API_KEY.');
    } finally {
      setDangPhanTichAI(false);
    }
  };

  const handleExportExcel = () => {
    try {
      const now = new Date();
      const dateLabel = now.toLocaleDateString('vi-VN');
      const exportData = rows.map((item) => {
        if (item.isHeader) {
          return {
            'Khối/Khoa': item.label,
            'Ngày hôm nay': '',
            'Ngày hôm qua': '',
            'Trung bình 3 ngày': '',
            'Cộng dồn tuần': '',
            'Cộng dồn tháng': '',
            'Cộng dồn năm': '',
            'So với tuần trước': '',
            'So với tháng trước': '',
            'So với năm trước': '',
          };
        }

        return {
          'Khối/Khoa': item.label,
          'Ngày hôm nay': item.today,
          'Ngày hôm qua': item.yesterday,
          'Trung bình 3 ngày': formatAverage(item.avg3Days),
          'Cộng dồn tuần': item.weekSum,
          'Cộng dồn tháng': item.monthSum,
          'Cộng dồn năm': item.yearSum,
          'So với tuần trước': item.compareWeek,
          'So với tháng trước': item.compareMonth,
          'So với năm trước': item.compareYear,
        };
      });

      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Dashboard_GiaoBan');
      XLSX.writeFile(wb, `Dashboard_GiaoBan_${dateLabel.replace(/\//g, '')}.xlsx`);
    } catch (_error) {
      Alert.alert('Lỗi', 'Không thể xuất Excel.');
    }
  };

  const handleApplyDate = () => {
    const parsedTo = parseVnDate(toDate);
    if (!parsedTo) {
      Alert.alert('Sai định dạng', 'Ngày đến không hợp lệ. Vui lòng nhập theo dạng dd/mm/yyyy.');
      return;
    }

    if (fromDate) {
      const parsedFrom = parseVnDate(fromDate);
      if (!parsedFrom) {
        Alert.alert('Sai định dạng', 'Ngày từ không hợp lệ. Vui lòng nhập theo dạng dd/mm/yyyy.');
        return;
      }
      if (parsedFrom > parsedTo) {
        Alert.alert('Dữ liệu chưa đúng', 'Ngày từ phải nhỏ hơn hoặc bằng ngày đến.');
        return;
      }
    }

    setSelectedDate(parsedTo);
    loadDashboard();
  };

  const handleDownloadTemplate = () => {
    const templateData = rows
      .filter((item) => !item.isHeader)
      .map((row) => ({
        'DANH MỤC / CHỈ SỐ': row.label,
        'GIÁ TRỊ HÔM NAY': '',
      }));

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Mau_Nhap_Lieu');
    XLSX.writeFile(wb, 'Mau_NhapLieu_Dashboard.xlsx');
  };

  const handleImportExcel = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const asset = result.assets?.[0] || result;
      const fileUri = asset?.uri;
      if (!fileUri) {
        Alert.alert('Lỗi dữ liệu', 'Không lấy được đường dẫn tệp Excel.');
        return;
      }

      if (Platform.OS === 'web') {
        const response = await fetch(fileUri);
        const blob = await response.blob();
        const reader = new FileReader();

        reader.onload = (e) => {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          processExcelData(workbook);
        };

        reader.readAsArrayBuffer(blob);
      } else {
        const FileSystem = await import('expo-file-system');
        const base64 = await FileSystem.readAsStringAsync(fileUri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        const workbook = XLSX.read(base64, { type: 'base64' });
        await processExcelData(workbook);
      }
    } catch (e) {
      console.error('Lỗi import:', e);
      Alert.alert('Lỗi', 'Không thể đọc file Excel. Vui lòng đảm bảo file đúng định dạng mẫu.');
    }
  };

  const processExcelData = async (workbook) => {
    try {
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      const importedValues = {};
      jsonData.forEach((row) => {
        if (row['DANH MỤC / CHỈ SỐ'] && row['GIÁ TRỊ HÔM NAY'] !== undefined) {
          const metricRow = rows.find((r) => r.label === row['DANH MỤC / CHỈ SỐ']);
          if (metricRow && metricRow.key) {
            importedValues[metricRow.key] = Number(row['GIÁ TRỊ HÔM NAY']) || 0;
          }
        }
      });

      await saveDashboardMetricsForDate(importedValues, selectedDate);
      const updatedStore = await readMetricStore();
      setRows(getDashboardRowsFromStore(updatedStore, selectedDate));

      Alert.alert('Thành công', 'Đã nạp dữ liệu từ file Excel vào hệ thống.');
    } catch (error) {
      console.error('Lỗi xử lý Excel:', error);
      Alert.alert('Lỗi dữ liệu', "File Excel không đúng cấu trúc cột 'DANH MỤC / CHỈ SỐ' và 'GIÁ TRỊ HÔM NAY'.");
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.headerBox}>
        <Text style={styles.mainTitle}>DASHBOARD GIAO BAN</Text>
        <View style={styles.warningBox}>
          <Text style={styles.warningText}>Lưu ý: Tự động cập nhật số liệu mới nhất mỗi 5 giây</Text>
        </View>

        <View style={styles.filterRow}>
          <View style={styles.dateInputGroup}>
            <Text style={styles.cellText}>Từ:</Text>
            <TextInput style={styles.dateInput} value={fromDate} onChangeText={setFromDate} />
            <Text style={styles.cellText}>Đến:</Text>
            <TextInput style={styles.dateInput} value={toDate} onChangeText={setToDate} />
          </View>

          <View style={styles.actionRowGroup}>
            <TouchableOpacity
              style={styles.btnFilter}
              onPress={() => {
                setFromDate('');
                setToDate(todayStr);
                setSelectedDate(new Date());
                loadDashboard();
              }}
            >
              <Text style={styles.btnTextWhite}>Hôm nay</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.btnApplyDate} onPress={handleApplyDate}>
              <Text style={styles.btnTextWhite}>Áp dụng ngày</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.btnPrint} onPress={handlePrint} disabled={dangIn}>
              <Text style={styles.btnTextWhite}>{dangIn ? 'Đang in...' : 'In báo cáo'}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.btnTemplate} onPress={handleDownloadTemplate}>
              <Text style={styles.btnTextWhite}>Tải file mẫu</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.btnImport} onPress={handleImportExcel}>
              <Text style={styles.btnTextWhite}>Nạp dữ liệu</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.btnExcel} onPress={handleExportExcel}>
              <Text style={styles.btnTextWhite}>Xuất Excel</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.btnAI} onPress={handlePhanTichAI} disabled={dangPhanTichAI}>
              <Text style={styles.btnTextWhite}>{dangPhanTichAI ? 'AI đang phân tích...' : 'Phân tích AI'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {ketQuaAI ? (
        <View style={styles.aiBox}>
          <Text style={styles.aiTitle}>Đề xuất cải tiến (Gemini AI)</Text>
          <Text style={styles.aiText}>{ketQuaAI}</Text>
        </View>
      ) : null}

      <View style={styles.hlContainer}>
        {kpiData.map((kpi, index) => (
          <View key={kpi.key || index} style={[styles.hlCard, { borderBottomColor: kpi.color }]}>
            <Text style={styles.hlTitle}>{kpi.label}</Text>
            <Text style={[styles.hlValue, { color: kpi.color }]}>{formatNumber(kpi.today)}</Text>
          </View>
        ))}
      </View>

      <View style={styles.tableWrap}>
        <Text style={styles.sectionTitle}>Bảng số liệu giao ban</Text>
        {loading ? (
          <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
        ) : (
          <ScrollView horizontal style={styles.tableScroll} contentContainerStyle={styles.tableScrollContent}>
            <View style={[styles.tableInner, { width: tableLayout.tableWidth }]}> 
              <View style={styles.tableHeader}>
                <Text style={[styles.th, styles.colName, { width: tableLayout.firstColWidth }]}>Khối/Khoa</Text>
                <Text style={[styles.th, { width: tableLayout.cellWidth }]}>Hôm nay</Text>
                <Text style={[styles.th, { width: tableLayout.cellWidth }]}>Hôm qua</Text>
                <Text style={[styles.th, { width: tableLayout.cellWidth }]}>TB 3 ngày</Text>
                <Text style={[styles.th, { width: tableLayout.cellWidth }]}>Tuần</Text>
                <Text style={[styles.th, { width: tableLayout.cellWidth }]}>Tháng</Text>
                <Text style={[styles.th, { width: tableLayout.cellWidth }]}>Năm</Text>
                <Text style={[styles.th, { width: tableLayout.cellWidth }]}>So tuần trước</Text>
                <Text style={[styles.th, { width: tableLayout.cellWidth }]}>So tháng trước</Text>
                <Text style={[styles.th, { width: tableLayout.cellWidth }]}>So năm trước</Text>
              </View>

              {rows.map((item, index) => {
                if (item.isHeader) {
                  return (
                    <View key={`header-${index}`} style={[styles.row, { backgroundColor: '#F1F5F9' }]}>
                      <Text style={[styles.td, styles.colName, { width: tableLayout.firstColWidth, fontWeight: 'bold', color: '#000000' }]}>{item.label}</Text>
                      {Array.from({ length: EMPTY_COLUMNS }).map((_, colIndex) => (
                        <Text key={`empty-${index}-${colIndex}`} style={[styles.td, { width: tableLayout.cellWidth }]}></Text>
                      ))}









                    </View>
                  );
                }

                return (
                  <View key={item.key || `row-${index}`} style={styles.row}>
                    <Text
                      style={[
                        styles.td,
                        styles.colName,
                        { width: tableLayout.firstColWidth, paddingLeft: item.isTotal ? 0 : 15, fontWeight: item.isTotal ? 'bold' : 'normal' },
                      ]}
                    >
                      {item.isTotal ? '• ' : '- '}
                      {item.label}
                    </Text>
                    <Text style={[styles.td, styles.todayValue, { width: tableLayout.cellWidth }]}>{formatNumber(item.today)}</Text>
                    <Text style={[styles.td, { width: tableLayout.cellWidth }]}>{formatNumber(item.yesterday)}</Text>
                    <Text style={[styles.td, { width: tableLayout.cellWidth }]}>{formatAverage(item.avg3Days)}</Text>
                    <Text style={[styles.td, { width: tableLayout.cellWidth }]}>{formatNumber(item.weekSum)}</Text>
                    <Text style={[styles.td, { width: tableLayout.cellWidth }]}>{formatNumber(item.monthSum)}</Text>
                    <Text style={[styles.td, { width: tableLayout.cellWidth }]}>{formatNumber(item.yearSum)}</Text>
                    <Text style={[styles.td, { width: tableLayout.cellWidth, color: compareColor(item.compareWeek) }]}>{item.compareWeek}</Text>
                    <Text style={[styles.td, { width: tableLayout.cellWidth, color: compareColor(item.compareMonth) }]}>{item.compareMonth}</Text>
                    <Text style={[styles.td, { width: tableLayout.cellWidth, color: compareColor(item.compareYear) }]}>{item.compareYear}</Text>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 12,
    backgroundColor: '#F8FAFC',
  },
  headerBox: {
    backgroundColor: '#FFF',
    padding: 18,
    borderRadius: 10,
    marginBottom: 15,
    elevation: 2,
  },
  warningBox: {
    backgroundColor: '#FFF7ED',
    borderColor: '#FDBA74',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 12,
  },
  warningText: {
    color: '#C2410C',
    fontSize: 12,
    fontFamily: APP_FONT_FAMILY,
    textAlign: 'center',
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#E3007B',
    textAlign: 'center',
    marginBottom: 12,
    fontFamily: APP_FONT_FAMILY,
  },
  filterRow: {
    gap: 10,
  },
  dateInputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  cellText: {
    color: '#000000',
    fontWeight: 'bold',
    fontFamily: APP_FONT_FAMILY,
  },
  dateInput: {
    minWidth: 110,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    backgroundColor: '#FFF',
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontFamily: APP_FONT_FAMILY,
  },
  actionRowGroup: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  btnFilter: {
    backgroundColor: '#0284C7',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
  },
  btnApplyDate: {
    backgroundColor: '#334155',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
  },
  btnPrint: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
  },
  btnTemplate: {
    backgroundColor: '#0EA5E9',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
  },
  btnImport: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
  },
  btnExcel: {
    backgroundColor: '#10B981',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
  },
  btnAI: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
  },
  aiBox: {
    backgroundColor: '#F5F3FF',
    borderWidth: 1,
    borderColor: '#DDD6FE',
    borderRadius: 10,
    padding: 16,
    marginBottom: 15,
  },
  aiTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#5B21B6',
    marginBottom: 8,
    fontFamily: APP_FONT_FAMILY,
  },
  aiText: {
    fontSize: 13,
    color: '#312E81',
    lineHeight: 20,
    fontFamily: APP_FONT_FAMILY,
  },
  btnTextWhite: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: APP_FONT_FAMILY,
  },
  hlContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 15,
  },
  hlCard: {
    flexBasis: '31%',
    flexGrow: 1,
    minWidth: 100,
    backgroundColor: '#FFF',
    padding: 14,
    borderRadius: 8,
    borderBottomWidth: 4,
    alignItems: 'center',
  },
  hlTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#000000',
    fontFamily: APP_FONT_FAMILY,
  },
  hlValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
    fontFamily: APP_FONT_FAMILY,
  },
  tableWrap: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    paddingVertical: 15,
    paddingHorizontal: 10,
    width: '100%',
  },
  tableScroll: { width: '100%' },
  tableScrollContent: { minWidth: '100%' },
  tableInner: { minWidth: '100%' },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 12,
    fontFamily: APP_FONT_FAMILY,
  },
  loadingText: {
    color: '#000000',
    fontStyle: 'italic',
    fontFamily: APP_FONT_FAMILY,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    paddingVertical: 10,
  },
  th: {
    paddingHorizontal: 8,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: 'bold',
    color: '#000000',
    fontFamily: APP_FONT_FAMILY,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 10,
  },
  td: {
    paddingHorizontal: 8,
    textAlign: 'center',
    fontSize: 12,
    color: '#000000',
    fontFamily: APP_FONT_FAMILY,
  },
  colName: {
    textAlign: 'left',
    fontWeight: '600',
  },
  todayValue: {
    color: '#E3007B',
    fontWeight: 'bold',
  },
});
