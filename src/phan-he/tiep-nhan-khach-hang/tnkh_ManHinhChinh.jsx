import React from 'react';
import { View, Text } from 'react-native';
import { FONT_CHU } from '../../cau-hinh/hang-so-he-thong';

export default function tnkh_ManHinhChinh() {
  return (
    <View style={{ flex: 1, padding: 30, backgroundColor: '#FFF' }}>
      <Text style={{ fontSize: 20, color: '#E3007B', fontFamily: FONT_CHU.chinh, fontWeight: 'bold' }}>
        TIẾP NHẬN & CRM
      </Text>
      <Text style={{ marginTop: 10, fontFamily: FONT_CHU.chinh, color: '#000000' }}>
        Phân hệ đang được khởi tạo...
      </Text>
    </View>
  );
}
