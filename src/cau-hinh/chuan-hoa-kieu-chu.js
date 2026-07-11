const STYLE_PATCH_FLAG = '__PHUONG_CHAU_TEXT_STYLE_PATCHED__';

if (!globalThis[STYLE_PATCH_FLAG]) {
  globalThis[STYLE_PATCH_FLAG] = true;

  const React = require('react');
  const jsxRuntime = require('react/jsx-runtime');
  const jsxDevRuntime = require('react/jsx-dev-runtime');
  const { Platform, StyleSheet, Text, TextInput } = require('react-native');
  const { FONT_CHU } = require('./hang-so-he-thong');

  const MAU_CHU_DEN = '#000000';
  /** Giữ chữ đủ lớn để đọc; không ép trần 14px (làm vỡ tiêu đề, số liệu, bảng). */
  const CO_CHU_TOI_THIEU = 11;
  const CO_CHU_TOI_DA = 56;
  const DO_SANG_TOI_THIEU_DOI_MAU = 0.08;
  const DO_SANG_TOI_DA_DOI_MAU = 0.96;
  const CHENH_LECH_RGB_TOI_DA_MAU_XAM = 48;
  const NGUONG_BAO_HOA_MAU_XAM = 0.22;

  const TEN_MAU_XAM = new Set([
    'gray',
    'grey',
    'darkgray',
    'darkgrey',
    'dimgray',
    'dimgrey',
    'lightgray',
    'lightgrey',
    'lightslategray',
    'lightslategrey',
    'silver',
    'slategray',
    'slategrey',
  ]);

  const THE_WEB_CO_CHU = new Set([
    'a',
    'button',
    'caption',
    'dd',
    'div',
    'dt',
    'em',
    'figcaption',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'i',
    'input',
    'label',
    'legend',
    'li',
    'option',
    'p',
    'pre',
    'select',
    'small',
    'span',
    'strong',
    'td',
    'textarea',
    'th',
  ]);

  const MAU_ICON_FONT = /(antdesign|entypo|evilicons|feather|fontawesome|fontisto|foundation|ionicons|material|octicons|simplelineicons|zocial)/i;
  const TEN_STYLE_ICON = /(avatar|emoji|glyph|icon|logo|symbol)/i;
  const BIEU_TUONG_CHUOI = /^[\p{Extended_Pictographic}\p{Emoji_Presentation}\p{Emoji}\p{Symbol}\p{Mark}\u200d\ufe0f\s]+$/u;

  function gioiHanCoChu(giaTri) {
    if (typeof giaTri === 'number' && Number.isFinite(giaTri)) {
      return Math.max(CO_CHU_TOI_THIEU, Math.min(CO_CHU_TOI_DA, giaTri));
    }

    if (typeof giaTri !== 'string') {
      return giaTri;
    }

    const ketQua = giaTri.trim().match(/^(\d+(?:\.\d+)?)px$/i);
    if (!ketQua) {
      return giaTri;
    }

    const coChu = Math.max(
      CO_CHU_TOI_THIEU,
      Math.min(CO_CHU_TOI_DA, Number(ketQua[1])),
    );

    return `${coChu}px`;
  }

  function hueToRgb(p, q, t) {
    let normalizedT = t;
    if (normalizedT < 0) {
      normalizedT += 1;
    }
    if (normalizedT > 1) {
      normalizedT -= 1;
    }
    if (normalizedT < 1 / 6) {
      return p + (q - p) * 6 * normalizedT;
    }
    if (normalizedT < 1 / 2) {
      return q;
    }
    if (normalizedT < 2 / 3) {
      return p + (q - p) * (2 / 3 - normalizedT) * 6;
    }
    return p;
  }

  function phanTichMau(colorValue) {
    if (typeof colorValue !== 'string') {
      return null;
    }

    const mau = colorValue.trim().toLowerCase();
    if (!mau || mau === 'transparent') {
      return null;
    }

    if (TEN_MAU_XAM.has(mau)) {
      return { r: 128, g: 128, b: 128, a: 1 };
    }

    const hex3 = mau.match(/^#([0-9a-f]{3})$/i);
    if (hex3) {
      const [r, g, b] = hex3[1].split('').map((kyTu) => parseInt(`${kyTu}${kyTu}`, 16));
      return { r, g, b, a: 1 };
    }

    const hex6 = mau.match(/^#([0-9a-f]{6})$/i);
    if (hex6) {
      return {
        r: parseInt(hex6[1].slice(0, 2), 16),
        g: parseInt(hex6[1].slice(2, 4), 16),
        b: parseInt(hex6[1].slice(4, 6), 16),
        a: 1,
      };
    }

    const rgb = mau.match(
      /^rgba?\(\s*(\d+(?:\.\d+)?)\s*[, ]\s*(\d+(?:\.\d+)?)\s*[, ]\s*(\d+(?:\.\d+)?)(?:\s*[, /]\s*(\d*(?:\.\d+)?))?\s*\)$/i,
    );
    if (rgb) {
      return {
        r: Math.max(0, Math.min(255, Number(rgb[1]))),
        g: Math.max(0, Math.min(255, Number(rgb[2]))),
        b: Math.max(0, Math.min(255, Number(rgb[3]))),
        a: rgb[4] == null || rgb[4] === '' ? 1 : Math.max(0, Math.min(1, Number(rgb[4]))),
      };
    }

    const hsl = mau.match(
      /^hsla?\(\s*(\d+(?:\.\d+)?)\s*[, ]\s*(\d+(?:\.\d+)?)%\s*[, ]\s*(\d+(?:\.\d+)?)%(?:\s*[, /]\s*(\d*(?:\.\d+)?))?\s*\)$/i,
    );
    if (hsl) {
      const h = ((Number(hsl[1]) % 360) + 360) % 360 / 360;
      const s = Math.max(0, Math.min(1, Number(hsl[2]) / 100));
      const l = Math.max(0, Math.min(1, Number(hsl[3]) / 100));
      const a = hsl[4] == null || hsl[4] === '' ? 1 : Math.max(0, Math.min(1, Number(hsl[4])));

      if (s === 0) {
        const kenh = Math.round(l * 255);
        return { r: kenh, g: kenh, b: kenh, a };
      }

      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      return {
        r: Math.round(hueToRgb(p, q, h + 1 / 3) * 255),
        g: Math.round(hueToRgb(p, q, h) * 255),
        b: Math.round(hueToRgb(p, q, h - 1 / 3) * 255),
        a,
      };
    }

    return null;
  }

  function laMauChuXamCanChuyenDen(colorValue) {
    const mau = phanTichMau(colorValue);
    if (!mau || mau.a === 0) {
      return false;
    }

    const maxRgb = Math.max(mau.r, mau.g, mau.b);
    const minRgb = Math.min(mau.r, mau.g, mau.b);
    const chenhLechRgb = maxRgb - minRgb;
    const doSang = (0.2126 * mau.r + 0.7152 * mau.g + 0.0722 * mau.b) / 255;
    const doBaoHoa = maxRgb === 0 ? 0 : chenhLechRgb / maxRgb;

    return (
      doSang >= DO_SANG_TOI_THIEU_DOI_MAU &&
      doSang <= DO_SANG_TOI_DA_DOI_MAU &&
      (chenhLechRgb <= CHENH_LECH_RGB_TOI_DA_MAU_XAM ||
        doBaoHoa <= NGUONG_BAO_HOA_MAU_XAM)
    );
  }

  function laStyleFontIcon(styleValue) {
    if (Array.isArray(styleValue)) {
      return styleValue.some((item) => laStyleFontIcon(item));
    }

    return typeof styleValue?.fontFamily === 'string' &&
      MAU_ICON_FONT.test(styleValue.fontFamily);
  }

  function laNoiDungChiCoBieuTuong(children) {
    if (typeof children === 'string') {
      const chuoi = children.trim();
      return !!chuoi && chuoi.length <= 16 && BIEU_TUONG_CHUOI.test(chuoi);
    }

    if (!Array.isArray(children)) {
      return false;
    }

    const noiDung = children
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .join('');

    return !!noiDung && noiDung.length <= 16 && BIEU_TUONG_CHUOI.test(noiDung);
  }

  function chuanHoaStyle(styleValue, tuyChon = {}) {
    if (styleValue == null || styleValue === false) {
      return styleValue;
    }

    if (Array.isArray(styleValue)) {
      let coThayDoi = false;
      const styleMoi = styleValue.map((item) => {
        const itemMoi = chuanHoaStyle(item, tuyChon);
        if (itemMoi !== item) {
          coThayDoi = true;
        }
        return itemMoi;
      });
      return coThayDoi ? styleMoi : styleValue;
    }

    if (typeof styleValue !== 'object') {
      return styleValue;
    }

    const boQuaCoChu = !!tuyChon.boQuaCoChu || laStyleFontIcon(styleValue);
    let styleMoi = styleValue;

    if (!boQuaCoChu && styleValue.fontSize != null) {
      const coChuMoi = gioiHanCoChu(styleValue.fontSize);
      if (coChuMoi !== styleValue.fontSize) {
        styleMoi = styleMoi === styleValue ? { ...styleValue } : styleMoi;
        styleMoi.fontSize = coChuMoi;
      }
    }

    if (Platform.OS === 'web' && typeof styleValue.fontFamily === 'string') {
      const ff = styleValue.fontFamily.trim();
      const laFontHeThongHoacChuaTai =
        ff === 'System' ||
        ff === 'UIFontTextStyleBody' ||
        ff === '.SF UI Text' ||
        /montserrat|nunito(\s+sans)?/i.test(ff);
      if (laFontHeThongHoacChuaTai) {
        styleMoi = styleMoi === styleValue ? { ...styleValue } : styleMoi;
        styleMoi.fontFamily = FONT_CHU.chinh;
      }
    }

    if (
      typeof styleValue.color === 'string' &&
      laMauChuXamCanChuyenDen(styleValue.color)
    ) {
      styleMoi = styleMoi === styleValue ? { ...styleValue } : styleMoi;
      styleMoi.color = MAU_CHU_DEN;
    }

    return styleMoi;
  }

  function chuanHoaProps(type, props) {
    if (!props || typeof props !== 'object') {
      return props;
    }

    const laTextElement = type === Text || type === TextInput;
    const laWebTextElement =
      typeof type === 'string' && THE_WEB_CO_CHU.has(type.toLowerCase());

    if (!laTextElement && !laWebTextElement) {
      return props;
    }

    const boQuaCoChu =
      laNoiDungChiCoBieuTuong(props.children) ||
      laStyleFontIcon(props.style);
    const styleMoi = chuanHoaStyle(props.style, { boQuaCoChu });
    const placeholderTextColorMoi = type === TextInput
      ? props.placeholderTextColor == null ||
        laMauChuXamCanChuyenDen(props.placeholderTextColor)
          ? MAU_CHU_DEN
          : props.placeholderTextColor
      : typeof props.placeholderTextColor === 'string' &&
        laMauChuXamCanChuyenDen(props.placeholderTextColor)
        ? MAU_CHU_DEN
        : props.placeholderTextColor;

    if (
      styleMoi === props.style &&
      placeholderTextColorMoi === props.placeholderTextColor
    ) {
      return props;
    }

    return {
      ...props,
      style: styleMoi,
      placeholderTextColor: placeholderTextColorMoi,
    };
  }

  function bocRuntimeTaoElement(runtimeModule, tenHam) {
    const hamGoc = runtimeModule?.[tenHam];
    if (typeof hamGoc !== 'function' || hamGoc.__phuongChauDaBoc) {
      return;
    }

    const hamDaBoc = function (type, props, ...rest) {
      return hamGoc(type, chuanHoaProps(type, props), ...rest);
    };

    hamDaBoc.__phuongChauDaBoc = true;
    runtimeModule[tenHam] = hamDaBoc;
  }

  function bocReactCreateElement() {
    const hamGoc = React.createElement;
    if (typeof hamGoc !== 'function' || hamGoc.__phuongChauDaBoc) {
      return;
    }

    const hamDaBoc = function (type, props, ...children) {
      const propsCanChuanHoa = children.length > 0
        ? { ...(props || {}), children: children.length === 1 ? children[0] : children }
        : props;

      const propsMoi = chuanHoaProps(type, propsCanChuanHoa);

      if (children.length > 0) {
        const propsCuoi = propsMoi ? { ...propsMoi } : propsMoi;
        const childrenMoi = propsCuoi?.children;
        if (propsCuoi && Object.prototype.hasOwnProperty.call(propsCuoi, 'children')) {
          delete propsCuoi.children;
        }
        return Array.isArray(childrenMoi)
          ? hamGoc(type, propsCuoi, ...childrenMoi)
          : hamGoc(type, propsCuoi, childrenMoi);
      }

      return hamGoc(type, propsMoi, ...children);
    };

    hamDaBoc.__phuongChauDaBoc = true;
    React.createElement = hamDaBoc;
  }

  function bocStyleSheetCreate() {
    const hamGoc = StyleSheet.create;
    if (typeof hamGoc !== 'function' || hamGoc.__phuongChauDaBoc) {
      return;
    }

    const hamDaBoc = function (styleMap) {
      if (!styleMap || typeof styleMap !== 'object') {
        return hamGoc(styleMap);
      }

      const styleMapMoi = Object.entries(styleMap).reduce(
        (ketQua, [tenStyle, giaTriStyle]) => {
          ketQua[tenStyle] = chuanHoaStyle(giaTriStyle, {
            boQuaCoChu: TEN_STYLE_ICON.test(tenStyle),
          });
          return ketQua;
        },
        {},
      );

      return hamGoc(styleMapMoi);
    };

    hamDaBoc.__phuongChauDaBoc = true;
    StyleSheet.create = hamDaBoc;
  }

  function caiDatCssPlaceholderWeb() {
    if (
      typeof document === 'undefined' ||
      !document.head ||
      document.getElementById('phuong-chau-placeholder-style')
    ) {
      return;
    }

    const styleTag = document.createElement('style');
    styleTag.id = 'phuong-chau-placeholder-style';
    styleTag.textContent =
      'input::placeholder, textarea::placeholder { color: #000000 !important; opacity: 1 !important; }';
    document.head.appendChild(styleTag);
  }

  caiDatCssPlaceholderWeb();
  bocRuntimeTaoElement(jsxRuntime, 'jsx');
  bocRuntimeTaoElement(jsxRuntime, 'jsxs');
  bocRuntimeTaoElement(jsxDevRuntime, 'jsxDEV');
  bocReactCreateElement();
  bocStyleSheetCreate();
}
