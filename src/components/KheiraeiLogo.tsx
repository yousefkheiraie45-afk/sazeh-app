import React from 'react';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';

// Kheiraei emblem: ring + arch + three columns
export function KheiraeiLogo({ size = 96, color = '#E9B44C' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size * 1.17} viewBox="0 0 120 140">
      <Circle cx="60" cy="56" r="50" fill="none" stroke={color} strokeWidth="3" />
      <Path d="M30 86V52a30 30 0 0 1 60 0v34z" fill="none" stroke={color} strokeWidth="3" />
      <Path d="M45 86V56M60 86V40M75 86V56M24 90h72" stroke={color} strokeWidth="3" strokeLinecap="round" />
      <SvgText x="60" y="132" textAnchor="middle" fontSize="22" fontWeight="bold" fill={color}>خیرائی</SvgText>
    </Svg>
  );
}
