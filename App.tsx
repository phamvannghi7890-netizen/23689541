// TH1 | 23689541 | PHAM KIEN CUONG | #STAMP
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import HomeScreen from './src/screens/HomeScreen'; // Đổi thành đường dẫn tương đối

const App = () => {
  return (
    <SafeAreaProvider>
      <HomeScreen />
    </SafeAreaProvider>
  );
};

export default App;