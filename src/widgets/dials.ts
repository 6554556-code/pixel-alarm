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
  // со свечением, запечённым в картинку (рецепт neonGlow из Pixel.tsx);
  // сам циферблат занимает 3/5 картинки, остальное — ореол
  pixel: [
    require('../../assets/pixel/widget_dial_1.png'),
    require('../../assets/pixel/widget_dial_2.png'),
    require('../../assets/pixel/widget_dial_3.png'),
  ],
};

// Значок над столбиком будильников: пиксельная тема — свой, остальные — стеклянный
const ALARM_ICONS = {
  glass: require('../../assets/alarm_icon.png'),
  pixel: require('../../assets/pixel/alarm_clock.png'),
};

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
  try {
    // именно copySync: асинхронный copy роняет промис мимо внешнего catch
    new File(asset.localUri).copySync(dest);
  } catch (e) {
    // Оба виджета обновляются разом: соседний запрос мог положить файл,
    // пока мы его скачивали. Файл на месте — значит, всё хорошо.
    if (!dest.exists) throw e;
  }
  return dest.uri;
}

/** Один запрос на всех: пока первый копирует, второй ждёт его, а не бежит
 *  параллельно и не спотыкается о полускопированные файлы. */
function once<T>(run: () => Promise<T>): () => Promise<T> {
  let pending: Promise<T> | undefined;
  return () => (pending ??= run());
}

// Фоны glam, нарезанные из assets/glam/background.jpg под пропорции виджетов
const BACKGROUNDS = {
  small: require('../../assets/glam/widget_small.jpg'),
  medium: require('../../assets/glam/widget_medium.jpg'),
  large: require('../../assets/glam/widget_large.jpg'),
};

export type WidgetBackgrounds = { small: string; medium: string; large: string };

/** Адреса трёх фонов glam в общей папке. Пустые строки — рисуем однотонный фон. */
export const backgroundUris = once(async (): Promise<WidgetBackgrounds> => {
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
  return out;
});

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

/** Адреса пиксельных значков погоды. Чего нет — виджет нарисует системный. */
export const pixelWeatherUris = once(async (): Promise<Partial<Record<PixelWeatherName, string>>> => {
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
  return out;
});

const alarmIconJobs = {
  glass: once(async (): Promise<string> => {
    const dir = sharedDir('icons');
    if (!dir) return '';
    try {
      return await share(dir, 'alarm.png', ALARM_ICONS.glass);
    } catch {
      return ''; // не скопировалось — нарисуем системный значок
    }
  }),
  pixel: once(async (): Promise<string> => {
    const dir = sharedDir('icons');
    if (!dir) return '';
    try {
      return await share(dir, 'alarm_pixel.png', ALARM_ICONS.pixel);
    } catch {
      return '';
    }
  }),
};

/** Адрес значка будильника для столбика в прямоугольном виджете. */
export function alarmIconUri(themeId: string): Promise<string> {
  return themeId === 'pixel' ? alarmIconJobs.pixel() : alarmIconJobs.glass();
}

/** Пути к трём циферблатам темы в общей папке. Копируем только один раз. */
const FILE_NAMES: Record<string, string> = {
  classic: 'classic',
  glam: 'glam',
  pixel: 'pixel_glow',
};

const dialJobs = new Map<string, Promise<string[]>>();

export function dialUris(themeId: string): Promise<string[]> {
  const set = themeId === 'pixel' || themeId === 'classic' ? themeId : 'glam';
  let job = dialJobs.get(set);
  if (!job) {
    job = (async () => {
      const dir = sharedDir('dials');
      if (!dir) return []; // группа не настроена — рисуем без циферблатов
      const uris: string[] = [];
      for (let i = 0; i < SETS[set].length; i++) {
        try {
          // Имя меняется вместе с картинкой: копирование пропускает файлы,
          // которые уже лежат в папке, и иначе остались бы старые.
          const uri = await share(dir, `${FILE_NAMES[set]}_${i + 1}.png`, SETS[set][i]);
          if (uri) uris.push(uri);
        } catch {
          // не скопировалось — город просто покажется без циферблата
        }
      }
      return uris;
    })();
    dialJobs.set(set, job);
  }
  return job;
}
