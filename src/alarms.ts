// Будильники: модель, сохранение в памяти телефона и связь с системными будильниками (AlarmKit).
//
// Главное правило: «правда» о будильниках — в нашем списке (AsyncStorage).
// Каждый раз, когда будильник меняется, мы пересинхронизируем его с системой:
// снимаем старый и, если он включён, ставим заново.

import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, PermissionsAndroid, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AlarmScheduler from 'react-native-alarm-scheduler';
import { DEFAULT_MELODY, melodyFileUri } from './melodies';
import { nextRing } from './time';

export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7; // 1 = понедельник … 7 = воскресенье

export type Alarm = {
  id: string; // UUID — AlarmKit требует именно такой формат
  hour: number;
  minute: number;
  weekdays: Weekday[]; // пусто = однократно
  note: string; // заметка, показывается на экране звонка
  melody: string; // id мелодии из melodies.ts
  enabled: boolean;
  snooze: boolean; // «Повтор»: кнопка повторного звонка на экране будильника
  snoozeMinutes: number; // «Каждые N мин»
  ringAt?: number; // для однократных: когда зазвонит (мс). Прошло → будильник сам выключается
  kind: 'alarm' | 'reminder'; // будильник (AlarmKit) или мягкое напоминание — этап В
  theme?: string; // тема-аватарка: кухня, сон, встреча… — этап В
};

const STORAGE_KEY = 'alarms:v1';

// --- Помощники ---

// UUID v4 без внешних библиотек
export function newId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export function newAlarm(hour: number, minute: number, patch: Partial<Alarm> = {}): Alarm {
  return {
    id: newId(),
    hour,
    minute,
    weekdays: [],
    note: '',
    melody: DEFAULT_MELODY,
    enabled: true,
    snooze: true,
    snoozeMinutes: 10,
    kind: 'alarm',
    ...patch,
  };
}

const pad = (n: number) => String(n).padStart(2, '0');
export const formatAlarmTime = (a: Pick<Alarm, 'hour' | 'minute'>) => `${pad(a.hour)}:${pad(a.minute)}`;

const WEEKDAY_SHORT: Record<Weekday, string> = { 1: 'Пн', 2: 'Вт', 3: 'Ср', 4: 'Чт', 5: 'Пт', 6: 'Сб', 7: 'Вс' };

// «Однократно», «Каждый день», «Будни», «Выходные» или «Пн Ср Пт»
export function formatRepeat(weekdays: Weekday[]) {
  const set = new Set(weekdays);
  if (set.size === 0) return 'Однократно';
  if (set.size === 7) return 'Каждый день';
  if (set.size === 5 && [1, 2, 3, 4, 5].every((d) => set.has(d as Weekday))) return 'Будни';
  if (set.size === 2 && set.has(6) && set.has(7)) return 'Выходные';
  return [...set].sort().map((d) => WEEKDAY_SHORT[d]).join(' ');
}

// --- Связь с системой ---

// Однократному включённому будильнику запоминаем момент звонка
function withRingAt(a: Alarm): Alarm {
  if (!a.enabled || a.weekdays.length > 0) return { ...a, ringAt: undefined };
  return { ...a, ringAt: nextRing(a.hour, a.minute, []).getTime() };
}

// Сколько ждём после звонка, прежде чем погасить переключатель (вдруг человек ещё смахивает)
const EXPIRE_GRACE_MS = 60_000;

// Когда прозвенит отложенный «Повтор» будильника (мс), 0 — повтора нет.
// Функцию добавляет наш патч библиотеки: на iPhone время запоминается при нажатии
// «Повтора» и отдаётся, пока повтор стоит в системе; на Android — так же, по времени.
async function snoozeDueOf(a: Alarm): Promise<number> {
  if (!a.enabled || !a.snooze) return 0;
  try {
    const mod = AlarmScheduler as unknown as { getSnoozeDueAsync?: (id: string) => Promise<number> };
    return mod.getSnoozeDueAsync ? await mod.getSnoozeDueAsync(a.id) : 0;
  } catch {
    return 0;
  }
}

export type SnoozeDue = Record<string, number>;

/** Повторы всех включённых будильников с «Повтором». */
async function snoozeDues(list: Alarm[]): Promise<SnoozeDue> {
  const dues = await Promise.all(list.map(snoozeDueOf));
  const out: SnoozeDue = {};
  list.forEach((a, i) => {
    if (dues[i] > 0) out[a.id] = dues[i];
  });
  return out;
}

/**
 * Когда будильник зазвонит на самом деле: ближайшее из обычного звонка и ждущего
 * «Повтора». Без этого отложенный будильник на 04:50 в 04:51 показывал «через 23 ч 59 мин».
 * Повтор с неизвестным временем (1) не учитываем.
 */
export function nextRingTime(a: Pick<Alarm, 'id' | 'hour' | 'minute' | 'weekdays'>, snooze: SnoozeDue, now = Date.now()): number {
  const regular = nextRing(a.hour, a.minute, a.weekdays, new Date(now)).getTime();
  const due = snooze[a.id] ?? 0;
  return due > now ? Math.min(due, regular) : regular;
}

// Какие однократные будильники уже отзвонили и пора гасить их переключатель.
// Тех, что ждут «Повтора», не трогаем — как в «Часах» iPhone: пока повтор впереди,
// переключатель включён, и выключить его — значит отменить повтор.
function rungIds(list: Alarm[], snooze: SnoozeDue): Set<string> {
  const now = Date.now();
  return new Set(
    list.filter((a) => a.enabled && a.ringAt && a.ringAt + EXPIRE_GRACE_MS <= now && !snooze[a.id]).map((a) => a.id),
  );
}

const switchOff = (list: Alarm[], ids: Set<string>): Alarm[] =>
  list.map((a) => (ids.has(a.id) && a.enabled ? { ...a, enabled: false, ringAt: undefined } : a));

let permissionAsked = false;

async function ensurePermission() {
  const first = !permissionAsked;
  const p = first ? await AlarmScheduler.requestPermissionsAsync() : await AlarmScheduler.getPermissionsAsync();
  permissionAsked = true;
  // Android 13+: без уведомлений будильник не сможет выйти на экран блокировки.
  // Спрашиваем один раз; отказ не блокирует — звук всё равно пойдёт.
  if (first && Platform.OS === 'android' && Platform.Version >= 33) {
    await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS).catch(() => {});
  }
  if (p.status !== 'authorized') {
    throw new Error('Нет разрешения на будильники. Включи его в Настройках → Будильник.');
  }
}

// id отложенного «Повтора» — тот же UUID, первые 4 символа заменены (так же считает нативный патч)
export const snoozeIdFor = (id: string) => '5e00' + id.toLowerCase().slice(4);

// Снять будильник из системы вместе с его отложенным «Повтором» (если их там нет — не страшно)
async function unschedule(id: string) {
  for (const target of [id, snoozeIdFor(id)]) {
    try {
      await AlarmScheduler.cancelAlarmAsync(target);
    } catch {
      // уже снят
    }
  }
}

// Свои настройки Android. Отдельной переменной, а не прямо в вызове: поля snoozeMinutes
// нет в типах библиотеки — его добавляет наш патч (patches/react-native-alarm-scheduler+1.1.0.patch).
function androidOptions(alarm: Alarm) {
  const snooze = alarm.snooze ? alarm.snoozeMinutes : 0;
  return {
    alertBody: 'Будильник',
    secondaryButtonTitle: snooze > 0 ? 'Повтор' : 'Открыть',
    snoozeMinutes: snooze,
  };
}

// Привести систему в соответствие с нашим будильником
async function sync(alarm: Alarm) {
  await unschedule(alarm.id);
  if (!alarm.enabled) return;
  await ensurePermission();
  await AlarmScheduler.scheduleAlarmAsync({
    id: alarm.id,
    hour: alarm.hour,
    minute: alarm.minute,
    weekdays: alarm.weekdays,
    title: alarm.note || 'Будильник',
    ios: {
      soundUri: await melodyFileUri(alarm.melody),
      stopButtonTitle: 'Стоп',
      secondaryButtonTitle: 'Повтор',
      // Кнопка «Повтор» на экране звонка (наш нативный патч библиотеки, см. patches/)
      snoozeMinutes: alarm.snooze ? alarm.snoozeMinutes : 0,
    },
    // Android берёт звук и «Стоп» из блока ios. Здесь — то, что у него своё.
    // Вторая кнопка на Android есть всегда: с повтором — «Повтор», без него — «Открыть»
    // (патч библиотеки в обоих случаях гасит звонок).
    android: androidOptions(alarm),
  });
}

// --- Хук для экранов ---

export function useAlarms() {
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const alarmsRef = useRef<Alarm[]>([]); // всегда свежий список для async-функций
  // Когда прозвенят отложенные «Повторы» — для «через …» и переключателей
  const [snoozeDue, setSnoozeDue] = useState<SnoozeDue>({});
  // Любая правка будильника пересинхронизирует его с системой, а это снимает и повтор
  const dropSnooze = useCallback((ids: string[]) => {
    setSnoozeDue((d) => {
      if (!ids.some((id) => id in d)) return d;
      const next = { ...d };
      ids.forEach((id) => delete next[id]);
      return next;
    });
  }, []);

  const commit = useCallback((list: Alarm[]) => {
    // Всегда по времени: от раннего к позднему
    const next = [...list].sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute));
    alarmsRef.current = next;
    setAlarms(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  // Загрузка при старте
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(async (saved) => {
        if (saved) {
          const stored = JSON.parse(saved) as Alarm[];
          // Сразу гасим однократные, которые прозвенели, пока приложение было закрыто
          // (кроме ждущих «Повтора»)
          const dues = await snoozeDues(stored);
          const list = switchOff(stored, rungIds(stored, dues));
          alarmsRef.current = list;
          setAlarms(list);
          setSnoozeDue(dues);
        }
      })
      .catch(() => {});
  }, []);

  // Однократные будильники, которые уже прозвенели, выключаем — как в «Часах» iPhone
  const expireRung = useCallback(async () => {
    const dues = await snoozeDues(alarmsRef.current);
    setSnoozeDue(dues);
    const ids = rungIds(alarmsRef.current, dues);
    if (ids.size === 0) return;
    // список мог измениться, пока спрашивали систему, — гасим по свежему
    const fresh = alarmsRef.current;
    const still = new Set(
      [...ids].filter((id) => {
        const a = fresh.find((x) => x.id === id);
        return a?.enabled && a.ringAt && a.ringAt + EXPIRE_GRACE_MS <= Date.now();
      }),
    );
    if (still.size > 0) commit(switchOff(fresh, still));
  }, [commit]);

  // Проверяем при возврате в приложение и раз в 30 секунд, пока оно открыто
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') expireRung().catch(() => {});
    });
    const id = setInterval(() => expireRung().catch(() => {}), 30_000);
    return () => {
      sub.remove();
      clearInterval(id);
    };
  }, [expireRung]);

  // Синхронизация с понятной ошибкой на экране, если что-то пошло не так
  const syncWithReport = useCallback(
    async (alarm: Alarm) => {
      try {
        await sync(alarm);
      } catch (e) {
        // Не удалось поставить — показываем будильник выключенным, чтобы не врать
        commit(alarmsRef.current.map((a) => (a.id === alarm.id ? { ...a, enabled: false } : a)));
        Alert.alert('Будильник не поставлен', String(e instanceof Error ? e.message : e));
      }
    },
    [commit],
  );

  const addAlarm = useCallback(
    (input: Alarm) => {
      const alarm = withRingAt(input);
      commit([...alarmsRef.current, alarm]);
      syncWithReport(alarm);
    },
    [commit, syncWithReport],
  );

  const updateAlarm = useCallback(
    (id: string, patch: Partial<Alarm>) => {
      let updated: Alarm | undefined;
      const next = alarmsRef.current.map((a) => (a.id === id ? (updated = withRingAt({ ...a, ...patch })) : a));
      commit(next);
      dropSnooze([id]);
      if (updated) syncWithReport(updated);
    },
    [commit, syncWithReport, dropSnooze],
  );

  const toggleAlarm = useCallback(
    (id: string) => {
      const a = alarmsRef.current.find((x) => x.id === id);
      if (a) updateAlarm(id, { enabled: !a.enabled });
    },
    [updateAlarm],
  );

  const removeAlarms = useCallback(
    (ids: string[]) => {
      const drop = new Set(ids);
      commit(alarmsRef.current.filter((a) => !drop.has(a.id)));
      dropSnooze(ids);
      ids.forEach(unschedule);
    },
    [commit, dropSnooze],
  );

  return { alarms, snoozeDue, addAlarm, updateAlarm, toggleAlarm, removeAlarms };
}
