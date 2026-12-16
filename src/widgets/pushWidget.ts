// Отдаём данные виджету.
//
// Виджет сам в интернет не ходит и состояние приложения не видит: всё, что он
// покажет, мы кладём в расписание заранее. Каждая запись расписания — это
// «в такой-то момент показать вот такие пропсы», дальше система крутит их сама,
// даже когда приложение закрыто.
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Alarm } from '../alarms';
import { formatAlarmTime } from '../alarms';
import type { City } from '../cities';
import type { Theme } from '../theme';
import type { Weather } from '../weather';
import { formatTemp } from '../weather';
import HomeWidget, { type AlarmChip, type HomeWidgetProps } from './HomeWidget';

// На сколько вперёд расписываем кадры. Часы идут по минуте, поэтому
// два часа — это 120 записей. Когда приложение откроют снова, запишем заново.
const MINUTES_AHEAD = 120;

/** Ближайшие будильники, по времени суток, не больше трёх. */
function nextAlarms(alarms: Alarm[], colors: string[]): AlarmChip[] {
  const now = new Date();
  const minutesNow = now.getHours() * 60 + now.getMinutes();
  return alarms
    .filter((a) => a.enabled)
    .map((a) => ({ a, at: a.hour * 60 + a.minute }))
    // сначала те, что ещё сегодня, потом завтрашние
    .sort((x, y) => {
      const dx = x.at >= minutesNow ? x.at - minutesNow : x.at - minutesNow + 1440;
      const dy = y.at >= minutesNow ? y.at - minutesNow : y.at - minutesNow + 1440;
      return dx - dy;
    })
    .slice(0, 3)
    .map(({ a }, i) => ({ time: formatAlarmTime(a), color: colors[i % colors.length] }));
}

/** Погода без лишнего запроса: берём ту, что приложение уже сложило в кеш. */
async function cachedWeather(city?: City): Promise<Weather | undefined> {
  if (!city) return undefined;
  try {
    const saved = await AsyncStorage.getItem(`weather:${city.lat},${city.lon}`);
    return saved ? (JSON.parse(saved) as Weather) : undefined;
  } catch {
    return undefined;
  }
}

export async function pushHomeWidget(opts: {
  city?: City;
  alarms: Alarm[];
  theme: Theme;
}) {
  const { city, alarms, theme } = opts;
  const weather = await cachedWeather(city);
  const c = theme.colors;

  const base: Omit<HomeWidgetProps, 'nowMs'> = {
    cityName: city?.name ?? '',
    temp: weather ? formatTemp(weather.temp) : '--',
    weatherLabel: weather?.label ?? '',
    alarms: nextAlarms(alarms, [c.accent, c.accentAlt, c.accent3]),
    colorText: c.text,
    colorDim: c.textMuted,
    // карточку красим сплошным: полупрозрачный rgba() из темы виджет не разберёт
    colorCard: c.surface,
    colorBg: c.background,
    // в пиксельной теме углы почти прямые, в остальных — мягкая «пилюля»
    radius: theme.pixel ? 4 : 18,
    pixel: theme.pixel,
  };

  // Первый кадр — прямо сейчас, дальше по минуте вперёд.
  const start = new Date();
  start.setSeconds(0, 0);
  const entries = [];
  for (let i = 0; i <= MINUTES_AHEAD; i++) {
    const date = new Date(start.getTime() + i * 60_000);
    entries.push({ date, props: { ...base, nowMs: date.getTime() } });
  }

  HomeWidget.updateTimeline(entries);
}
