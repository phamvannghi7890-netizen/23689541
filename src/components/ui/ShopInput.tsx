import React from 'react';
import { TextInput, TextInputProps, StyleSheet } from 'react-native';

interface ShopInputProps extends TextInputProps {
  error?: boolean;
}

export function ShopInput({ error, style, ...props }: ShopInputProps) {
  return (
    <TextInput
      style={[
        styles.input,
        error && styles.errorInput,
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: '#CCFBF1',
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
  },
  errorInput: {
    borderColor: '#DC2626',
  },
});