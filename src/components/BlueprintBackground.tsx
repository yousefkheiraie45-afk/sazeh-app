import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Svg, { Line, Rect, Circle } from 'react-native-svg';
import { darkColors } from '../theme';

export function BlueprintBackground() {
  return (
    <View style={styles.container}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        {/* Grid lines */}
        {Array.from({ length: 20 }, (_, i) => (
          <React.Fragment key={`h-${i}`}>
            <Line
              x1={0}
              y1={i * 40}
              x2="100%"
              y2={i * 40}
              stroke={darkColors.bluePrintGrid}
              strokeWidth={1}
            />
            <Line
              x1={i * 40}
              y1={0}
              x2={i * 40}
              y2="100%"
              stroke={darkColors.bluePrintGrid}
              strokeWidth={1}
            />
          </React.Fragment>
        ))}
        
        {/* Decorative blueprint elements */}
        <Circle cx="15%" cy="20%" r="30" stroke={darkColors.bluePrintGrid} strokeWidth={2} fill="none" />
        <Rect x="60%" y="60%" width="60" height="60" stroke={darkColors.bluePrintGrid} strokeWidth={2} fill="none" rx={4} />
        <Line x1="30%" y1="70%" x2="70%" y2="30%" stroke={darkColors.bluePrintGrid} strokeWidth={1.5} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: darkColors.background,
  },
});
