export const COLORS = {
    primary: '#0F766E',
    secondary: '#F59E0B',
    background: '#F0FDFA',
    surface: '#FFFFFF',
    text: '#134E4A',
    textLight: '#5F7A77',
    border: '#CCFBF1',
    error: '#DC2626',
    success: '#16A34A',
    darkBackground: '#042F2E',
    darkSurface: '#0B4F4A',
    darkText: '#F0FDFA',
  };
  
  export const SIZES = {
    base: 8,
    small: 12,
    font: 14,
    medium: 16,
    large: 18,
    extraLarge: 24,
    radius: 12,
  };
  
  export const FONTS = {
    h1: { fontSize: SIZES.extraLarge, fontWeight: 'bold' as const },
    h2: { fontSize: SIZES.large, fontWeight: 'bold' as const },
    body: { fontSize: SIZES.medium },
    caption: { fontSize: SIZES.small },
  };