// Квадратный виджет: один город. Живёт в двух размерах — 2×2 и 4×4.
//
// Важно: тело виджета выполняется в отдельной песочнице, отрезанной от
// приложения. Внутри функции нельзя пользоваться хуками, состоянием,
// асинхронностью и значениями из модуля — только тем, что пришло в пропсах
// и в окружении. Поэтому цвета и готовые строки приходят из pushWidget.ts.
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
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

export type AlarmChip = {
  time: string; // «16:48»
  color: string; // цвет будильника, как в приложении
};

/** Город в нижнем блоке 4×4: те же стрелочные часы, что в прямоугольном. */
export type CityDial = {
  name: string; // «Москва»
  time: string; // «05:20»
  date: string; // «Чт, 17 дек.»
  dialUri: string; // file://… до картинки, пусто если не скопировалась
  hourAngle: number; // градусы
  minuteAngle: number;
};

export type HomeWidgetProps = {
  nowMs: number; // момент, который показывает этот кадр расписания
  cityName: string;
  dials: CityDial[]; // блок трёх городов, рисуем только на 4×4
  bgSmall: string; // file://… фон для 2×2, пусто — однотонный фон
  bgLarge: string; // то же для 4×4
  temp: string; // «−9°»
  weatherLabel: string; // «Облачно»
  weatherIcon: string; // имя системного значка, напр. «cloud.fill»
  weatherImage: string; // file://… пиксельный значок; пусто — системный
  alarms: AlarmChip[]; // до трёх ближайших
  // оформление темы — приходит из приложения, виджет в настройки не лезет
  colorText: string;
  colorDim: string;
  colorCard: string;
  colorOutline: string; // тёмный контур пиксельных плашек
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

  // Значок погоды: в пиксельной теме твой рисованный, иначе системный.
  // Рисованный чуть крупнее — как в приложении (+4).
  const weatherIco = () =>
    props.weatherImage ? (
      <Image
        uiImage={props.weatherImage}
        modifiers={[resizable(), frame({ width: sz.icon + 4, height: sz.icon + 4 })]}
      />
    ) : (
      <Image systemName={props.weatherIcon} size={sz.icon} color={props.colorAccent} />
    );

  // Пиксельная «лесенка», как PixelBox в приложении: контур и заливка,
  // каждый слой — из трёх прямоугольников: узкий во всю высоту, средний
  // и широкий во всю ширину. Вместе они дают ступенчатые углы.
  const STEP = 3;
  const EDGE = 2;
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

  // Стрелка: коробочка во весь циферблат, внутри капсула, сдвинутая вверх.
  // Поворачиваем коробочку — значит вращение идёт вокруг центра циферблата.
  const DIAL = 72;
  // пиксельные циферблаты несут ореол: картинка шире циферблата в 5/3 раза,
  // рамка ZStack остаётся DIAL, и свечение просто выходит за неё
  const glow = props.pixel ? 5 / 3 : 1;
  const hand = (angle: number, len: number, w: number) => (
    <HStack modifiers={[frame({ width: DIAL, height: DIAL }), rotationEffect(angle)]}>
      <VStack
        modifiers={[
          frame({ width: w, height: DIAL * len }),
          background(props.colorText, shapes.capsule()),
          offset({ x: 0, y: (-DIAL * len) / 2 }),
        ]}
      />
    </HStack>
  );

  // Карточка ближайших будильников
  const card = () => (
    <HStack
      spacing={small ? 6 : 12}
      modifiers={[
        padding({ vertical: small ? 6 : 10, horizontal: small ? 10 : 16 }),
        // в пиксельной теме фон рисует «лесенка», здесь только отступы
        ...(props.pixel
          ? []
          : [background(props.colorCard, shapes.roundedRectangle({ cornerRadius: props.radius }))]),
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
  );

  // Фон картинкой (только glam). Отрицательный отступ растягивает его
  // за системные поля виджета, чтобы картинка доходила до краёв.
  const bg = small ? props.bgSmall : props.bgLarge;

  return (
    <ZStack modifiers={[containerBackground(props.colorBg, 'widget')]}>
      {bg ? <Image uiImage={bg} modifiers={[resizable(), padding({ all: -24 })]} /> : null}
    <VStack
      spacing={small ? 2 : 8}
      modifiers={[padding({ all: small ? 12 : 18 })]}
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
          {/* на 2×2 подпись погоды не ставим: не влезает и переносится */}
          <HStack spacing={5}>
            {weatherIco()}
            <Text modifiers={[font({ size: sz.temp }), foregroundStyle(props.colorText)]}>{props.temp}</Text>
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
            {weatherIco()}
            <Text modifiers={[font({ size: sz.temp }), foregroundStyle(props.colorText)]}>{props.temp}</Text>
            <Text modifiers={[font({ size: sz.label }), foregroundStyle(props.colorDim)]}>
              {props.weatherLabel}
            </Text>
          </VStack>
        </HStack>
      )}

      <Spacer />

      {/* блок трёх городов — только на 4×4, на 2×2 для него нет места */}
      {!small && props.dials.length > 0 && (
        <HStack spacing={6}>
          {props.dials.map((c, i) => (
            <VStack key={String(i)} spacing={2} modifiers={[frame({ maxWidth: 140 })]}>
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
                {hand(c.hourAngle, 0.26, 4)}
                {hand(c.minuteAngle, 0.38, 2.6)}
              </ZStack>
              <Text
                modifiers={[
                  font({ size: 13 * k, weight: 'semibold' }),
                  foregroundStyle(props.colorText),
                  lineLimit(1),
                ]}
              >
                {c.name}
              </Text>
              <Text
                modifiers={[font({ size: 23 * k }), foregroundStyle(props.colorText), lineLimit(1)]}
              >
                {c.time}
              </Text>
              <Text
                modifiers={[font({ size: 11 * k }), foregroundStyle(props.colorDim), lineLimit(1)]}
              >
                {c.date}
              </Text>
            </VStack>
          ))}
        </HStack>
      )}

      {!small && props.dials.length > 0 && <Spacer />}

      {/* карточка с ближайшими будильниками — только если они есть */}
      {chips.length > 0 && props.pixel && stair(card(), props.colorCard)}
      {chips.length > 0 && !props.pixel && card()}
    </VStack>
    </ZStack>
  );
};

// Имя должно совпадать с именем в app.json
export default createWidget('HomeWidget', HomeWidget, {
  nowMs: Date.now(),
  cityName: '',
  dials: [],
  bgSmall: '',
  bgLarge: '',
  temp: '--',
  weatherLabel: '',
  weatherIcon: 'thermometer.medium',
  weatherImage: '',
  alarms: [],
  colorText: '#1B1B24',
  colorDim: '#6E6A80',
  colorCard: '#FFFFFF',
  colorOutline: '#3B2A6E',
  colorBg: '#EEEAF8',
  colorAccent: '#8B6CF0',
  radius: 18,
  pixel: false,
});
