// Квадратный виджет: один город. Живёт в двух размерах — 2×2 и 4×4.
//
// Важно: тело виджета выполняется в отдельной песочнице, отрезанной от
// приложения. Внутри функции нельзя пользоваться хуками, состоянием,
// асинхронностью и значениями из модуля — только тем, что пришло в пропсах
// и в окружении. Поэтому цвета и готовые строки приходят из pushWidget.ts.
import { HStack, Image, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  background,
  containerBackground,
  font,
  foregroundStyle,
  frame,
  padding,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

export type AlarmChip = {
  time: string; // «16:48»
  color: string; // цвет будильника, как в приложении
};

export type HomeWidgetProps = {
  nowMs: number; // момент, который показывает этот кадр расписания
  cityName: string;
  temp: string; // «−9°»
  weatherLabel: string; // «Облачно»
  weatherIcon: string; // имя системного значка, напр. «cloud.fill»
  alarms: AlarmChip[]; // до трёх ближайших
  // оформление темы — приходит из приложения, виджет в настройки не лезет
  colorText: string;
  colorDim: string;
  colorCard: string;
  colorBg: string;
  colorAccent: string;
  radius: number; // скругление карточки: у пиксельной темы почти нет
  pixel: boolean; // пиксельная тема: шрифт шире, поэтому кегли мельче
};

const HomeWidget = (props: HomeWidgetProps, environment: WidgetEnvironment) => {
  'widget';

  // Всё, что нужно для отрисовки, объявляем здесь же: песочница не видит модуль.
  const DAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  const MONTHS = [
    'янв.', 'февр.', 'мар.', 'апр.', 'мая', 'июня',
    'июля', 'авг.', 'сент.', 'окт.', 'нояб.', 'дек.',
  ];
  const pad = (n: number) => (n < 10 ? '0' + n : String(n));

  const d = new Date(props.nowMs);
  const time = pad(d.getHours()) + ':' + pad(d.getMinutes());
  const dateLine = DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()];

  const small = environment.widgetFamily === 'systemSmall';
  const k = props.pixel ? 0.8 : 1; // пиксельный шрифт шире, ужимаем
  const sz = {
    city: (small ? 11 : 15) * k,
    time: (small ? 34 : 58) * k,
    date: (small ? 11 : 18) * k,
    temp: (small ? 17 : 34) * k,
    label: (small ? 10 : 14) * k,
    chip: (small ? 12 : 17) * k,
    icon: small ? 15 : 34,
  };

  // На 2×2 места мало: показываем один ближайший будильник, на 4×4 — все три.
  const chips = small ? props.alarms.slice(0, 1) : props.alarms;

  // Тонкая вертикальная черта — разделитель, как на макете
  const divider = (h: number) => (
    <VStack
      modifiers={[frame({ width: 1, height: h }), background(props.colorDim, shapes.capsule())]}
    />
  );

  return (
    <VStack
      spacing={small ? 2 : 8}
      modifiers={[
        containerBackground(props.colorBg, 'widget'),
        padding({ all: small ? 12 : 18 }),
      ]}
    >
      {/* город со значком-булавкой */}
      <HStack spacing={4}>
        <Image systemName="location.fill" size={sz.city * 0.85} color={props.colorAccent} />
        <Text modifiers={[font({ size: sz.city, weight: 'semibold' }), foregroundStyle(props.colorDim)]}>
          {props.cityName}
        </Text>
        <Spacer />
      </HStack>

      {small ? (
        // 2×2: всё столбиком
        <VStack spacing={2}>
          <HStack spacing={0}>
            <Text modifiers={[font({ size: sz.time }), foregroundStyle(props.colorText)]}>{time}</Text>
            <Spacer />
          </HStack>
          <HStack spacing={0}>
            <Text modifiers={[font({ size: sz.date }), foregroundStyle(props.colorDim)]}>{dateLine}</Text>
            <Spacer />
          </HStack>
          <HStack spacing={5}>
            <Image systemName={props.weatherIcon} size={sz.icon} color={props.colorAccent} />
            <Text modifiers={[font({ size: sz.temp }), foregroundStyle(props.colorText)]}>{props.temp}</Text>
            <Text modifiers={[font({ size: sz.label }), foregroundStyle(props.colorDim)]}>
              {props.weatherLabel}
            </Text>
            <Spacer />
          </HStack>
        </VStack>
      ) : (
        // 4×4: часы слева, черта, погода справа
        <HStack spacing={14}>
          <VStack spacing={2}>
            <Text modifiers={[font({ size: sz.time }), foregroundStyle(props.colorText)]}>{time}</Text>
            <Text modifiers={[font({ size: sz.date }), foregroundStyle(props.colorDim)]}>{dateLine}</Text>
          </VStack>
          <Spacer />
          {divider(sz.time * 1.3)}
          <VStack spacing={3}>
            <Image systemName={props.weatherIcon} size={sz.icon} color={props.colorAccent} />
            <Text modifiers={[font({ size: sz.temp }), foregroundStyle(props.colorText)]}>{props.temp}</Text>
            <Text modifiers={[font({ size: sz.label }), foregroundStyle(props.colorDim)]}>
              {props.weatherLabel}
            </Text>
          </VStack>
        </HStack>
      )}

      <Spacer />

      {/* карточка с ближайшими будильниками — только если они есть */}
      {chips.length > 0 && (
        <HStack
          spacing={small ? 6 : 12}
          modifiers={[
            padding({ vertical: small ? 6 : 10, horizontal: small ? 10 : 16 }),
            background(props.colorCard, shapes.roundedRectangle({ cornerRadius: props.radius })),
          ]}
        >
          {chips.map((a, i) => (
            <HStack key={String(i)} spacing={small ? 6 : 12}>
              {i > 0 && divider(sz.chip)}
              <HStack spacing={6}>
                {/* цветная точка вместо эмодзи: в песочнице виджета надёжнее */}
                <VStack
                  modifiers={[
                    frame({ width: sz.chip * 0.45, height: sz.chip * 0.45 }),
                    background(a.color, shapes.circle()),
                  ]}
                />
                <Text modifiers={[font({ size: sz.chip }), foregroundStyle(props.colorText)]}>
                  {a.time}
                </Text>
              </HStack>
            </HStack>
          ))}
          <Spacer />
        </HStack>
      )}
    </VStack>
  );
};

// Имя должно совпадать с именем в app.json
export default createWidget('HomeWidget', HomeWidget, {
  nowMs: Date.now(),
  cityName: '',
  temp: '--',
  weatherLabel: '',
  weatherIcon: 'thermometer.medium',
  alarms: [],
  colorText: '#1B1B24',
  colorDim: '#6E6A80',
  colorCard: '#FFFFFF',
  colorBg: '#EEEAF8',
  colorAccent: '#8B6CF0',
  radius: 18,
  pixel: false,
});
