// Прямоугольный виджет 4×2: три города со стрелочными часами.
//
// Виджет ничего не вычисляет: время по поясам, углы стрелок и все подписи
// готовит приложение и кладёт в расписание. Здесь только отрисовка.
import { HStack, Image, Spacer, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import {
  background,
  containerBackground,
  font,
  foregroundStyle,
  frame,
  offset,
  padding,
  resizable,
  rotationEffect,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';

export type CityPane = {
  name: string; // «Москва»
  time: string; // «23:09»
  date: string; // «Ср, 16 дек.»
  weather: string; // «Облачно, −9°»
  weatherIcon: string; // имя системного значка, напр. «cloud.fill»
  alarmTime: string; // «15:01», пусто если будильников нет
  alarmNote: string; // «Будет жарко»
  color: string; // цвет города
  dialUri: string; // file://… до картинки циферблата, пусто если нет
  hourAngle: number; // градусы
  minuteAngle: number;
};

export type CitiesWidgetProps = {
  cities: CityPane[];
  colorText: string;
  colorDim: string;
  colorCard: string;
  colorBg: string;
  pixel: boolean;
};

const CitiesWidget = (props: CitiesWidgetProps) => {
  'widget';

  // Всё, что нужно для отрисовки, объявляем внутри: песочница не видит модуль.
  const DIAL = 56; // сторона циферблата
  const k = props.pixel ? 0.82 : 1; // пиксельный шрифт шире, ужимаем кегли

  // Стрелка: коробочка во весь циферблат, внутри капсула, сдвинутая вверх.
  // Поворачиваем коробочку — значит вращение идёт вокруг центра циферблата.
  const hand = (angle: number, len: number, w: number, color: string) => (
    <HStack modifiers={[frame({ width: DIAL, height: DIAL }), rotationEffect(angle)]}>
      <VStack
        modifiers={[
          frame({ width: w, height: DIAL * len }),
          background(color, shapes.capsule()),
          offset({ x: 0, y: (-DIAL * len) / 2 }),
        ]}
      />
    </HStack>
  );

  return (
    <HStack
      spacing={8}
      modifiers={[containerBackground(props.colorBg, 'widget'), padding({ all: 10 })]}
    >
      {props.cities.map((c, i) => (
        <VStack key={String(i)} spacing={2}>
          {/* часы */}
          <ZStack modifiers={[frame({ width: DIAL, height: DIAL })]}>
            {c.dialUri ? (
              <Image
                uiImage={c.dialUri}
                modifiers={[resizable(), frame({ width: DIAL, height: DIAL })]}
              />
            ) : (
              <VStack
                modifiers={[
                  frame({ width: DIAL, height: DIAL }),
                  background(props.colorCard, shapes.circle()),
                ]}
              />
            )}
            {hand(c.hourAngle, 0.26, 3.4, props.colorText)}
            {hand(c.minuteAngle, 0.38, 2.2, props.colorText)}
          </ZStack>

          <Text modifiers={[font({ size: 11 * k, weight: 'semibold' }), foregroundStyle(props.colorText)]}>
            {c.name}
          </Text>
          <Text modifiers={[font({ size: 21 * k }), foregroundStyle(props.colorText)]}>
            {c.time}
          </Text>
          <Text modifiers={[font({ size: 10 * k }), foregroundStyle(props.colorDim)]}>
            {c.date}
          </Text>

          {/* погода плашкой, со значком */}
          {c.weather ? (
            <HStack
              spacing={4}
              modifiers={[
                padding({ vertical: 3, horizontal: 8 }),
                background(props.colorCard, shapes.capsule()),
              ]}
            >
              <Image systemName={c.weatherIcon} size={11} color={c.color} />
              <Text modifiers={[font({ size: 10 * k }), foregroundStyle(props.colorText)]}>
                {c.weather}
              </Text>
            </HStack>
          ) : null}

          {/* ближайший будильник */}
          {c.alarmTime ? (
            <HStack spacing={5}>
              {/* цветная точка вместо эмодзи: в песочнице виджета надёжнее */}
              <VStack
                modifiers={[frame({ width: 5, height: 5 }), background(c.color, shapes.circle())]}
              />
              <Text modifiers={[font({ size: 10 * k }), foregroundStyle(props.colorText)]}>
                {c.alarmTime}
              </Text>
              <Text modifiers={[font({ size: 9 * k }), foregroundStyle(props.colorDim)]}>
                {c.alarmNote}
              </Text>
            </HStack>
          ) : null}
        </VStack>
      ))}
      {/* пока городов меньше трёх, прижимаем колонки влево, а не по центру */}
      {props.cities.length < 3 && <Spacer />}
    </HStack>
  );
};

// Имя должно совпадать с именем в app.json
export default createWidget('CitiesWidget', CitiesWidget, {
  cities: [],
  colorText: '#1B1B24',
  colorDim: '#6E6A80',
  colorCard: '#FFFFFF',
  colorBg: '#EEEAF8',
  pixel: false,
});
