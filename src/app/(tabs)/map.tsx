import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, PanResponder, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { EventRow } from '../../components/event/EventCards';
import { CATEGORY_ICON, FilterSheet } from '../../components/sheets/FilterSheet';
import { Img, T } from '../../components/ui/core';
import { Category, EventItem } from '../../types/models';
import { Icon, SvgName } from '../../icons/Icon';
import { useApp } from '../../store/AppStore';
import { colors, shadows, type } from '../../theme';
import { matchesFilter } from '../../utils/filter';
import { useInsets, useScreen } from '../../utils/layout';
import { searchable, useI18n } from '../../i18n';

// Ảnh bản đồ trong Figma: rect (-623,-77) 1023x889, độ mờ 0.6 trên nền #F9F9F9
const MAP_W = 1023;
const MAP_H = 889;
const START = { x: -623, y: -77 };
const PIN: Record<Category, SvgName> = { music: 'pin_music', food: 'pin_food', art: 'pin_art', sports: 'pin_sports' };
const CHIPS: { key: Category; color: string }[] = [
  { key: 'sports', color: colors.sports },
  { key: 'music', color: colors.music },
  { key: 'food', color: colors.food },
  { key: 'art', color: colors.art },
];
const CARD_STEP = 327 + 13;
const TAB_BAR = 88;

export default function MapScreen() {
  const app = useApp();
  const { t, l } = useI18n();
  const insets = useInsets();
  const screen = useScreen();
  const [cat, setCat] = useState<Category | null>(null);
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(0);
  const [filterOpen, setFilterOpen] = useState(false);
  const list = useRef<FlatList<EventItem>>(null);

  const events = useMemo(
    () =>
      app.upcoming.filter(
        (e) =>
          matchesFilter(e, app.filter) &&
          (!cat || e.category === cat) &&
          (!q.trim() || `${searchable(e.title)} ${searchable(e.venue)}`.toLowerCase().includes(q.trim().toLowerCase())),
      ),
    [app.upcoming, app.filter, cat, q],
  );

  // Kéo bản đồ: dùng offset của Animated.ValueXY, thả tay thì bật về trong giới hạn ảnh
  const [pos] = useState(() => new Animated.ValueXY(START));
  const clamp = useCallback(
    (x: number, y: number) => ({
      x: Math.min(0, Math.max(screen.width - MAP_W, x)),
      y: Math.min(0, Math.max(screen.height - MAP_H, y)),
    }),
    [screen.width, screen.height],
  );
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) + Math.abs(g.dy) > 4,
        onPanResponderGrant: () => pos.extractOffset(),
        onPanResponderMove: Animated.event([null, { dx: pos.x, dy: pos.y }], { useNativeDriver: false }),
        onPanResponderRelease: () => {
          pos.flattenOffset();
          pos.stopAnimation((v) => Animated.spring(pos, { toValue: clamp(v.x, v.y), useNativeDriver: false, bounciness: 0 }).start());
        },
      }),
    [pos, clamp],
  );

  const moveTo = (target: { x: number; y: number }) =>
    Animated.spring(pos, { toValue: target, useNativeDriver: false, bounciness: 0 }).start();

  const focus = (i: number, scrollList = true) => {
    const e = events[i];
    if (!e) return;
    setSelected(i);
    moveTo(clamp(screen.width / 2 - e.mapX - 21, screen.height / 2.6 - e.mapY));
    if (scrollList) list.current?.scrollToOffset({ offset: i * CARD_STEP, animated: true });
  };

  const recenter = () => moveTo(START);

  const top = Math.max(insets.top - 19, 25);

  return (
    <View style={{ flex: 1, backgroundColor: '#F9F9F9', overflow: 'hidden' }}>
      <StatusBar style="dark" />
      <Animated.View {...pan.panHandlers} style={[st.map, { transform: pos.getTranslateTransform() }]}>
        <Img src="map" style={{ width: MAP_W, height: MAP_H, opacity: 0.6 }} contentFit="fill" />
        {events.map((e, i) => (
          <Pressable
            key={e.id}
            onPress={() => focus(i)}
            accessibilityLabel={l(e.title)}
            style={[st.pin, { left: e.mapX, top: e.mapY, transform: [{ scale: i === selected ? 1.15 : 1 }], zIndex: i === selected ? 2 : 1 }]}
          >
            <Icon name={PIN[e.category]} width={42} />
          </Pressable>
        ))}
      </Animated.View>

      <LinearGradient pointerEvents="none" colors={['#FFFFFF', 'rgba(255,255,255,0)']} style={[st.fade, { top: 0, opacity: 0.43 }]} />

      {/* Ô tìm kiếm 262x51 + nút định vị 51x51 */}
      <View style={[st.topRow, { top }]}>
        <View style={st.searchBox}>
          <Icon name="chevron_left" size={12} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder={t.map.search}
            placeholderTextColor="rgba(97, 102, 121, 0.5)"
            allowFontScaling={false}
            style={st.searchInput}
          />
        </View>
        <Pressable onPress={recenter} style={st.squareBtn} accessibilityLabel={t.map.myLocation}>
          <Icon name="target" size={22} />
        </Pressable>
      </View>

      {/* Chip danh mục (Auto layout: pad 10/13, gap 10, bo 107) */}
      <View style={{ position: 'absolute', top: top + 71, left: 0, right: 0 }}>
        <FlatList
          horizontal
          data={CHIPS}
          keyExtractor={(c) => c.key}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 25, gap: 11, paddingBottom: 8 }}
          renderItem={({ item: c }) => {
            const on = cat === c.key;
            return (
              <Pressable
                onPress={() => {
                  setCat(on ? null : c.key);
                  setSelected(0);
                }}
                style={[st.chip, on && { backgroundColor: c.color }]}
              >
                <Icon name={CATEGORY_ICON[c.key]} size={19.64} color={on ? '#FFFFFF' : c.color} />
                <T style={[st.chipText, on && { color: '#fff' }]}>{t.categories[c.key]}</T>
              </Pressable>
            );
          }}
        />
      </View>

      <LinearGradient pointerEvents="none" colors={['rgba(255,255,255,0)', '#FFFFFF']} locations={[0, 0.59]} style={[st.fade, { bottom: 0, opacity: 0.43 }]} />

      <Pressable onPress={() => setFilterOpen(true)} style={[st.roundBtn, { bottom: TAB_BAR + 12 + 106 + 38 }]} accessibilityLabel={t.common.filters}>
        <Icon name="map_filter" size={27.8} />
      </Pressable>

      {/* Card/Light 327x106, cách nhau 13 */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: TAB_BAR + 12, height: 120 }}>
        {events.length ? (
          <FlatList
            ref={list}
            horizontal
            data={events}
            keyExtractor={(e) => e.id}
            snapToInterval={CARD_STEP}
            decelerationRate="fast"
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 24, gap: 13, paddingBottom: 14 }}
            onMomentumScrollEnd={(ev) => focus(Math.round(ev.nativeEvent.contentOffset.x / CARD_STEP), false)}
            renderItem={({ item }) => (
              <View style={{ boxShadow: shadows.mapCard, borderRadius: 16 }}>
                <EventRow event={item} variant="list" />
              </View>
            )}
          />
        ) : (
          <View style={[st.empty]}>
            <T style={{ color: colors.sub }}>{t.map.empty}</T>
          </View>
        )}
      </View>

      <FilterSheet visible={filterOpen} onClose={() => setFilterOpen(false)} />
    </View>
  );
}

const st = StyleSheet.create({
  map: { position: 'absolute', left: 0, top: 0, width: MAP_W, height: MAP_H },
  pin: { position: 'absolute' },
  fade: { position: 'absolute', left: 0, right: 0, height: 181 },
  topRow: { position: 'absolute', left: 25, right: 25, flexDirection: 'row', justifyContent: 'space-between' },
  searchBox: {
    width: 262,
    height: 51,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: '#fff',
    boxShadow: shadows.mapBox,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 15.5,
  },
  searchInput: { flex: 1, height: '100%', marginLeft: 16.5, fontFamily: type.body3.fontFamily, fontSize: 14, color: colors.title, outlineStyle: 'none' } as object,
  squareBtn: {
    width: 51,
    height: 51,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: '#fff',
    boxShadow: shadows.mapBox,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    height: 40,
    borderRadius: 107,
    backgroundColor: '#fff',
    boxShadow: shadows.mapChip,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    gap: 10,
  },
  chipText: { fontFamily: type.body3.fontFamily, fontSize: 16.61, lineHeight: 20, color: colors.title },
  roundBtn: {
    position: 'absolute',
    right: 25,
    width: 51,
    height: 51,
    borderRadius: 25.5,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: '#fff',
    boxShadow: shadows.mapBox,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { marginHorizontal: 24, height: 106, borderRadius: 16, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
});
