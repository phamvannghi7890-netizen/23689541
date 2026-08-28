import React from 'react';
import { Text, TextStyle, TextProps } from 'react-native';

interface TypographyProps extends TextProps {
  variant?: 'regular' | 'medium' | 'bold' | 'title';
  color?: string; // Chấp nhận kiểu chuỗi linh hoạt
  children: React.ReactNode;
  style?: TextStyle | TextStyle[];
}

export function Typography({ variant = 'regular', color, children, style, ...props }: TypographyProps) {
  return (
    <Text style={[{ color: color || '#134E4A' }, style]} {...props}>
      {children}
    </Text>
  );
}