import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { BODY_FONT, COLORS, TITLE_FONT } from './cp_template';

function PreviewSection({ title, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

export default function CpPatientOutputPreview({
  patient,
  specialtyLabel,
  summary,
  labs,
  outputMeta,
  varianceTag,
}) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.heroMain}>
          <Text style={styles.title}>Hồ sơ PDF / Patient Output</Text>
          <Text style={styles.subtitle}>{patient?.pathwayName} | {patient?.tenBN} | {patient?.maBN}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{varianceTag || summary?.varianceCode || 'CPW'}</Text>
        </View>
      </View>

      <View style={styles.infoGrid}>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Luồng quy trình</Text>
          <Text style={styles.infoValue}>{specialtyLabel || '-'}</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Lịch tái khám</Text>
          <Text style={styles.infoValue}>{summary?.taiKham || '-'}</Text>
        </View>
      </View>

      <PreviewSection title="Mục tiêu điều trị">
        {(summary?.mucTieu || []).map((item) => <Text key={item} style={styles.line}>- {item}</Text>)}
      </PreviewSection>

      <PreviewSection title="Chỉ định và Order Set">
        {(summary?.thuoc || []).map((item) => <Text key={item} style={styles.line}>- {item}</Text>)}
      </PreviewSection>

      <PreviewSection title="Kế hoạch bàn giao và lời khuyên">
        <Text style={styles.line}>{summary?.dinhDuong || '-'}</Text>
        <Text style={styles.line}>{summary?.loiKhuyen || '-'}</Text>
      </PreviewSection>

      <PreviewSection title="Chỉ số cận lâm sàng">
        {(labs || []).map((item) => (
          <View key={item.key} style={styles.labRow}>
            <Text style={styles.labLabel}>{item.label}</Text>
            <Text style={styles.labValue}>{item.value} {item.unit}</Text>
          </View>
        ))}
      </PreviewSection>

      <PreviewSection title="Cảnh báo đỏ">
        {(summary?.canhBao || []).map((item) => <Text key={item} style={styles.redFlag}>- {item}</Text>)}
      </PreviewSection>

      <View style={styles.emergencyBox}>
        <Text style={styles.emergencyTitle}>Emergency Box</Text>
        <Text style={styles.emergencyText}>{summary?.emergencyBox || '-'}</Text>
      </View>

      {outputMeta ? (
        <View style={styles.footerBox}>
          <Text style={styles.footerHead}>Output mới nhất</Text>
          <Text style={styles.footerLine}>Channel: {outputMeta.channel}</Text>
          <Text style={styles.footerLine}>Created at: {outputMeta.createdAt}</Text>
          <Text style={styles.footerLine}>Mã BN: {outputMeta.maBN}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    padding: 14,
    gap: 10,
  },
  hero: {
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  heroMain: { flex: 1 },
  title: {
    fontFamily: TITLE_FONT,
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  subtitle: {
    marginTop: 4,
    fontFamily: BODY_FONT,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  badge: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeText: {
    fontFamily: TITLE_FONT,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  infoGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  infoBox: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: '#fff7fb',
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  infoLabel: {
    fontFamily: BODY_FONT,
    fontSize: 10,
    color: COLORS.textMuted,
  },
  infoValue: {
    marginTop: 4,
    fontFamily: TITLE_FONT,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  section: {
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
  sectionTitle: {
    marginBottom: 8,
    fontFamily: TITLE_FONT,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  line: {
    fontFamily: BODY_FONT,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.text,
    marginBottom: 4,
  },
  labRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 8,
    marginTop: 8,
  },
  labLabel: {
    flex: 1,
    fontFamily: BODY_FONT,
    fontSize: 12,
    color: COLORS.text,
  },
  labValue: {
    fontFamily: TITLE_FONT,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  redFlag: {
    fontFamily: BODY_FONT,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.primaryDark,
    fontWeight: '700',
    marginBottom: 4,
  },
  emergencyBox: {
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1,
    borderColor: '#fda4af',
    padding: 14,
  },
  emergencyTitle: {
    fontFamily: TITLE_FONT,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.danger,
  },
  emergencyText: {
    marginTop: 4,
    fontFamily: BODY_FONT,
    fontSize: 12,
    color: COLORS.primaryDark,
    lineHeight: 18,
  },
  footerBox: {
    borderRadius: 16,
    backgroundColor: '#fff7fb',
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  footerHead: {
    fontFamily: TITLE_FONT,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginBottom: 6,
  },
  footerLine: {
    fontFamily: BODY_FONT,
    fontSize: 11,
    color: COLORS.textMuted,
    marginBottom: 3,
  },
});