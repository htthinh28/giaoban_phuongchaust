import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

import { kinhTheNhe } from '../../cau-hinh/giao-dien-morphism';
import { MAU_SAC } from '../../cau-hinh/hang-so-he-thong';

const KINH_CARD = kinhTheNhe(0.42);

export default function CpManHinhChinh() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.heroCard}>
        <Text style={styles.icon}>🧭</Text>
        <Text style={styles.title}>Clinical Pathway</Text>
        <Text style={styles.badge}>Thiết kế lại</Text>
        <Text style={styles.desc}>
          Module đang được làm mới. Giao diện và luồng nghiệp vụ sẽ được xây dựng lại từ đầu.
        </Text>
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Kế hoạch triển khai</Text>
        <Text style={styles.item}>• Tra cứu bệnh nhân từ HIS</Text>
        <Text style={styles.item}>• Flowchart chỉ định theo chuyên khoa</Text>
        <Text style={styles.item}>• Order set và ghi nhận sai lệch (variance)</Text>
        <Text style={styles.item}>• Xuất kế hoạch điều trị cho người bệnh</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    padding: 24,
    gap: 16,
  },
  heroCard: {
    ...KINH_CARD,
    padding: 28,
    alignItems: 'center',
  },
  icon: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: MAU_SAC.chinh,
    marginBottom: 8,
  },
  badge: {
    fontSize: 12,
    fontWeight: '700',
    color: '#92400E',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 16,
  },
  desc: {
    fontSize: 15,
    color: '#334155',
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 520,
  },
  sectionCard: {
    ...KINH_CARD,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 12,
  },
  item: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 24,
    marginBottom: 4,
  },
});
