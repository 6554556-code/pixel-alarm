// Виджет на домашний экран: город, часы, дата, погода и ближайшие будильники.
//
// Важно: тело виджета выполняется в отдельной песочнице, отрезанной от
// приложения. Внутри функции нельзя пользоваться хуками, состоянием,
// асинхронностью и значениями из модуля — только тем, что пришло в пропсах.
// Поэтому цвета темы и готовые строки приходят снаружи, из pushWidget.ts.
import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  containerBackground,
  font,
  foregroundStyle,
  frame,
  padding,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';

export type AlarmChip = {
  time: string; // «16:48»
  color: string; // цвет точки-будильника
};

export type HomeWidgetProps = {
  nowMs: number; // момент, который показывает этот кадр расписания
  cityName: string;
  temp: string; // «0°»
  weatherLabel: string; // «Облачно»
  alarms: AlarmChip[]; // до трёх ближайших
  // цвета темы — приходят из приложения, чтобы виджет не лез в настройки
  colorText: string;
  colorDim: string;
  colorCard: string;
  colorBg: string;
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

  return (
    <VStack
      spacing={6}
      modifiers={[
        containerBackground(props.colorBg, 'widget'),
        padding({ all: 14 }),
      ]}
    >
      {/* строка города */}
      <HStack spacing={4}>
        <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle(props.colorText)]}>
          {props.cityName}
        </Text>
        <Spacer />
      </HStack>

      {/* часы слева, погода справа */}
      <HStack spacing={10}>
        <VStack spacing={0}>
          <Text modifiers={[font({ size: 44, weight: 'regular' }), foregroundStyle(props.colorText)]}>
            {time}
          </Text>
          <Text modifiers={[font({ size: 15 }), foregroundStyle(props.colorDim)]}>
            {dateLine}
          </Text>
        </VStack>
        <Spacer />
        <VStack spacing={0}>
          <Text modifiers={[font({ size: 26, weight: 'regular' }), foregroundStyle(props.colorText)]}>
            {props.temp}
          </Text>
          <Text modifiers={[font({ size: 12 }), foregroundStyle(props.colorDim)]}>
            {props.weatherLabel}
          </Text>
        </VStack>
      </HStack>

      <Spacer />

      {/* плашка с ближайшими будильниками */}
      <HStack
        spacing={10}
        modifiers={[
          padding({ vertical: 7, horizontal: 12 }),
          frame({ maxWidth: Infinity }),
        ]}
      >
        {props.alarms.map((a, i) => (
          <HStack key={String(i)} spacing={4}>
            <Text modifiers={[font({ size: 13 }), foregroundStyle(a.color)]}>⏰</Text>
            <Text modifiers={[font({ size: 14 }), foregroundStyle(props.colorText)]}>{a.time}</Text>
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
  colorText: '#1B1430',
  colorDim: '#6B6480',
  colorCard: '#FFFFFF',
  colorBg: '#E6E2F8',
});
