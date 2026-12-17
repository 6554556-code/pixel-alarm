// Прямоугольный виджет 4×2: три города со стрелочными часами.
//
// Виджет ничего не вычисляет: время по поясам, углы стрелок и все подписи
// готовит приложение и кладёт в расписание. Здесь только отрисовка.
import {
  Background,
  HStack,
  Image,
  Rectangle,
  Spacer,
  Text,
  VStack,
  ZStack,
} from '@expo/ui/swift-ui';
import {
  background,
  containerBackground,
  font,
  foregroundStyle,
  frame,
  lineLimit,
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
  weatherColor: string; // цвет значка погоды: цвет города, разбавленный фоном
  weatherImage: string; // file://… пиксельный значок; пусто — системный
  color: string; // цвет города
  dialUri: string; // file://… до картинки циферблата, пусто если нет
  hourAngle: number; // градусы
  minuteAngle: number;
};

/** Строка в столбике будильников справа. К городам не привязана. */
export type AlarmTick = {
  time: string; // «15:01»
  color: string; // цвет точки
};

export type CitiesWidgetProps = {
  cities: CityPane[];
  alarms: AlarmTick[];
  alarmIcon: string; // file://… до картинки будильника, пусто если не скопировалась
  bg: string; // file://… фон картинкой (только glam), пусто — однотонный фон
  colorText: string;
  colorDim: string;
  colorCard: string;
  colorOutline: string; // тёмный контур пиксельных плашек
  colorBg: string;
  pixel: boolean;
};

const CitiesWidget = (props: CitiesWidgetProps) => {
  'widget';

  // Всё, что нужно для отрисовки, объявляем внутри: песочница не видит модуль.
  const DIAL = 56; // сторона циферблата
  // пиксельные циферблаты несут ореол: картинка шире циферблата в 5/3 раза,
  // рамка ZStack остаётся DIAL, и свечение просто выходит за неё
  const glow = props.pixel ? 5 / 3 : 1;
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

  // Содержимое плашки погоды: значок и градусы
  const pill = (c: CityPane) => (
    <HStack spacing={4} modifiers={[padding({ vertical: 3, horizontal: 8 })]}>
      {c.weatherImage ? (
        <Image uiImage={c.weatherImage} modifiers={[resizable(), frame({ width: 13, height: 13 })]} />
      ) : (
        <Image systemName={c.weatherIcon} size={11} color={c.weatherColor} />
      )}
      <Text
        modifiers={[
          font({ size: 10 * k, weight: 'medium' }),
          foregroundStyle(props.colorDim),
          lineLimit(1),
        ]}
      >
        {c.weather}
      </Text>
    </HStack>
  );

  // Пиксельная «лесенка», как PixelBox в приложении: контур и заливка,
  // каждый слой — из трёх прямоугольников: узкий во всю высоту, средний
  // и широкий во всю ширину. Вместе они дают ступенчатые углы.
  const STEP = 2;
  const EDGE = 1.5;
  const stair = (content: any, fill: string) => (
    <Background>
      {content}
      <Background.Content>
        <ZStack>
          <Rectangle modifiers={[foregroundStyle(props.colorOutline), padding({ horizontal: 2 * STEP })]} />
          <Rectangle modifiers={[foregroundStyle(props.colorOutline), padding({ all: STEP })]} />
          <Rectangle modifiers={[foregroundStyle(props.colorOutline), padding({ vertical: 2 * STEP })]} />
          <Rectangle
            modifiers={[foregroundStyle(fill), padding({ horizontal: EDGE + 2 * STEP, vertical: EDGE })]}
          />
          <Rectangle modifiers={[foregroundStyle(fill), padding({ all: EDGE + STEP })]} />
          <Rectangle
            modifiers={[foregroundStyle(fill), padding({ horizontal: EDGE, vertical: EDGE + 2 * STEP })]}
          />
        </ZStack>
      </Background.Content>
    </Background>
  );

  const COLUMN = 52; // ширина столбика будильников справа (время кеглем 12 жирным)
  // Колонка города тянется на всю свободную ширину, но не шире этого.
  // Благодаря этому три города делят место поровну, а не жмутся к центру.
  const PANE = 120;

  return (
    <ZStack modifiers={[containerBackground(props.colorBg, 'widget')]}>
      {/* фон картинкой (только glam); отрицательный отступ тянет его за
          системные поля виджета, до самых краёв */}
      {props.bg ? (
        <Image uiImage={props.bg} modifiers={[resizable(), padding({ all: -24 })]} />
      ) : null}
    <HStack spacing={6} modifiers={[padding({ all: 8 })]}>
      {props.cities.map((c, i) => (
        <VStack key={String(i)} spacing={2} modifiers={[frame({ maxWidth: PANE })]}>
          {/* часы */}
          <ZStack modifiers={[frame({ width: DIAL, height: DIAL })]}>
            {c.dialUri ? (
              <Image
                uiImage={c.dialUri}
                modifiers={[resizable(), frame({ width: DIAL * glow, height: DIAL * glow })]}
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

          <Text
            modifiers={[
              font({ size: 11 * k, weight: 'semibold' }),
              foregroundStyle(props.colorText),
              lineLimit(1),
            ]}
          >
            {c.name}
          </Text>
          <Text modifiers={[font({ size: 21 * k }), foregroundStyle(props.colorText)]}>
            {c.time}
          </Text>
          <Text modifiers={[font({ size: 11 * k }), foregroundStyle(props.colorDim)]}>
            {c.date}
          </Text>

          {/* погода плашкой, со значком; чуть отодвинута от даты и приглушена,
              чтобы не перебивать её */}
          {c.weather ? <VStack modifiers={[frame({ height: 3 })]} /> : null}
          {c.weather && props.pixel ? stair(pill(c), props.colorCard) : null}
          {c.weather && !props.pixel ? (
            <HStack modifiers={[background(props.colorCard, shapes.capsule())]}>{pill(c)}</HStack>
          ) : null}


        </VStack>
      ))}

      {/* пока городов меньше трёх, прижимаем колонки влево, а не по центру */}
      {props.cities.length < 3 && <Spacer />}

      {/* столбик будильников: к городам не относится, ближайший сверху.
          По высоте встаёт по центру — так выравнивает сам HStack.
          Внутри строки Spacer не ставим: в колонке 44 точки он отъедал
          место у времени, и «06:31» переносилось на вторую строку. */}
      {props.alarms.length > 0 ? (
        <HStack spacing={0}>
          {/* зазор пошире, чтобы столбик не липнул к последнему городу */}
          <VStack modifiers={[frame({ width: 12 })]} />
          <VStack spacing={5} modifiers={[frame({ width: COLUMN })]}>
            {/* будильник ставим вверху, вровень с циферблатами */}
            <VStack modifiers={[frame({ height: 8 })]} />
            {props.alarmIcon ? (
              <Image
                uiImage={props.alarmIcon}
                modifiers={[resizable(), frame({ width: 24, height: 24 })]}
              />
            ) : (
              <Image systemName="alarm.fill" size={16} color={props.colorDim} />
            )}
            {props.alarms.map((a, i) => (
              <HStack key={String(i)} spacing={4}>
                {/* цветная точка вместо эмодзи: в песочнице виджета надёжнее */}
                <VStack
                  modifiers={[frame({ width: 5, height: 5 }), background(a.color, shapes.circle())]}
                />
                <Text
                  modifiers={[
                    font({ size: 12 * k, weight: 'bold' }),
                    foregroundStyle(props.colorText),
                    lineLimit(1),
                  ]}
                >
                  {a.time}
                </Text>
              </HStack>
            ))}
            {/* прижимаем всё к верху */}
            <Spacer />
          </VStack>
        </HStack>
      ) : null}
    </HStack>
    </ZStack>
  );
};

// Имя должно совпадать с именем в app.json
export default createWidget('CitiesWidget', CitiesWidget, {
  cities: [],
  alarms: [],
  alarmIcon: '',
  bg: '',
  colorText: '#1B1B24',
  colorDim: '#6E6A80',
  colorCard: '#FFFFFF',
  colorOutline: '#3B2A6E',
  colorBg: '#EEEAF8',
  pixel: false,
});
