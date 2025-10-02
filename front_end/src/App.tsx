import React, { useState, useEffect } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import Charts from './components/Charts';
import axios from './axiosInstance';

import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  CardActionArea,
  Button
} from '@mui/material';
import DeviceThermostatIcon from '@mui/icons-material/DeviceThermostat';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import OpacityIcon from '@mui/icons-material/Opacity';
import { isExpired } from 'react-jwt';

const DEVICE_COUNT = 17;

type DeviceData = {
  temperature: string;
  pressure: string;
  humidity: string;
  timestamp?: string;
};

type Device = {
  id: number;
  data: DeviceData | null;
  isAlert?: boolean;
};

const App = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState(0);
  const [deviceHistory, setDeviceHistory] = useState<DeviceData[]>([]);
  const [showDates, setShowDates] = useState(false);
  const [previousData, setPreviousData] = useState<Map<number, DeviceData>>(new Map());

  const isAuthenticated = () => {
    const token = localStorage.getItem('token');
    return token && !isExpired(token);
  };

  useEffect(() => {
  const prevRaw = localStorage.getItem('prevDeviceData');
  const previous = prevRaw
    ? new Map<number, DeviceData>(JSON.parse(prevRaw))
    : new Map<number, DeviceData>();

  setPreviousData(previous);
}, []);



  useEffect(() => {
    axios
      .get('/data/latest')
      .then((res) => {
        const data = res.data;

        const prevRaw = localStorage.getItem('prevDeviceData');
        const previous = prevRaw
          ? new Map<number, DeviceData>(JSON.parse(prevRaw))
          : new Map<number, DeviceData>();

        const formatted: Device[] = Array.from({ length: DEVICE_COUNT }, (_, id) => {
          const deviceData = data.find((d: any) => d.deviceId === id);

          const newData = deviceData?.temperature != null
            ? {
                temperature: deviceData.temperature.toString(),
                pressure: deviceData.pressure.toString(),
                humidity: deviceData.humidity.toString(),
              }
            : null;

          const prev = previous.get(id);
          let isAlert = false;

          if (prev && newData) {
            const checkDiff = (oldVal: string, newVal: string) => {
              const oldNum = parseFloat(oldVal);
              const newNum = parseFloat(newVal);
              return oldNum !== 0 && Math.abs(newNum - oldNum) / oldNum > 0.2;
            };

            isAlert =
              checkDiff(prev.temperature, newData.temperature) ||
              checkDiff(prev.pressure, newData.pressure) ||
              checkDiff(prev.humidity, newData.humidity);
          }

          return {
            id,
            data: newData,
            isAlert,
          };
        });

        setDevices(formatted);
      })
      .catch((err) => {
        console.error('Błąd podczas pobierania danych:', err);
      });
  }, []);

  useEffect(() => {
    const updatedMap = new Map<number, DeviceData>();
    devices.forEach((d) => {
      if (d.data) {
        updatedMap.set(d.id, d.data);
      }
    });

    setTimeout(() => {
  localStorage.setItem(
    'prevDeviceData',
    JSON.stringify(Array.from(updatedMap.entries()))
  );
}, 500);
  }, [devices]);

  useEffect(() => {
    if (!isAuthenticated()) return;

    axios
      .get(`/data/${selectedDeviceId}`)
      .then((res) => {
        const history = res.data.map((entry: any) => ({
          temperature: entry.temperature.toString(),
          pressure: entry.pressure.toString(),
          humidity: entry.humidity.toString(),
          timestamp: new Date(entry.readingDate).toISOString(),
        }));
        setDeviceHistory(history);
      })
      .catch((err) => console.error(err));
  }, [selectedDeviceId]);

  useEffect(() => {
  if (!isAuthenticated()) return;

  axios
    .get(`/data/${selectedDeviceId}`)
    .then((res) => {
      const history = res.data.map((entry: any) => ({
        temperature: entry.temperature.toString(),
        pressure: entry.pressure.toString(),
        humidity: entry.humidity.toString(),
        timestamp: new Date(entry.readingDate).toISOString(),
      }));
      setDeviceHistory(history);

      const averageData = calculateAverage(history);
      setAverageData(averageData);
    })
    .catch((err) => console.error(err));
}, [selectedDeviceId]);


const [averageData, setAverageData] = useState<DeviceData>({
  temperature: '0',
  pressure: '0',
  humidity: '0',
});


  const calculateAverage = (data: DeviceData[]) => {
  const total = data.reduce(
    (acc, curr) => {
      acc.temperature += parseFloat(curr.temperature);
      acc.pressure += parseFloat(curr.pressure);
      acc.humidity += parseFloat(curr.humidity);
      return acc;
    },
    { temperature: 0, pressure: 0, humidity: 0 }
  );

  const count = data.length;
  return {
    temperature: (total.temperature / count).toFixed(2),
    pressure: (total.pressure / count).toFixed(2),
    humidity: (total.humidity / count).toFixed(2),
  };
};

const Differences = ({ currentData, previousData }: { currentData: DeviceData | null, previousData: DeviceData | null }) => {
  if (!currentData || !previousData) return null;

  const diffTemperature = (parseFloat(currentData.temperature) - parseFloat(previousData.temperature)).toFixed(2);
  const diffPressure = (parseFloat(currentData.pressure) - parseFloat(previousData.pressure)).toFixed(2);
  const diffHumidity = (parseFloat(currentData.humidity) - parseFloat(previousData.humidity)).toFixed(2);

  return (
    <Box sx={{ ml: 2 }}>
      <Typography variant="h6" color="white" gutterBottom>
        Różnice w danych dla Device No. {selectedDeviceId}
      </Typography>
      
      {/* Średnie dane */}
      <Typography variant="body1" color="white">
        Średnia temperatura: {averageData.temperature} °C
      </Typography>
      <Typography variant="body1" color="white">
        Średnie ciśnienie: {averageData.pressure} hPa
      </Typography>
      <Typography variant="body1" color="white">
        Średnia wilgotność: {averageData.humidity}%
      </Typography>

      {/* Różnice */}
      <Typography variant="body1" color="white">
        Różnica temperatury: {diffTemperature} °C
      </Typography>
      <Typography variant="body1" color="white">
        Różnica ciśnienia: {diffPressure} hPa
      </Typography>
      <Typography variant="body1" color="white">
        Różnica wilgotności: {diffHumidity}%
      </Typography>
    </Box>
  );
};




  const selectedDevice = devices.find((d) => d.id === selectedDeviceId);

  return (
    <>
      <Navbar />

      <Button
        variant="outlined"
        onClick={() => setShowDates(!showDates)}
        sx={{
          position: 'absolute',
          left: 20,
          top: 100,
          zIndex: 10,
          color: 'white',
          borderColor: 'white'
        }}
      >
        {showDates ? 'Ukryj daty' : 'Pokaż daty'}
      </Button>

      <Box sx={{ p: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card
              sx={{
                backgroundColor: '#00bcd4',
                color: 'white',
                height: '100%',
              }}
            >
              <CardContent>
                <Typography variant="h6">Device No. {selectedDeviceId}</Typography>
                {selectedDevice?.data ? (
                  <>
                    <Typography variant="body1">
                      <DeviceThermostatIcon /> {selectedDevice.data.temperature} °C
                    </Typography>
                    <Typography variant="body1">
                      <CloudUploadIcon /> {selectedDevice.data.pressure} hPa
                    </Typography>
                    <Typography variant="body1">
                      <OpacityIcon /> {selectedDevice.data.humidity}%
                    </Typography>
                  </>
                ) : (
                  <Typography>No data</Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={12} md={9.6}>
            <Paper sx={{ backgroundColor: '#111', p: 2 }}>
              <Typography variant="h6" color="white" gutterBottom>
                Device No. {selectedDeviceId}
              </Typography>
              <Box mt={2}>
                {isAuthenticated() ? (
                  <Charts history={deviceHistory} />
                ) : (
                  <Typography color="gray">
                    Zaloguj się, aby zobaczyć szczegóły wykresu.
                  </Typography>
                )}
              </Box>
            </Paper>
          </Grid>
          {showDates && (
          <Box sx={{ mt: 2, ml: 2 }}>
            <Typography variant="h6" color="white" gutterBottom>
              Odczyty urządzenia {selectedDeviceId}
            </Typography>
            {deviceHistory.length > 0 ? (
              <ul style={{ color: 'white', paddingLeft: 20 }}>
                {deviceHistory.map((entry, index) => (
                  <li key={index} style={{ marginBottom: 8 }}>
                    {new Date(entry.timestamp!).toLocaleString('pl-PL')}
                    {' '}
                    <Button
                      size="small"
                      color="error"
                      variant="outlined"
                      onClick={() => {
                        axios
                          .delete(
                            `/data/usun/${selectedDeviceId}?timestamp=${encodeURIComponent(entry.timestamp || '')}`
                          )
                          .then(() => {
                            setDeviceHistory((prev) =>
                              prev.filter((_, i) => i !== index)
                            );
                          })
                          .catch((err) => console.error('Błąd usuwania:', err));
                      }}
                    >
                      Usuń
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <Typography color="gray">Brak danych</Typography>
            )}
          </Box>
        )}
        </Grid>

        <Box mt={3} sx={{ overflowX: 'auto', whiteSpace: 'nowrap', pb: 1 }}>
          <Box sx={{ display: 'flex', gap: 2, minHeight: 200, pr: 2 }}>
            {devices.map((device) => (
              <Card
                key={device.id}
                sx={{
                  backgroundColor:
                    device.id === selectedDeviceId
                      ? '#00bcd4'
                      : device.isAlert
                      ? '#b71c1c'
                      : '#1e1e1e',
                  color: 'white',
                  width: 230,
                  flex: '0 0 auto',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <CardActionArea
                  onClick={() => setSelectedDeviceId(device.id)}
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'stretch',
                  }}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6">Device No. {device.id}</Typography>
                    {device.data ? (
                      <>
                        <Typography variant="body1">
                          <DeviceThermostatIcon /> {device.data.temperature} °C
                        </Typography>
                        <Typography variant="body1">
                          <CloudUploadIcon /> {device.data.pressure} hPa
                        </Typography>
                        <Typography variant="body1">
                          <OpacityIcon /> {device.data.humidity}%
                        </Typography>
                      </>
                    ) : (
                      <Typography>No data</Typography>
                    )}
                  </CardContent>
                </CardActionArea>
              </Card>
            ))}
          </Box>
        </Box>
      </Box>
      <Grid item xs={12} sm={6} md={3}>
  <Paper sx={{ backgroundColor: '#111', p: 2 }}>
    <Differences currentData={selectedDevice?.data || null} previousData={previousData.get(selectedDeviceId) || null} />
  </Paper>
</Grid>
    </>
  );
};

export default App;
