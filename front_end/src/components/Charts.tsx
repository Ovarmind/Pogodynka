import * as React from 'react';
import { LineChart } from '@mui/x-charts/LineChart';
import { axisClasses, markElementClasses } from '@mui/x-charts';

type DeviceData = {
  temperature: string;
  pressure: string;
  humidity: string;
  timestamp?: string;
};

const Charts = ({ history }: { history: DeviceData[] }) => {
  const xLabels = history.map((entry) => entry.timestamp || '');

  const temperature = history.map((entry) => parseFloat(entry.temperature || '0'));
  const pressure = history.map((entry) => parseFloat(entry.pressure || '0') * 0.1);
  const humidity = history.map((entry) => parseFloat(entry.humidity || '0'));

  return (
    <LineChart
  width={1000}
  height={300}
  series={[
    {
      data: pressure,
      label: 'Pressure x10 [hPa]',
      color: '#00e5ff',
      curve: 'linear',
      showMark: true,
    },
    {
      data: humidity,
      label: 'Humidity [%]',
      color: '#7cb342',
      curve: 'linear',
      showMark: true,
    },
    {
      data: temperature,
      label: 'Temperature [°C]',
      color: '#ff4081',
      curve: 'linear',
      showMark: true,
    },
  ]}
  xAxis={[
    {
      scaleType: 'point',
      data: xLabels,
      tickLabelStyle: { fill: '#ccc', fontSize: 12 },
    },
  ]}
  yAxis={[
    {
      min: 0,
      max: 120,
      tickLabelStyle: { fill: '#ccc', fontSize: 12 },
    },
  ]}
  margin={{ top: 30, bottom: 50, left: 60, right: 20 }}
  legend={{
    direction: 'row',
    position: { vertical: 'bottom', horizontal: 'middle' },
  }}
  sx={{
    backgroundColor: '#111',
    borderRadius: 2,
    [`& .${axisClasses.root}`]: {
      stroke: '#555',
    },
    [`& .${axisClasses.tickLabel}`]: {
      fill: '#aaa',
    },
    [`& .${markElementClasses.root}`]: {
      strokeWidth: 2,
      stroke: '#111',
    },
  }}
/>

  );
};

export default Charts;
