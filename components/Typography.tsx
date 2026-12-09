import React from 'react';
import { StyleSheet, Text as NativeText, TextInput as NativeTextInput } from 'react-native';
import type { TextProps, TextInputProps, StyleProp, TextStyle } from 'react-native';

const faces: Record<string, string> = {
  normal: 'PlusJakartaSans_400Regular',
  400: 'PlusJakartaSans_400Regular',
  500: 'PlusJakartaSans_500Medium',
  600: 'PlusJakartaSans_600SemiBold',
  700: 'PlusJakartaSans_700Bold',
  bold: 'PlusJakartaSans_700Bold',
  800: 'PlusJakartaSans_800ExtraBold',
};

function jakartaStyle(style: StyleProp<TextStyle>): TextStyle {
  const weight = StyleSheet.flatten(style)?.fontWeight ?? '500';
  // Each bundled face already includes its weight.
  return { fontFamily: faces[weight] ?? faces[500], fontWeight: 'normal' };
}

export function Text({ style, ...props }: TextProps) {
  return <NativeText {...props} style={[style, jakartaStyle(style)]} />;
}

export function TextInput({ style, ...props }: TextInputProps) {
  return <NativeTextInput {...props} style={[style, jakartaStyle(style)]} />;
}
