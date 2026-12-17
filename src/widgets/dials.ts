// Циферблаты для виджета.
//
// Расширение виджета живёт отдельно от приложения и в его папки заглянуть
// не может. Общий доступ есть только к папке группы — её адрес даёт
// widgetsDirectory. Поэтому картинки циферблатов один раз копируем туда,
// а виджету отдаём пути вида file://…
import { Asset } from 'expo-asset';
import { Directory, File } from 'expo-file-system';
import { widgetsDirectory } from 'expo-widgets';

// Классика своего набора не имеет — берёт стеклянные из glam
const SETS: Record<string, number[]> = {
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

const cache = new Map<string, string[]>();

/** Пути к трём циферблатам темы в общей папке. Копируем только один раз. */
export async function dialUris(themeId: string): Promise<string[]> {
  const set = themeId === 'pixel' ? 'pixel' : 'glam';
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
<<<<<<< HEAD
        new File(asset.localUri).copy(dest);
=======
        // именно copySync: асинхронный copy роняет промис мимо этого catch
        new File(asset.localUri).copySync(dest);
>>>>>>> 4057b38b123fce684816807bfa7e7c5abbb184b8
      }
      uris.push(dest.uri);
    } catch {
      // не скопировалось — город просто покажется без циферблата
    }
  }
  cache.set(set, uris);
  return uris;
}
