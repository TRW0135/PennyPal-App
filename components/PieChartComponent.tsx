import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Circle, Text as SvgText } from 'react-native-svg';

const { width } = Dimensions.get('window');
const chartSize = Math.min(width - 80, 280);

interface PieChartData {
  name: string;
  total: number;
  percentage: number;
  color: string;
}

interface PieChartComponentProps {
  data: PieChartData[];
}

export function PieChartComponent({ data }: PieChartComponentProps) {
  const total = data.reduce((sum, item) => sum + item.total, 0);
  
  if (total === 0 || data.length === 0) {
    return (
      <View style={styles.emptyChart}>
        <Text style={styles.emptyText}>No spending data available</Text>
      </View>
    );
  }

  const radius = (chartSize - 40) / 2;
  const centerX = chartSize / 2;
  const centerY = chartSize / 2;

  const createPieSlice = (percentage: number, startAngle: number, color: string) => {
    if (percentage === 0) return null;
    
    const angle = (percentage / 100) * 360;
    const endAngle = startAngle + angle;
    
    // Convert to radians
    const startAngleRad = (startAngle * Math.PI) / 180;
    const endAngleRad = (endAngle * Math.PI) / 180;
    
    // Calculate arc endpoints
    const x1 = centerX + radius * Math.cos(startAngleRad);
    const y1 = centerY + radius * Math.sin(startAngleRad);
    const x2 = centerX + radius * Math.cos(endAngleRad);
    const y2 = centerY + radius * Math.sin(endAngleRad);
    
    // Determine if we need a large arc
    const largeArcFlag = angle > 180 ? 1 : 0;
    
    // Create the path
    const pathData = [
      `M ${centerX} ${centerY}`, // Move to center
      `L ${x1} ${y1}`, // Line to start of arc
      `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`, // Arc
      'Z' // Close path back to center
    ].join(' ');
    
    return (
      <Path
        key={`slice-${startAngle}`}
        d={pathData}
        fill={color}
        stroke="#FFFFFF"
        strokeWidth={2}
      />
    );
  };

  let currentAngle = 0;

  return (
    <View style={styles.container}>
      <View style={styles.chartContainer}>
        <Svg width={chartSize} height={chartSize} style={styles.svg}>
          {/* Background circle */}
          <Circle
            cx={centerX}
            cy={centerY}
            r={radius}
            fill="#F3F4F6"
            stroke="#E5E7EB"
            strokeWidth={1}
          />
          
          {/* Pie slices */}
          {data.map((item, index) => {
            const slice = createPieSlice(item.percentage, currentAngle, item.color);
            currentAngle += (item.percentage / 100) * 360;
            return slice;
          })}
          
          {/* Center circle for donut effect */}
          <Circle
            cx={centerX}
            cy={centerY}
            r={radius * 0.4}
            fill="#FFFFFF"
            stroke="#E5E7EB"
            strokeWidth={1}
          />
          
          {/* Center text */}
          <SvgText
            x={centerX}
            y={centerY - 8}
            textAnchor="middle"
            fontSize="18"
            fontWeight="700"
            fill="#111827"
          >
            ${total.toFixed(0)}
          </SvgText>
          <SvgText
            x={centerX}
            y={centerY + 12}
            textAnchor="middle"
            fontSize="12"
            fill="#6B7280"
          >
            Total Spent
          </SvgText>
        </Svg>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        {data.map((item, index) => (
          <View key={index} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: item.color }]} />
            <Text style={styles.legendText}>{item.name}</Text>
            <Text style={styles.legendPercentage}>{item.percentage.toFixed(1)}%</Text>
            <Text style={styles.legendAmount}>${item.total.toFixed(2)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  chartContainer: {
    marginBottom: 24,
    alignItems: 'center',
  },
  svg: {
    backgroundColor: 'transparent',
  },
  legend: {
    width: '100%',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  legendText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
  },
  legendAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  legendPercentage: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
    marginRight: 8,
  },
  emptyChart: {
    width: chartSize,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3AF',
  },
});