import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Platform, Alert } from 'react-native';
import * as XLSX from 'xlsx';
import { v4 as uuidv4 } from 'uuid';
import { MAU_SAC, FONT_CHU, HIEU_UNG } from '../cau-hinh/hang-so-he-thong';

export default function QthtBoCongCuMasterData({ 
  tieuDe, 
  moTa, 
  cauHinhCot, 
  duLieuGoc, 
  tenFileExport, 
  isAdmin = true, 
  PrintComponent // <-- QUAN TRỌNG: Nhận component form in từ bên ngoài
}) {
  const [data, setData] = useState(duLieuGoc || []);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});
  const [searchText, setSearchText] = useState('');
  
  // Trạng thái điều khiển chế độ In ấn
  const [isPrinting, setIsPrinting] = useState(false);

  // --- Logic Tìm kiếm ---
  const filteredData = data.filter(item => 
    Object.values(item).some(val => String(val).toLowerCase().includes(searchText.toLowerCase()))
  );

  // --- Logic CRUD ---
  const handleSave = () => {
    if (!isAdmin) return Alert.alert("Cảnh báo", "Bạn không có quyền thực hiện thao tác này.");
    if (editingItem) {
      setData(prev => prev.map(i => i.id === editingItem.id ? { ...formData } : i));
    } else {
      setData(prev => [{ ...formData, id: uuidv4() }, ...prev]);
    }
    setIsEditing(false);
  };

  const handleBulkDelete = () => {
    if (!isAdmin) return;
    if (selectedIds.length === 0) return;
    const message = `Xác nhận xóa hàng loạt ${selectedIds.length} bản ghi?`;
    if (Platform.OS === 'web' ? window.confirm(message) : true) {
      setData(prev => prev.filter(i => !selectedIds.includes(i.id)));
      setSelectedIds([]);
    }
  };

  // --- Logic Excel ---
  const xuatExcel = () => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data");
    XLSX.writeFile(wb, `${tenFileExport}.xlsx`);
  };

  const taiFileMau = () => {
    const mau = [cauHinhCot.reduce((acc, col) => ({ ...acc, [col.id]: '' }), {})];
    const ws = XLSX.utils.json_to_sheet(mau);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "File_Mau");
    XLSX.writeFile(wb, `Mau_Nhap_Lieu_${tenFileExport}.xlsx`);
  };

  const nhapExcel = (e) => {
    if (!isAdmin) return;
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const imported = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      setData(prev => [...imported.map(i => ({ ...i, id: i.id || uuidv4() })), ...prev]);
    };
    reader.readAsBinaryString(file);
    e.target.value = null;
  };

  // =========================================================================
  // LUỒNG 1: GIAO DIỆN XEM TRƯỚC VÀ IN ẤN (PRINT PREVIEW)
  // Viết bằng HTML/CSS chuẩn để đảm bảo tương thích hoàn hảo với trình duyệt Web
  // =========================================================================
  if (isPrinting && PrintComponent) {
    return (
      <div style={{ backgroundColor: '#525659', minHeight: '100vh', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        
        {/* CSS nhúng riêng cho chế độ in: Xóa nền, ẩn nút, ép khổ giấy */}
        <style>{`
          @media print {
            body * { visibility: hidden; }
            #printable-area, #printable-area * { visibility: visible; }
            #printable-area { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none; margin: 0; padding: 0; }
            .no-print { display: none !important; }
          }
        `}</style>

        {/* Thanh công cụ In (Sẽ bị ẩn khi nhấn in nhờ class 'no-print') */}
        <div className="no-print" style={{ display: 'flex', gap: '20px', marginBottom: '20px', width: '100%', justifyContent: 'center' }}>
          <button 
            onClick={() => window.print()} 
            style={{ padding: '12px 30px', backgroundColor: MAU_SAC.chinh, color: '#FFF', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}
          >
            🖨️ XÁC NHẬN IN RA GIẤY
          </button>
          <button 
            onClick={() => setIsPrinting(false)} 
            style={{ padding: '12px 30px', backgroundColor: '#64748B', color: '#FFF', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}
          >
            ❌ TRỞ LẠI HỆ THỐNG
          </button>
        </div>
        
        {/* Khung chứa nội dung bản in (Mô phỏng tờ giấy) */}
        <div id="printable-area" style={{ backgroundColor: '#FFF', width: '100%', maxWidth: '297mm', minHeight: '210mm', margin: '0 auto', boxShadow: '0 0 15px rgba(0,0,0,0.5)' }}>
          <PrintComponent data={filteredData} />
        </div>
        
      </div>
    );
  }

  // =========================================================================
  // LUỒNG 2: GIAO DIỆN QUẢN TRỊ MASTER DATA BÌNH THƯỜNG
  // =========================================================================
  return (
    <View style={styles.container}>
      {/* Header Phân hệ */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{tieuDe}</Text>
          <Text style={styles.subTitle}>{moTa}</Text>
        </View>
        {isAdmin && (
          <TouchableOpacity 
            style={styles.btnAdd} 
            onPress={() => { setFormData({}); setEditingItem(null); setIsEditing(true); }}
          >
            <Text style={styles.btnAddText}>+ Thêm mới bản ghi</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Thanh công cụ (Toolbar) */}
      <View style={styles.toolbar}>
        <TextInput 
          style={styles.search} 
          placeholder="Tìm kiếm nhanh trong danh mục..." 
          value={searchText} 
          onChangeText={setSearchText} 
        />
        <View style={styles.actionGroup}>
          {isAdmin && selectedIds.length > 0 && (
            <TouchableOpacity style={styles.btnDanger} onPress={handleBulkDelete}>
              <Text style={styles.btnDangerText}>Xóa ({selectedIds.length})</Text>
            </TouchableOpacity>
          )}

          {/* Nút In ấn: Chỉ xuất hiện nếu được truyền PrintComponent */}
          {PrintComponent && (
            <TouchableOpacity style={styles.btnPrint} onPress={() => setIsPrinting(true)}>
              <Text style={styles.btnPrintText}>🖨️ In dữ liệu</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.btnOutline} onPress={taiFileMau}>
            <Text style={styles.btnOutlineText}>File mẫu</Text>
          </TouchableOpacity>

          {isAdmin && (
            <label style={styles.btnLabel}>
              <Text style={styles.btnOutlineText}>Import Excel</Text>
              <input type="file" accept=".xlsx" style={{ display: 'none' }} onChange={nhapExcel} />
            </label>
          )}

          <TouchableOpacity style={styles.btnOutline} onPress={xuatExcel}>
            <Text style={styles.btnOutlineText}>Export Excel</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Form chỉnh sửa dữ liệu */}
      {isAdmin && isEditing && (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>{editingItem ? 'CHỈNH SỬA THÔNG TIN' : 'TẠO BẢN GHI MỚI'}</Text>
          <View style={styles.formGrid}>
            {cauHinhCot.map(col => (
              <View key={col.id} style={[styles.inputBox, { width: col.flex > 1.2 ? '48%' : '23%' }]}>
                <Text style={styles.label}>{col.label}</Text>
                <TextInput 
                  style={styles.input} 
                  value={String(formData[col.id] || '')} 
                  onChangeText={v => setFormData(p => ({ ...p, [col.id]: v }))} 
                />
              </View>
            ))}
          </View>
          <View style={styles.formActions}>
            <TouchableOpacity onPress={() => setIsEditing(false)}>
              <Text style={{ color: '#000000', fontWeight: 'bold' }}>Hủy bỏ</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnSave} onPress={handleSave}>
              <Text style={styles.btnSaveText}>Lưu dữ liệu</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Bảng hiển thị dữ liệu (Smart Table) */}
      <View style={styles.table}>
        <View style={styles.tHead}>
          <View style={styles.colCheck} />
          {cauHinhCot.map(col => (
            <View key={col.id} style={{ flex: col.flex, paddingHorizontal: 10 }}>
              <Text style={styles.hText}>{col.label.toUpperCase()}</Text>
            </View>
          ))}
          {isAdmin && <View style={styles.colAction} />}
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 50 }}>
          {filteredData.map(item => (
            <View key={item.id} style={styles.row}>
              <TouchableOpacity 
                style={styles.colCheck} 
                onPress={() => setSelectedIds(p => p.includes(item.id) ? p.filter(x => x !== item.id) : [...p, item.id])}
              >
                <View style={[styles.chk, selectedIds.includes(item.id) && styles.chked]} />
              </TouchableOpacity>
              
              {cauHinhCot.map(col => (
                <View key={col.id} style={{ flex: col.flex, paddingHorizontal: 10 }}>
                  <Text style={styles.rText}>{item[col.id]}</Text>
                </View>
              ))}

              {isAdmin && (
                <TouchableOpacity 
                  style={styles.colAction} 
                  onPress={() => { setEditingItem(item); setFormData(item); setIsEditing(true); }}
                >
                  <Text style={styles.editText}>Sửa</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Layout Chung
  container: { flex: 1, padding: 25, backgroundColor: MAU_SAC.nen },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: '900', color: MAU_SAC.chu, fontFamily: FONT_CHU.chinh },
  subTitle: { fontSize: 13, color: MAU_SAC.chuNhat, marginTop: 4, fontFamily: FONT_CHU.chinh },
  
  // Toolbar & Buttons
  toolbar: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, gap: 15 },
  search: { flex: 1, backgroundColor: '#FFF', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0' },
  actionGroup: { flexDirection: 'row', gap: 10 },
  btnAdd: { backgroundColor: MAU_SAC.chinh, padding: 12, borderRadius: 8, boxShadow: HIEU_UNG.shadowDam },
  btnAddText: { color: '#FFF', fontWeight: 'bold' },
  btnPrint: { backgroundColor: '#F59E0B', padding: 10, borderRadius: 8, justifyContent: 'center' },
  btnPrintText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
  btnOutline: { borderWidth: 1, borderColor: MAU_SAC.chinh, padding: 10, borderRadius: 8, backgroundColor: '#FFF' },
  btnOutlineText: { color: MAU_SAC.chinh, fontWeight: 'bold', fontSize: 12 },
  btnLabel: { borderWidth: 1, borderColor: MAU_SAC.chinh, padding: 10, borderRadius: 8, backgroundColor: '#FFF', cursor: 'pointer' },
  btnDanger: { backgroundColor: '#EF4444', padding: 10, borderRadius: 8 },
  btnDangerText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },

  // Form Card
  formCard: { backgroundColor: '#FFF', padding: 20, borderRadius: 15, marginBottom: 20, boxShadow: HIEU_UNG.shadowMem, borderWidth: 1, borderColor: MAU_SAC.phu },
  formTitle: { fontSize: 16, fontWeight: 'bold', color: MAU_SAC.chinh, marginBottom: 15 },
  formGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: '2%' },
  inputBox: { marginBottom: 15 },
  label: { fontSize: 12, fontWeight: 'bold', color: MAU_SAC.chu, marginBottom: 5 },
  input: { borderBottomWidth: 1, borderColor: '#E2E8F0', padding: 8, fontFamily: FONT_CHU.chinh, fontSize: 14 },
  formActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 20, alignItems: 'center', marginTop: 10 },
  btnSave: { backgroundColor: MAU_SAC.chinh, padding: 10, borderRadius: 8, paddingHorizontal: 20 },
  btnSaveText: { color: '#FFF', fontWeight: 'bold' },

  // Bảng Dữ liệu
  table: { flex: 1, backgroundColor: '#FFF', borderRadius: 12, overflow: 'hidden', boxShadow: HIEU_UNG.shadowMem },
  tHead: { flexDirection: 'row', backgroundColor: '#F8FAFC', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  hText: { fontSize: 11, fontWeight: 'bold', color: MAU_SAC.chuNhat, letterSpacing: 0.5 },
  row: { flexDirection: 'row', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', alignItems: 'center' },
  rText: { fontSize: 14, color: MAU_SAC.chu, fontFamily: FONT_CHU.chinh, lineHeight: 21 },
  colCheck: { width: 45, alignItems: 'center' },
  colAction: { width: 70, alignItems: 'center' },
  chk: { width: 18, height: 18, borderWidth: 2, borderColor: '#CBD5E1', borderRadius: 4 },
  chked: { backgroundColor: MAU_SAC.chinh, borderColor: MAU_SAC.chinh },
  editText: { color: '#3B82F6', fontWeight: 'bold', fontSize: 13 }
});

