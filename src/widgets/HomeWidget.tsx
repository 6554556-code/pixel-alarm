// Виджет на домашний экран: город, часы, дата, погода и ближайшие будильники.
//
// Важно: тело виджета выполняется в отдельной песочнице, отрезанной от
// приложения. Внутри функции нельзя пользоваться хуками, состоянием,
// асинхронностью и значениями из модуля — только тем, что пришло в пропсах.
// Поэтому цвета, скругления и готовые строки приходят снаружи, из pushWidget.ts.
import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  background,
  containerBackground,
  font,
  foregroundStyle,
  padding,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';

export type AlarmChip = {
  time: string; // «16:48»
  color: string; // цвет будильника, как в приложении
};

export type HomeWidgetProps = {
  nowMs: number; // момент, который показывает этот кадр расписания
  cityName: string;
  temp: string; // «−9°»
  weatherLabel: string; // «Облачно»
  alarms: AlarmChip[]; // до трёх ближайших
  // оформление темы — приходит из приложения, виджет в настройки не лезет
  colorText: string;
  colorDim: string;
  colorCard: string;
  colorBg: string;
  radius: number; // скругление карточки: у пиксельной темы почти нет
  pixel: boolean; // пиксельная тема: буквы крупнее и разрежены
};

const HomeWidget = (props: HomeWidgetProps) => {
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

  // В пиксельной теме шрифт шире, поэтому время набираем мельче
  const timeSize = props.pixel ? 36 : 46;
  const tempSize = props.pixel ? 22 : 28;

  return (
    <VStack
      spacing={8}
      modifiers={[
        containerBackground(props.colorBg, 'widget'),
        padding({ all: 14 }),
      ]}
    >
      {/* город */}
      <HStack spacing={4}>
        <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle(props.colorDim)]}>
          {props.cityName}
        </Text>
        <Spacer />
      </HStack>

      {/* часы слева, погода справа */}
      <HStack spacing={12}>
        <VStack spacing={2}>
          <Text modifiers={[font({ size: timeSize }), foregroundStyle(props.colorText)]}>
            {time}
          </Text>
          <Text modifiers={[font({ size: 14 }), foregroundStyle(props.colorDim)]}>
            {dateLine}
          </Text>
        </VStack>
        <Spacer />
        <VStack spacing={2}>
          <Text modifiers={[font({ size: tempSize }), foregroundStyle(props.colorText)]}>
            {props.temp}
          </Text>
          <Text modifiers={[font({ size: 12 }), foregroundStyle(props.colorDim)]}>
            {props.weatherLabel}
          </Text>
        </VStack>
      </HStack>

      <Spacer />

      {/* карточка с ближайшими будильниками */}
      <HStack
        spacing={14}
        modifiers={[
          padding({ vertical: 8, horizontal: 14 }),
          background(props.colorCard, shapes.roundedRectangle({ cornerRadius: props.radius })),
        ]}
      >
        {props.alarms.map((a, i) => (
          <HStack key={String(i)} spacing={5}>
            <Text modifiers={[font({ size: 12 }), foregroundStyle(a.color)]}>⏰</Text>
            <Text modifiers={[font({ size: 15 }), foregroundStyle(props.colorText)]}>{a.time}</Text>
          </HStack>
        ))}
        <Spacer />
      </HStack>
    </VStack>
  );
};

// Имя должно совпадать с именем в app.json
export default createWidget('HomeWidget', HomeWidget, {
  nowMs: Date.now(),
  cityName: '',
  temp: '--',
  weatherLabel: '',
  alarms: [],
  colorText: '#1B1B24',
  colorDim: '#6E6A80',
  colorCard: '#FFFFFF',
  colorBg: '#EEEAF8',
  radius: 18,
  pixel: false,
});
