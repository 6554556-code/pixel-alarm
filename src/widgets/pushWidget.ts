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
import { formatDate, formatTime, getZonedTime, nextRing } from '../time';
import type { Weather } from '../weather';
import { formatTemp } from '../weather';
import CitiesWidget, { type CityPane, type CitiesWidgetProps } from './CitiesWidget';
import {
  alarmIconUri,
  backgroundUris,
  dialUris,
  type PixelWeatherName,
  pixelWeatherUris,
} from './dials';
import HomeWidget, {
  type AlarmChip,
  type CityDial,
  type HomeWidgetProps,
} from './HomeWidget';

// На сколько вперёд расписываем кадры. Часы идут по минуте, поэтому
// 12 часов — это 720 записей: хватает на ночь, чтобы утром виджет не стоял
// на вчерашнем времени. Приложение переписывает расписание при каждом
// открытии и при любом изменении городов, будильников или темы.
// Системе все 720 разом не отдаются: патч expo-widgets
// (patches/expo-widgets+58.0.34.patch) выдаёт их окнами по часу,
// иначе большие виджеты не успевали отрисоваться и оставались заглушками.
const MINUTES_AHEAD = 720;

// Сколько будильников помещается в столбик прямоугольного виджета по высоте.
const ALARM_COLUMN = 8;

// Длинные названия режем, иначе колонка расползается и ломает соседей.
// 12 знаков — столько влезает в колонку на самом узком iPhone кеглем 11.
const NAME_MAX = 12;

function shortName(name: string): string {
  return name.length > NAME_MAX ? `${name.slice(0, NAME_MAX - 1)}…` : name;
}

/** Смешивает два цвета #RRGGBB: share — доля первого. Так делаем значок
 *  бледнее, не полагаясь на прозрачность внутри виджета. */
function mix(hex: string, bg: string, share: number): string {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  if (!/^#[0-9a-f]{6}$/i.test(hex) || !/^#[0-9a-f]{6}$/i.test(bg)) return hex;
  let out = '#';
  for (let i = 0; i < 3; i++) {
    const v = Math.round(p(hex, i) * share + p(bg, i) * (1 - share));
    out += v.toString(16).padStart(2, '0');
  }
  return out;
}

/** Когда будильник зазвонит после момента at; undefined — уже не зазвонит. */
function ringAfter(a: Alarm, at: Date): number | undefined {
  if (!a.enabled) return undefined;
  // однократный: знаем точный момент; прозвенел — пропадает из виджета
  if (a.weekdays.length === 0 && a.ringAt) return a.ringAt > at.getTime() ? a.ringAt : undefined;
  // по дням недели — то же правило, что в приложении («через 8:01»)
  return nextRing(a.hour, a.minute, a.weekdays, at).getTime();
}

/** Будильники по порядку звонка, как они видны в момент at. */
function upcoming(alarms: Alarm[], limit: number, at: Date): Alarm[] {
  return alarms
    .map((a) => ({ a, t: ringAfter(a, at) }))
    .filter((x): x is { a: Alarm; t: number } => x.t !== undefined)
    .sort((x, y) => x.t - y.t)
    .slice(0, limit)
    .map((x) => x.a);
}

/** Ближайшие будильники для карточки: время плюс цвет. */
function nextAlarms(alarms: Alarm[], colors: string[], limit: number, at: Date): AlarmChip[] {
  return upcoming(alarms, limit, at).map((a, i) => ({
    time: formatAlarmTime(a),
    color: colors[i % colors.length],
  }));
}

/** Системный значок погоды: имена из набора SF Symbols, файлов не нужно. */
/** Имя пиксельного значка — то же правило, что в WeatherIcon.tsx. */
function pixelWeatherName(w: Weather): PixelWeatherName {
  if (w.kind === 'clear') return w.isDay ? 'sun' : 'moon';
  if (w.kind === 'partly') return w.isDay ? 'partly_day' : 'partly_night';
  return w.kind === 'cloudy' ? 'cloud' : w.kind;
}

/** Адрес пиксельного значка погоды; пусто вне пиксельной темы или без погоды. */
async function weatherImage(theme: Theme, w?: Weather): Promise<string> {
  if (!theme.pixel || !w) return '';
  return (await pixelWeatherUris())[pixelWeatherName(w)] ?? '';
}

function weatherSymbol(w?: Weather): string {
  if (!w) return 'thermometer.medium';
  if (w.kind === 'clear') return w.isDay ? 'sun.max.fill' : 'moon.stars.fill';
  if (w.kind === 'partly') return w.isDay ? 'cloud.sun.fill' : 'cloud.moon.fill';
  if (w.kind === 'fog') return 'cloud.fog.fill';
  if (w.kind === 'rain') return 'cloud.rain.fill';
  if (w.kind === 'snow') return 'cloud.snow.fill';
  if (w.kind === 'storm') return 'cloud.bolt.rain.fill';
  return 'cloud.fill';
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
  cities: City[];
  alarms: Alarm[];
  theme: Theme;
}) {
  const { cities, alarms, theme } = opts;
  const city = cities[0];
  const weather = await cachedWeather(city);
  const c = theme.colors;

  // Нижний блок 4×4 повторяет прямоугольный виджет: три города с часами.
  const shown = cities.slice(0, 3);
  const dials = shown.length > 0 ? await dialUris(theme.id) : [];
  // фон картинкой есть только у glam, остальные темы остаются однотонными
  const bgs = theme.glam ? await backgroundUris() : { small: '', medium: '', large: '' };

  const chipColors = [c.accent, c.accentAlt, c.accent3];
  const base: Omit<HomeWidgetProps, 'nowMs' | 'dials' | 'alarms'> = {
    cityName: city?.name ?? '',
    temp: weather ? formatTemp(weather.temp) : '--',
    weatherLabel: weather?.label ?? '',
    weatherIcon: weatherSymbol(weather),
    weatherImage: await weatherImage(theme, weather),
    colorText: c.text,
    colorDim: c.textMuted,
    // карточку красим сплошным: полупрозрачный rgba() из темы виджет не разберёт
    colorCard: c.surface,
    colorOutline: c.outline,
    colorBg: c.background,
    colorAccent: c.accent,
    // в пиксельной теме углы почти прямые, в остальных — мягкая «пилюля»
    radius: theme.pixel ? 4 : 18,
    bgSmall: bgs.small,
    bgLarge: bgs.large,
    pixel: theme.pixel,
  };

  // Первый кадр — прямо сейчас, дальше по минуте вперёд.
  const start = new Date();
  start.setSeconds(0, 0);
  const entries = [];
  for (let i = 0; i <= MINUTES_AHEAD; i++) {
    const date = new Date(start.getTime() + i * 60_000);
    const panes: CityDial[] = shown.map((item, idx) => {
      const z = getZonedTime(date, item.timeZone);
      return {
        name: shortName(item.name),
        time: formatTime(z),
        date: formatDate(z),
        dialUri: dials[idx] ?? '',
        // стрелки: минутная — шесть градусов на минуту, часовая — тридцать на час
        hourAngle: ((z.hour % 12) + z.minute / 60) * 30,
        minuteAngle: z.minute * 6,
      };
    });
    entries.push({
      date,
      props: {
        ...base,
        nowMs: date.getTime(),
        dials: panes,
        // ближайшие — как они видны в эту минуту: прозвеневшие уходят
        alarms: nextAlarms(alarms, chipColors, 3, date),
      },
    });
  }

  HomeWidget.updateTimeline(entries);
}

/** Прямоугольный виджет: три города со стрелочными часами. */
export async function pushCitiesWidget(opts: {
  cities: City[];
  alarms: Alarm[];
  theme: Theme;
}) {
  const { cities, alarms, theme } = opts;
  const c = theme.colors;
  const colors = [c.accent, c.accentAlt, c.accent3];

  const shown = cities.slice(0, 3);
  if (shown.length === 0) {
    CitiesWidget.updateSnapshot({
      cities: [],
      alarms: [],
      alarmIcon: '',
      bg: '',
      colorText: c.text,
      colorDim: c.textMuted,
      colorCard: c.surface,
      colorOutline: c.outline,
      colorBg: c.background,
      pixel: theme.pixel,
    });
    return;
  }

  const dials = await dialUris(theme.id);
  const alarmIcon = await alarmIconUri(theme.id);
  const bg = theme.glam ? (await backgroundUris()).medium : '';
  const weathers = await Promise.all(shown.map((city) => cachedWeather(city)));
  const images = await Promise.all(weathers.map((w?: Weather) => weatherImage(theme, w)));

  const start = new Date();
  start.setSeconds(0, 0);
  const entries = [];
  for (let i = 0; i <= MINUTES_AHEAD; i++) {
    const date = new Date(start.getTime() + i * 60_000);
    const panes: CityPane[] = shown.map((city, idx) => {
      const z = getZonedTime(date, city.timeZone);
      const w = weathers[idx];
      return {
        name: shortName(city.name),
        time: formatTime(z),
        date: formatDate(z),
        // только градусы: подпись вроде «Облачно» не помещалась в колонку,
        // а про облачность и так говорит значок
        weather: w ? formatTemp(w.temp) : '',
        weatherIcon: weatherSymbol(w),
        weatherImage: images[idx],
        weatherColor: mix(colors[idx % colors.length], c.background, 0.65),
        color: colors[idx % colors.length],
        dialUri: dials[idx] ?? '',
        // стрелки: минутная — шесть градусов на минуту, часовая — тридцать на час
        hourAngle: ((z.hour % 12) + z.minute / 60) * 30,
        minuteAngle: z.minute * 6,
      };
    });
    const props: CitiesWidgetProps = {
      cities: panes,
      // столбик будильников к городам не привязан; считаем на эту минуту
      alarms: nextAlarms(alarms, colors, ALARM_COLUMN, date),
      alarmIcon,
      bg,
      colorText: c.text,
      colorDim: c.textMuted,
      colorCard: c.surface,
      colorOutline: c.outline,
      colorBg: c.background,
      pixel: theme.pixel,
    };
    entries.push({ date, props });
  }

  CitiesWidget.updateTimeline(entries);
}
