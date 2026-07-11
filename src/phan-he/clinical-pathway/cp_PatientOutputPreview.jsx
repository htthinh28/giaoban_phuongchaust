import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { BODY_FONT, COLORS, TITLE_FONT } from './cp_template';

/** Thu gọn preview PDF — đồng bộ mật độ với màn CP */
const PV = {
  pad: 8,
  gap: 6,
  rad: 12,
  radLg: 14,
  title: 14,
  body: 10,
  line: 11,
};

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
    padding: PV.pad + 2,
    gap: PV.gap,
  },
  hero: {
    borderRadius: PV.radLg,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: PV.pad + 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: PV.gap + 2,
  },
  heroMain: { flex: 1 },
  title: {
    fontFamily: TITLE_FONT,
    fontSize: PV.title,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: BODY_FONT,
    fontSize: PV.body,
    color: COLORS.textMuted,
  },
  badge: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: PV.pad,
    paddingVertical: 4,
  },
  badgeText: {
    fontFamily: TITLE_FONT,
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  infoGrid: {
    flexDirection: 'row',
    gap: PV.gap,
  },
  infoBox: {
    flex: 1,
    borderRadius: PV.rad,
    backgroundColor: '#fff7fb',
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: PV.pad + 2,
  },
  infoLabel: {
    fontFamily: BODY_FONT,
    fontSize: 9,
    color: COLORS.textMuted,
  },
  infoValue: {
    marginTop: 2,
    fontFamily: TITLE_FONT,
    fontSize: PV.line,
    fontWeight: '700',
    color: COLORS.text,
  },
  section: {
    borderRadius: PV.radLg,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: PV.pad + 2,
  },
  sectionTitle: {
    marginBottom: PV.gap,
    fontFamily: TITLE_FONT,
    fontSize: PV.line,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  line: {
    fontFamily: BODY_FONT,
    fontSize: PV.line,
    lineHeight: 16,
    color: COLORS.text,
    marginBottom: 2,
  },
  labRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: PV.gap,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: PV.gap,
    marginTop: PV.gap,
  },
  labLabel: {
    flex: 1,
    fontFamily: BODY_FONT,
    fontSize: PV.line,
    color: COLORS.text,
  },
  labValue: {
    fontFamily: TITLE_FONT,
    fontSize: PV.body,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  redFlag: {
    fontFamily: BODY_FONT,
    fontSize: PV.line,
    lineHeight: 16,
    color: COLORS.primaryDark,
    fontWeight: '700',
    marginBottom: 2,
  },
  emergencyBox: {
    borderRadius: PV.radLg,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1,
    borderColor: '#fda4af',
    padding: PV.pad + 2,
  },
  emergencyTitle: {
    fontFamily: TITLE_FONT,
    fontSize: PV.line,
    fontWeight: '800',
    color: COLORS.danger,
  },
  emergencyText: {
    marginTop: 2,
    fontFamily: BODY_FONT,
    fontSize: PV.line,
    color: COLORS.primaryDark,
    lineHeight: 16,
  },
  footerBox: {
    borderRadius: PV.rad,
    backgroundColor: '#fff7fb',
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: PV.pad + 2,
  },
  footerHead: {
    fontFamily: TITLE_FONT,
    fontSize: PV.line,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginBottom: PV.gap,
  },
  footerLine: {
    fontFamily: BODY_FONT,
    fontSize: PV.body,
    color: COLORS.textMuted,
    marginBottom: 2,
  },
});