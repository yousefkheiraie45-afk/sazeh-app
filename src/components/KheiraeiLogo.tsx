import React from 'react';
import Svg, { Circle, Defs, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';

// KHEIRAEI emblem: tick ring, arch with keystone, three columns, wordmark
export function KheiraeiLogo({ size = 96 }: { size?: number }) {
  return (
    <Svg width={size} height={size * 1.15} viewBox="0 0 200 230">
      <Defs>
        <LinearGradient id="kg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#F7DC9B" />
          <Stop offset="0.5" stopColor="#E9B44C" />
          <Stop offset="1" stopColor="#9C7020" />
        </LinearGradient>
      </Defs>
      <Circle cx="100" cy="100" r="94" fill="none" stroke="url(#kg)" strokeWidth="1.5" />
      <Circle cx="100" cy="100" r="86" fill="none" stroke="url(#kg)" strokeWidth="2" strokeDasharray="1.5 7" />
      <Path d="M52 134V94a48 48 0 0 1 96 0v40" fill="none" stroke="url(#kg)" strokeWidth="5" strokeLinecap="round" />
      <Path d="M100 38l7 9-7 9-7-9z" fill="url(#kg)" />
      <Path d="M80 134V102M100 134V74M120 134V102" stroke="url(#kg)" strokeWidth="7" strokeLinecap="round" />
      <Path d="M38 142h124" stroke="url(#kg)" strokeWidth="4" strokeLinecap="round" />
      <Path d="M54 151h92" stroke="url(#kg)" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      <SvgText x="104" y="214" textAnchor="middle" fontSize="25" fontWeight="bold" letterSpacing="7" fill="url(#kg)">KHEIRAEI</SvgText>
    </Svg>
  );
}
