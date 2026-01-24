import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useApi } from '@/hooks/useapi';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const weatherImages: { [key: string]: any } = {
  'day-clear.png': require('@/assets/img/day-clear.png'),
  'day-partlycloudy.png': require('@/assets/img/day-partlycloudy.png'),
  'day-cloudy.png': require('@/assets/img/day-cloudy.png'),
  'day-lightrain.png': require('@/assets/img/day-lightrain.png'),
  'day-rain.png': require('@/assets/img/day-rain.png'),
  'day-thunder.png': require('@/assets/img/day-thunder.png'),
  'day-fog.png': require('@/assets/img/day-fog.png'),
  'day-heavysnow.png': require('@/assets/img/day-heavysnow.png'),
  'day-lightsnow.png': require('@/assets/img/day-lightsnow.png'),
  'night-clear.png': require('@/assets/img/night-clear.png'),
  'night-partlycloudy.png': require('@/assets/img/night-partlycloudy.png'),
  'night-cloudy.png': require('@/assets/img/night-cloudy.png'),
  'night-lightrain.png': require('@/assets/img/night-lightrain.png'),
  'night-rain.png': require('@/assets/img/night-rain.png'),
  'night-fog.png': require('@/assets/img/night-fog.png'),
  'night-heavysnow.png': require('@/assets/img/night-heavysnow.png'),
  'night-lightsnow.png': require('@/assets/img/night-lightsnow.png'),
};

const getDayName = (dateString: string) => {
  const date = new Date(dateString);
  const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  return days[date.getDay()];
};

const getWeatherImage = (code: number, isDay: number) => {
  const timePrefix = isDay === 1 ? 'day' : 'night';

  // Clear/Sunny
  if (code === 1000) return `${timePrefix}-clear.png`;
  // Partly cloudy
  if (code === 1003) return `${timePrefix}-partlycloudy.png`;
  // Cloudy/Overcast
  if ([1006, 1009].includes(code)) return `${timePrefix}-cloudy.png`;
  // Mist/Fog
  if ([1030, 1135, 1147].includes(code)) return `${timePrefix}-fog.png`;
  // Rain (light rain codes)
  if ([1063, 1150, 1183, 1240].includes(code)) return `${timePrefix}-lightrain.png`;
  // Rain (moderate/heavy rain codes)
  if ([1189, 1195, 1243, 1246].includes(code)) return `${timePrefix}-rain.png`;
  // Thunderstorm
  if ([1087, 1273, 1276, 1282].includes(code)) return `${timePrefix}-thunder.png`;
  // Snow/Ice
  if ([1225].includes(code)) return `${timePrefix}-heavysnow.png`;
  if ([1114, 1117, 1204, 1213, 1219, 1237].includes(code)) return `${timePrefix}-lightsnow.png`;

  // Default to clear
  return `${timePrefix}-clear.png`;
};

export default function HomeScreen() {
  const [date, setDate] = useState('');
  const { weather, loading, error, suggestions, fetchWeather, searchCities, clearSuggestions } = useApi();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' };
    setDate(now.toLocaleDateString('es-ES', options));
  }, []);

  const handleFetchWeather = () => {
    if (!searchText.trim()) return;
    fetchWeather(searchText.trim());
    clearSuggestions();
  };

  const handleSelectSuggestion = (suggestion: any) => {
    const cityQuery = `${suggestion.name}, ${suggestion.region}`;
    setSearchText(cityQuery);
    fetchWeather(cityQuery);
    clearSuggestions();
  };

  const WeatherDetail = ({ icon, label, value, unit }: { icon: any, label: string, value: string | number | undefined, unit: string }) => {
    const displayValue = unit === '°C' && typeof value === 'number' ? Math.round(value) : value;
    return (
      <View style={styles.detailItem}>
        <MaterialCommunityIcons name={icon} size={24} color={theme.tint} />
        <View style={styles.detailTextContainer}>
          <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>{label}</Text>
          <Text style={[styles.detailValue, { color: theme.text }]}>{displayValue ?? '--'}{unit}</Text>
        </View>
      </View>
    );
  };

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>
      
      <ImageBackground
        source={weather ? weatherImages[getWeatherImage(weather.current.condition.code, weather.current.is_day)] : weatherImages['day-clear.png']}
        style={styles.header}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['rgba(0,0,0,0.4)', 'rgba(0,0,0,0.1)', 'rgba(0,0,0,0.4)']}
          style={StyleSheet.absoluteFillObject}
        />
        
        <View style={styles.searchBarContainer}>
          <View style={[styles.searchBar, { backgroundColor: 'rgba(255, 255, 255, 0.2)' }]}>
            <MaterialIcons name="search" size={24} color="white" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search for city..."
              value={searchText}
              onChangeText={(text) => { setSearchText(text); searchCities(text); }}
              placeholderTextColor="rgba(255, 255, 255, 0.7)"
              onSubmitEditing={handleFetchWeather}
            />
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <TouchableOpacity onPress={handleFetchWeather}>
                <MaterialIcons name="chevron-right" size={24} color="white" />
              </TouchableOpacity>
            )}
          </View>

          {suggestions.length > 0 && (
            <View style={styles.suggestionsContainer}>
              {suggestions.slice(0, 5).map((suggestion, index) => (
                <TouchableOpacity
                  key={suggestion.id || index}
                  style={[
                    styles.suggestionItem,
                    index === 4 || index === suggestions.length - 1 ? { borderBottomWidth: 0 } : {}
                  ]}
                  onPress={() => handleSelectSuggestion(suggestion)}
                >
                  <View style={styles.suggestionContent}>
                    <MaterialIcons name="location-on" size={18} color={theme.icon} style={styles.suggestionIcon} />
                    <View style={styles.suggestionTextContainer}>
                      <Text style={styles.suggestionName}>{suggestion.name}</Text>
                      <Text style={styles.suggestionLocation}>{suggestion.region}, {suggestion.country}</Text>
                    </View>
                    <MaterialIcons name="chevron-right" size={18} color="rgba(0,0,0,0.3)" />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={styles.topInfoContainer}>
          <Text style={styles.dateText}>{weather ? new Date(weather.location.localtime).toLocaleString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : date}</Text>
          <Text style={styles.cityText}>{weather?.location.region && weather?.location.name ?
          `${weather.location.region}, ${weather.location.name}`
          : 'Select a City'}</Text>
        </View>

        <View style={styles.mainWeatherContainer}>
          <Text style={styles.tempText}>{weather?.current.temp_c ? Math.round(weather.current.temp_c) : '--'}°C</Text>
          <Text style={styles.conditionText}>{weather?.current.condition.text ?? '---'}</Text>
          <Text style={styles.minMaxText}>
            {weather?.forecast.forecastday[0].day.maxtemp_c ? Math.round(weather.forecast.forecastday[0].day.maxtemp_c) : '--'}° / {weather?.forecast.forecastday[0].day.mintemp_c ? Math.round(weather.forecast.forecastday[0].day.mintemp_c) : '--'}°
          </Text>
        </View>
      </ImageBackground>

      <View style={styles.detailsContainer}>
        <View style={[styles.card, { backgroundColor: colorScheme === 'dark' ? '#1c1c1e' : '#f2f2f7' }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Detalles del Clima</Text>
          <View style={styles.detailsGrid}>
            <WeatherDetail
              icon="water-percent"
              label="Humedad"
              value={weather?.current.humidity}
              unit="%"
            />
            <WeatherDetail
              icon="weather-windy"
              label="Viento"
              value={weather?.current.wind_kph}
              unit=" km/h"
            />
            <WeatherDetail
              icon="weather-rainy"
              label="Prob. Lluvia"
              value={weather?.forecast.forecastday[0].day.daily_chance_of_rain}
              unit="%"
            />
            <WeatherDetail
              icon="thermometer"
              label="Sensación"
              value={weather?.current.feelslike_c}
              unit="°C"
            />
          </View>
        </View>

        {error && (
          <View style={styles.errorContainer}>
            <MaterialIcons name="error-outline" size={24} color="#ff3b30" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {weather?.forecast && (
          <View style={styles.forecastContainer}>
            <Text style={[styles.subtitle, { color: theme.text }]}>Pronóstico próximos días</Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {weather.forecast.forecastday.map((item: any, index: number) => (
                <View key={index} style={[styles.forecastCard, { backgroundColor: colorScheme === 'dark' ? '#1c1c1e' : '#f2f2f7' }]}>
                  <Text style={[styles.date, { color: theme.textSecondary }]}>{getDayName(item.date)}</Text>

                  <Image
                    source={{ uri: `https:${item.day.condition.icon}` }}
                    style={{ width: 50, height: 50 }}
                  />

                  <Text style={[styles.tempMax, { color: theme.text }]}>Máx: {Math.round(item.day.maxtemp_c)}°</Text>
                  <Text style={[styles.tempMin, { color: theme.textSecondary }]}>Mín: {Math.round(item.day.mintemp_c)}°</Text>
                  <Text style={[styles.rain, { color: theme.textSecondary }]}>🌧 {item.day.daily_chance_of_rain}%</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  header: {
    height: 500,
    justifyContent: 'space-between',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  searchBarContainer: {
    width: '100%',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    borderRadius: 23,
    paddingHorizontal: 15,
    backdropFilter: 'blur(10px)',
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: 'white',
    paddingHorizontal: 10,
  },
  topInfoContainer: {
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  cityText: {
    fontSize: 20,
    fontWeight: '600',
    color: 'white',
  },
  mainWeatherContainer: {
    alignItems: 'center',
  },
  tempText: {
    fontSize: 96,
    fontWeight: '200',
    color: 'white',
    includeFontPadding: false,
  },
  conditionText: {
    fontSize: 24,
    color: 'white',
    fontWeight: '500',
    marginBottom: 8,
  },
  minMaxText: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '400',
  },
  detailsContainer: {
    padding: 20,
    marginTop: -30,
  },
  card: {
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 20,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  detailItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  detailTextContainer: {
    marginLeft: 12,
  },
  detailLabel: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 2,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
  },
  errorText: {
    color: '#ff3b30',
    marginLeft: 10,
    fontSize: 14,
    flex: 1,
  },
  forecastContainer: { marginTop: 20, paddingHorizontal: 10 },
  subtitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  forecastCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginRight: 10,
    alignItems: 'center',
    elevation: 2,
    width: 120
  },
  date: { fontSize: 12, fontWeight: 'bold', color: '#555' },
  tempMax: { fontSize: 14, color: '#ff4500', fontWeight: 'bold' },
  tempMin: { fontSize: 14, color: '#007bff' },
  rain: { fontSize: 11, color: '#666', marginTop: 5 },
  
  suggestionsContainer: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    maxHeight: 500,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
    zIndex: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  suggestionItem: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  suggestionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  suggestionIcon: {
    marginRight: 10,
    opacity: 0.7,
  },
  suggestionTextContainer: {
    flex: 1,
  },
  suggestionName: {
    fontSize: 16,
    color: '#1a1a1a',
    fontWeight: '600',
    fontFamily: 'System',
  },
  suggestionLocation: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
    fontFamily: 'System',
  },
});
