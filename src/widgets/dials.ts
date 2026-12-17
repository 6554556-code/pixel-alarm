// Картинки для виджета: циферблаты и значок будильника.
//
// Расширение виджета живёт отдельно от приложения и в его папки заглянуть
// не может. Общий доступ есть только к папке группы — её адрес даёт
// widgetsDirectory. Поэтому картинки циферблатов один раз копируем туда,
// а виджету отдаём пути вида file://…
import { Asset } from 'expo-asset';
import { Directory, File } from 'expo-file-system';
import { widgetsDirectory } from 'expo-widgets';

// У каждой темы свой набор. Классические отрисованы из того же описания,
// что и циферблат в приложении (ClockFace.tsx), только без стрелок.
const SETS: Record<string, number[]> = {
  classic: [
    require('../../assets/classic/dial_1.png'),
    require('../../assets/classic/dial_2.png'),
    require('../../assets/classic/dial_3.png'),
  ],
  glam: [
    require('../../assets/glam/dial_1.png'),
    require('../../assets/glam/dial_2.png'),
    require('../../assets/glam/dial_3.png'),
  ],
  pixel: [
    require('../../assets/pixel/dial_1.png'),
    require('../../assets/pixel/dial_2.png'),
    require('../../assets/pixel/dial_3.png'),
  ],
};

const ALARM_ICON = require('../../assets/alarm_icon.png');

const cache = new Map<string, string[]>();

/** Общая папка для картинок виджета. Пусто, если группа не настроена. */
function sharedDir(name: string): Directory | undefined {
  if (!widgetsDirectory) return undefined;
  const dir = new Directory(widgetsDirectory, name);
  if (!dir.exists) dir.create();
  return dir;
}

/** Кладёт файл из бандла в общую папку один раз и отдаёт его адрес. */
async function share(dir: Directory, fileName: string, mod: number): Promise<string> {
  const dest = new File(dir, fileName);
  if (dest.exists) return dest.uri;
  const asset = Asset.fromModule(mod);
  await asset.downloadAsync();
  if (!asset.localUri) return '';
  // именно copySync: асинхронный copy роняет промис мимо внешнего catch
  new File(asset.localUri).copySync(dest);
  return dest.uri;
}

// Фоны glam, нарезанные из assets/glam/background.jpg под пропорции виджетов
const BACKGROUNDS = {
  small: require('../../assets/glam/widget_small.jpg'),
  medium: require('../../assets/glam/widget_medium.jpg'),
  large: require('../../assets/glam/widget_large.jpg'),
};

export type WidgetBackgrounds = { small: string; medium: string; large: string };

let backgrounds: WidgetBackgrounds | undefined;

/** Адреса трёх фонов glam в общей папке. Пустые строки — рисуем однотонный фон. */
export async function backgroundUris(): Promise<WidgetBackgrounds> {
  if (backgrounds) return backgrounds;
  const empty = { small: '', medium: '', large: '' };
  const dir = sharedDir('backgrounds');
  if (!dir) return empty;
  const out = { ...empty };
  for (const key of ['small', 'medium', 'large'] as const) {
    try {
      out[key] = await share(dir, `glam_${key}.jpg`, BACKGROUNDS[key]);
    } catch {
      // этот размер просто останется однотонным
    }
  }
  backgrounds = out;
  return out;
}

// Пиксельные значки погоды — те же, что рисует приложение в пиксельной теме
const PIXEL_WEATHER = {
  sun: require('../../assets/pixel/sun.png'),
  moon: require('../../assets/pixel/moon.png'),
  cloud: require('../../assets/pixel/cloud.png'),
  partly_day: require('../../assets/pixel/partly_day.png'),
  partly_night: require('../../assets/pixel/partly_night.png'),
  fog: require('../../assets/pixel/fog.png'),
  rain: require('../../assets/pixel/rain.png'),
  snow: require('../../assets/pixel/snow.png'),
  storm: require('../../assets/pixel/storm.png'),
};

export type PixelWeatherName = keyof typeof PIXEL_WEATHER;

let pixelWeather: Partial<Record<PixelWeatherName, string>> | undefined;

/** Адреса пиксельных значков погоды. Чего нет — виджет нарисует системный. */
export async function pixelWeatherUris(): Promise<Partial<Record<PixelWeatherName, string>>> {
  if (pixelWeather) return pixelWeather;
  const dir = sharedDir('weather');
  if (!dir) return {};
  const out: Partial<Record<PixelWeatherName, string>> = {};
  for (const name of Object.keys(PIXEL_WEATHER) as PixelWeatherName[]) {
    try {
      const uri = await share(dir, `pixel_${name}.png`, PIXEL_WEATHER[name]);
      if (uri) out[name] = uri;
    } catch {
      // этот значок останется системным
    }
  }
  pixelWeather = out;
  return out;
}

let alarmIcon: string | undefined;

/** Адрес значка будильника для столбика в прямоугольном виджете. */
export async function alarmIconUri(): Promise<string> {
  if (alarmIcon !== undefined) return alarmIcon;
  const dir = sharedDir('icons');
  if (!dir) return '';
  try {
    alarmIcon = await share(dir, 'alarm.png', ALARM_ICON);
  } catch {
    alarmIcon = ''; // не скопировалось — нарисуем системный значок
  }
  return alarmIcon;
}

/** Пути к трём циферблатам темы в общей папке. Копируем только один раз. */
export async function dialUris(themeId: string): Promise<string[]> {
  const set = themeId === 'pixel' || themeId === 'classic' ? themeId : 'glam';
  const ready = cache.get(set);
  if (ready) return ready;
  if (!widgetsDirectory) return []; // группа не настроена — рисуем без циферблатов

  const dir = new Directory(widgetsDirectory, 'dials');
  if (!dir.exists) dir.create();

  const uris: string[] = [];
  for (let i = 0; i < SETS[set].length; i++) {
    const dest = new File(dir, `${set}_${i + 1}.png`);
    try {
      if (!dest.exists) {
        const asset = Asset.fromModule(SETS[set][i]);
        await asset.downloadAsync();
        if (!asset.localUri) continue;
        // именно copySync: асинхронный copy роняет промис мимо этого catch
        new File(asset.localUri).copySync(dest);
      }
      uris.push(dest.uri);
    } catch {
      // не скопировалось — город просто покажется без циферблата
    }
  }
  cache.set(set, uris);
  return uris;
}
