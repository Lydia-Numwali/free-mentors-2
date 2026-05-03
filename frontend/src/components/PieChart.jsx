import React from 'react';
import { Box, Typography } from '@mui/material';

export default function PieChart({ data, size = 200 }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let currentAngle = -90; // Start from top

  const slices = data.map((item, index) => {
    const percentage = (item.value / total) * 100;
    const angle = (item.value / total) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    
    currentAngle = endAngle;

    // Calculate path for pie slice
    const startX = size / 2 + (size / 2) * Math.cos((Math.PI * startAngle) / 180);
    const startY = size / 2 + (size / 2) * Math.sin((Math.PI * startAngle) / 180);
    const endX = size / 2 + (size / 2) * Math.cos((Math.PI * endAngle) / 180);
    const endY = size / 2 + (size / 2) * Math.sin((Math.PI * endAngle) / 180);
    
    const largeArc = angle > 180 ? 1 : 0;
    
    const pathData = [
      `M ${size / 2} ${size / 2}`,
      `L ${startX} ${startY}`,
      `A ${size / 2} ${size / 2} 0 ${largeArc} 1 ${endX} ${endY}`,
      'Z'
    ].join(' ');

    return {
      path: pathData,
      color: item.color,
      label: item.label,
      value: item.value,
      percentage: percentage.toFixed(1)
    };
  });

  return (
    <Box>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {slices.map((slice, index) => (
          <g key={index}>
            <path
              d={slice.path}
              fill={slice.color}
              stroke="white"
              strokeWidth="2"
            />
          </g>
        ))}
      </svg>
      
      {/* Legend */}
      <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
        {slices.map((slice, index) => (
          <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 16,
                height: 16,
                bgcolor: slice.color,
                borderRadius: 0.5,
              }}
            />
            <Typography variant="body2" sx={{ flex: 1 }}>
              {slice.label}
            </Typography>
            <Typography variant="body2" fontWeight={600}>
              {slice.value} ({slice.percentage}%)
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
