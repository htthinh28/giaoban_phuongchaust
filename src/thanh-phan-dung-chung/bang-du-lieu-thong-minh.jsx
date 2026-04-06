import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { FONT_CHU, MAU_SAC } from '../cau-hinh/hang-so-he-thong';

export default function BangDuLieuThongMinh({ cot, duLieu, selectedIds, onSelect, onEdit }) {
  const renderHeader = () => (
    <View style={styles.headerRow}>
      <View style={styles.checkCol} />
      {cot.map((c, index) => (
        <Text key={index} style={[styles.headerText, { flex: c.flex || 1 }]}>{c.label}</Text>
      ))}
      <Text style={styles.actionCol}>Thao tác</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderHeader()}
      <FlatList
        data={duLieu}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={[styles.row, selectedIds.includes(item.id) && styles.selectedRow]}>
            <TouchableOpacity style={styles.checkCol} onPress={() => onSelect(item.id)}>
              <Text>{selectedIds.includes(item.id) ? '☑️' : '⬜'}</Text>
            </TouchableOpacity>
            
            {cot.map((c, index) => (
              <Text key={index} style={[styles.cellText, { flex: c.flex || 1 }]}>
                {item[c.key]}
              </Text>
            ))}

            <TouchableOpacity style={styles.actionCol} onPress={() => onEdit(item)}>
              <Text style={styles.editText}>Sửa</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  headerRow: { flexDirection: 'row', backgroundColor: '#FCE4EC', padding: 12, borderBottomWidth: 1, borderColor: '#F8BBD0' },
  headerText: { fontWeight: 'bold', color: MAU_SAC.chinh, fontSize: 13, fontFamily: FONT_CHU.chinh },
  row: { flexDirection: 'row', padding: 12, borderBottomWidth: 0.5, borderColor: '#EEE', alignItems: 'center' },
  selectedRow: { backgroundColor: '#FFF5F8' },
  cellText: { fontSize: 13, color: '#444', fontFamily: FONT_CHU.chinh },
  checkCol: { width: 40, alignItems: 'center' },
  actionCol: { width: 70, alignItems: 'center' },
  editText: { color: '#0288D1', fontWeight: 'bold', fontFamily: FONT_CHU.chinh }
});