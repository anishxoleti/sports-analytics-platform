import React from 'react';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { OpaqueColorValue, StyleProp, TextStyle } from 'react-native';

type IconMapping = Record<string, keyof typeof MaterialIcons.glyphMap>;

const MAPPING: IconMapping = {
  'house.fill': 'home',
  'person.fill': 'person',
  'people.fill': 'people',
  'bookmark.fill': 'bookmark',
};

export function IconSymbol({
  name,
  size = 28,
  color = 'black',
  style,
}: {
  name: keyof typeof MAPPING;
  size?: number;
  color?: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
}) {
  const iconName = MAPPING[name];
  return <MaterialIcons name={iconName} size={size} color={color} style={style} />;
}
