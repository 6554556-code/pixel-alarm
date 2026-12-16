// Библиотека мелодий.
// Новая мелодия = положить файл в assets/sounds и добавить строчку сюда. Пересборка не нужна:
// звук отдаётся будильнику «на лету» (проверено разведкой — работает и в беззвучном режиме).

import { Asset } from 'expo-asset';

// Разделы библиотеки звуков. Порядок здесь = порядок на экране.
// Иконки — твои рисунки (assets/categories), белые на прозрачном → красятся в любой цвет темы.
export const CATEGORIES = [
  { id: 'chiptune', name: 'Чиптюн', icon: require('../assets/categories/chiptune.png') },
  { id: 'sleep', name: 'Сон', icon: require('../assets/categories/sleep.png') },
  { id: 'food', name: 'Еда', icon: require('../assets/categories/food.png') },
  { id: 'home', name: 'Дом', icon: require('../assets/categories/home.png') },
  { id: 'tv', name: 'ТВ', icon: require('../assets/categories/tv.png') },
  { id: 'love', name: 'Любовь', icon: require('../assets/categories/love.png') },
  { id: 'fun', name: 'Развлечения', icon: require('../assets/categories/fun.png') },
  { id: 'meds', name: 'Лекарства', icon: require('../assets/categories/meds.png') },
  { id: 'sport', name: 'Спорт', icon: require('../assets/categories/sport.png') },
  { id: 'work', name: 'Работа', icon: require('../assets/categories/work.png') },
  { id: 'meetings', name: 'Встречи', icon: require('../assets/categories/meetings.png') },
  { id: 'study', name: 'Учёба', icon: require('../assets/categories/study.png') },
  { id: 'car', name: 'Машина', icon: require('../assets/categories/car.png') },
  { id: 'travel', name: 'Путешествия', icon: require('../assets/categories/travel.png') },
  { id: 'baby', name: 'Ребёнок', icon: require('../assets/categories/baby.png') },
  { id: 'pets', name: 'Животные', icon: require('../assets/categories/pets.png') },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];

export function getCategory(id: CategoryId) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

// Подразделы. Пока нигде не показываем — заготовка, вдруг дорисуем иконки.
export const SUBCATEGORIES: Partial<Record<CategoryId, { id: string; name: string }[]>> = {
  sleep: [{ id: 'wakeup', name: 'Будильник' }],
  food: [{ id: 'oven', name: 'Печка' }],
  home: [{ id: 'laundry', name: 'Стирка' }],
};

// Кому адресована запись: м — мужчине, ж — женщине, any — общая (мелодии, звуки без обращения).
// В переключателе только М и Ж; записи с 'any' показываются в обоих.
export type Voice = 'm' | 'f' | 'any';

export type Melody = {
  id: string;
  name: string;
  category: CategoryId;
  sub?: string; // id подраздела из SUBCATEGORIES
  voice: Voice;
  file: number; // результат require(...)
};

// Новая мелодия: файл в assets/sounds (до 30 сек) + строчка здесь
export const MELODIES: Melody[] = [
  // Чиптюн
  { id: 'sunrise', name: 'Sunrise', category: 'chiptune', voice: 'any', file: require('../assets/sounds/chip_sunrise.mp3') },
  { id: 'pixel', name: 'Pixel', category: 'chiptune', voice: 'any', file: require('../assets/sounds/chip_pixel.mp3') },
  { id: 'fur_elise', name: 'К Элизе', category: 'chiptune', voice: 'any', file: require('../assets/sounds/chip_fur_elise.mp3') },
  { id: 'kalinka', name: 'Калинка', category: 'chiptune', voice: 'any', file: require('../assets/sounds/chip_kalinka.mp3') },
  { id: 'korobeiniki', name: 'Коробейники', category: 'chiptune', voice: 'any', file: require('../assets/sounds/chip_korobeiniki.mp3') },
  { id: 'dog_waltz', name: 'Собачий вальс', category: 'chiptune', voice: 'any', file: require('../assets/sounds/chip_dog_waltz.mp3') },
  { id: 'chase', name: 'Погоня', category: 'chiptune', voice: 'any', file: require('../assets/sounds/chip_chase.mp3') },
  { id: 'pixel_rascal', name: 'Пиксельный паршивец', category: 'chiptune', voice: 'any', file: require('../assets/sounds/chip_pixel_rascal.mp3') },
  { id: 'heartbeat', name: 'Пиксельное сердце', category: 'chiptune', voice: 'any', file: require('../assets/sounds/chip_heartbeat.mp3') },
  { id: 'birch', name: 'Во поле берёза стояла', category: 'chiptune', voice: 'any', file: require('../assets/sounds/chip_birch.mp3') },
  { id: 'frere_jacques', name: 'Братец Яков', category: 'chiptune', voice: 'any', file: require('../assets/sounds/chip_frere_jacques.mp3') },

  // Сон
  { id: 'wakeup_coffee', name: 'Кофе', category: 'sleep', sub: 'wakeup', voice: 'f', file: require('../assets/sounds/sleep_wakeup_coffee.mp3') },
  { id: 'wakeup_little_rascal_m', name: 'Просыпайся, маленький паршивец', category: 'sleep', sub: 'wakeup', voice: 'm', file: require('../assets/sounds/sleep_wakeup_little_rascal_m.mp3') },
  { id: 'wakeup_reveille_m', name: 'Подъём', category: 'sleep', sub: 'wakeup', voice: 'm', file: require('../assets/sounds/sleep_wakeup_reveille_m.mp3') },
  { id: 'wakeup_handsome_m', name: 'Вставай, красавчик', category: 'sleep', sub: 'wakeup', voice: 'm', file: require('../assets/sounds/sleep_wakeup_handsome_m.mp3') },
  { id: 'wakeup_old_chap_m', name: 'Вставай, старина', category: 'sleep', sub: 'wakeup', voice: 'm', file: require('../assets/sounds/sleep_wakeup_old_chap_m.mp3') },
  { id: 'wakeup_shower_m', name: 'Пора в душ', category: 'sleep', sub: 'wakeup', voice: 'm', file: require('../assets/sounds/sleep_wakeup_shower_m.mp3') },
  { id: 'sleep_close_eyes_m', name: 'Прикрой глаза', category: 'sleep', voice: 'm', file: require('../assets/sounds/sleep_close_eyes_m.mp3') },
  { id: 'sleep_march_to_bed_m', name: 'Марш в постель', category: 'sleep', voice: 'm', file: require('../assets/sounds/sleep_march_to_bed_m.mp3') },
  { id: 'sleep_quit_game_m', name: 'Выходи из игры', category: 'sleep', voice: 'm', file: require('../assets/sounds/sleep_quit_game_m.mp3') },
  { id: 'sleep_put_phone_away_m', name: 'Убери телефон', category: 'sleep', voice: 'm', file: require('../assets/sounds/sleep_put_phone_away_m.mp3') },
  { id: 'sleep_lights_out_cowboy_m', name: 'Отбой, ковбой', category: 'sleep', voice: 'm', file: require('../assets/sounds/sleep_lights_out_cowboy_m.mp3') },
  { id: 'sleep_lie_down', name: 'Ложись спать', category: 'sleep', voice: 'f', file: require('../assets/sounds/sleep_lie_down.mp3') },
  { id: 'sleep_too_good', name: 'Ты слишком хороша', category: 'sleep', voice: 'f', file: require('../assets/sounds/sleep_too_good.mp3') },
  { id: 'sleep_touching_phone', name: 'Трогаешь телефон', category: 'sleep', voice: 'f', file: require('../assets/sounds/sleep_touching_phone.mp3') },
  { id: 'sleep_pillow_date', name: 'Свидание с подушкой', category: 'sleep', voice: 'f', file: require('../assets/sounds/sleep_pillow_date.mp3') },
  { id: 'sleep_put_phone_down', name: 'Хватит держать его в руках', category: 'sleep', voice: 'f', file: require('../assets/sounds/sleep_put_phone_down.mp3') },
  { id: 'wakeup_open_eyes', name: 'Открывай глазки', category: 'sleep', sub: 'wakeup', voice: 'f', file: require('../assets/sounds/sleep_wakeup_open_eyes.mp3') },
  { id: 'wakeup_get_up', name: 'Вставай', category: 'sleep', sub: 'wakeup', voice: 'f', file: require('../assets/sounds/sleep_wakeup_get_up.mp3') },
  { id: 'wakeup_stop_lazing', name: 'Хватит валяться', category: 'sleep', sub: 'wakeup', voice: 'f', file: require('../assets/sounds/sleep_wakeup_stop_lazing.mp3') },
  { id: 'sleep_surrender_mattress', name: 'Отдаться матрасу', category: 'sleep', voice: 'f', file: require('../assets/sounds/sleep_surrender_mattress.mp3') },
  { id: 'sleep_time_for_bed', name: 'Пора в постель', category: 'sleep', voice: 'f', file: require('../assets/sounds/sleep_time_for_bed.mp3') },
  { id: 'sport_walk', name: 'Прогулка', category: 'sport', voice: 'f', file: require('../assets/sounds/sport_walk.mp3') },
  { id: 'love_date', name: 'Свидание', category: 'love', voice: 'f', file: require('../assets/sounds/love_date.mp3') },
  { id: 'love_dangerous_eyes', name: 'Опасные глазки', category: 'love', voice: 'f', file: require('../assets/sounds/love_dangerous_eyes.mp3') },
  { id: 'love_dinner', name: 'Ужин', category: 'love', voice: 'f', file: require('../assets/sounds/love_dinner.mp3') },
  { id: 'love_cook_meal', name: 'Приготовь поесть', category: 'love', voice: 'f', file: require('../assets/sounds/love_cook_meal.mp3') },
  { id: 'love_call', name: 'Позвони', category: 'love', voice: 'f', file: require('../assets/sounds/love_call.mp3') },
  { id: 'love_birthday', name: 'День рождения', category: 'love', voice: 'f', file: require('../assets/sounds/love_birthday.mp3') },
  { id: 'love_date_m', name: 'Свидание', category: 'love', voice: 'm', file: require('../assets/sounds/love_date_m.mp3') },
  { id: 'love_romantic_dinner_m', name: 'Романтический ужин', category: 'love', voice: 'm', file: require('../assets/sounds/love_romantic_dinner_m.mp3') },
  { id: 'love_time_together_m', name: 'Время вместе', category: 'love', voice: 'm', file: require('../assets/sounds/love_time_together_m.mp3') },
  { id: 'love_all_for_her_m', name: 'Всё для неё', category: 'love', voice: 'm', file: require('../assets/sounds/love_all_for_her_m.mp3') },
  { id: 'love_call_m', name: 'Позвони', category: 'love', voice: 'm', file: require('../assets/sounds/love_call_m.mp3') },
  { id: 'love_buy_her_gift_m', name: 'Купи ей подарок', category: 'love', voice: 'm', file: require('../assets/sounds/love_buy_her_gift_m.mp3') },
  { id: 'love_buy_flowers_m', name: 'Купи цветы', category: 'love', voice: 'm', file: require('../assets/sounds/love_buy_flowers_m.mp3') },
  { id: 'love_he_waits', name: 'Он ждёт тебя', category: 'love', voice: 'f',file: require('../assets/sounds/love_he_waits.mp3') },
  { id: 'fun_party_time', name: 'Пора тусить', category: 'fun', voice: 'f', file: require('../assets/sounds/fun_party_time.mp3') },
  { id: 'fun_time_to_go_out', name: 'Пора выходить', category: 'fun', voice: 'f', file: require('../assets/sounds/fun_time_to_go_out.mp3') },
  { id: 'fun_dancefloor_queen', name: 'Королева танцпола', category: 'fun', voice: 'f', file: require('../assets/sounds/fun_dancefloor_queen.mp3') },
  { id: 'fun_birthday', name: 'День рождения', category: 'fun', voice: 'f', file: require('../assets/sounds/fun_birthday.mp3') },
  { id: 'fun_corporate_party', name: 'Корпоратив', category: 'fun', voice: 'f', file: require('../assets/sounds/fun_corporate_party.mp3') },
  { id: 'fun_shopping_m', name: 'Шопинг', category: 'fun', voice: 'm', file: require('../assets/sounds/fun_shopping_m.mp3') },
  { id: 'fun_karaoke_m', name: 'Караоке', category: 'fun', voice: 'm', file: require('../assets/sounds/fun_karaoke_m.mp3') },
  { id: 'fun_banya_m', name: 'Баня', category: 'fun', voice: 'm', file: require('../assets/sounds/fun_banya_m.mp3') },
  { id: 'fun_bbq_m', name: 'Шашлыки', category: 'fun', voice: 'm', file: require('../assets/sounds/fun_bbq_m.mp3') },
  { id: 'fun_fishing_m', name: 'Рыбалка', category: 'fun', voice: 'm', file: require('../assets/sounds/fun_fishing_m.mp3') },
  { id: 'fun_party_m', name: 'Вечеринка', category: 'fun', voice: 'm', file: require('../assets/sounds/fun_party_m.mp3') },
  { id: 'fun_bar_m', name: 'Бар', category: 'fun', voice: 'm', file: require('../assets/sounds/fun_bar_m.mp3') },
  { id: 'fun_relax_m', name: 'Отдыхаем', category: 'fun', voice: 'm', file: require('../assets/sounds/fun_relax_m.mp3') },
  { id: 'fun_meet_friends_m', name: 'Встреча с друзьями', category: 'fun', voice: 'm', file: require('../assets/sounds/fun_meet_friends_m.mp3') },
  { id: 'work_joystick', name: 'Джойстик', category: 'work', voice: 'f', file: require('../assets/sounds/work_joystick.mp3') },
  { id: 'work_interview_m', name: 'Собеседование', category: 'work', voice: 'm', file: require('../assets/sounds/work_interview_m.mp3') },
  { id: 'work_send_invoices_m', name: 'Выставить счета', category: 'work', voice: 'm', file: require('../assets/sounds/work_send_invoices_m.mp3') },
  { id: 'work_call_m', name: 'Созвон', category: 'work', voice: 'm', file: require('../assets/sounds/work_call_m.mp3') },
  { id: 'work_wear_suit_m', name: 'Надень костюм', category: 'work', voice: 'm', file: require('../assets/sounds/work_wear_suit_m.mp3') },
  { id: 'work_coffee_break_m', name: 'Кофе-брейк', category: 'work', voice: 'm', file: require('../assets/sounds/work_coffee_break_m.mp3') },
  { id: 'work_computer_m', name: 'Компьютер', category: 'work', voice: 'm', file: require('../assets/sounds/work_computer_m.mp3') },
  { id: 'work_launch_ads_m', name: 'Запускай рекламу', category: 'work', voice: 'm', file: require('../assets/sounds/work_launch_ads_m.mp3') },
  { id: 'work_taxes_m', name: 'Налоги', category: 'work', voice: 'm', file: require('../assets/sounds/work_taxes_m.mp3') },
  { id: 'work_client_meeting_m', name: 'Встреча с клиентом', category: 'work', voice: 'm', file: require('../assets/sounds/work_client_meeting_m.mp3') },
  { id: 'work_video_conference_m', name: 'Видеоконференция', category: 'work', voice: 'm', file: require('../assets/sounds/work_video_conference_m.mp3') },
  { id: 'work_client_meeting', name: 'Встреча с клиентом', category: 'work', voice: 'f',file: require('../assets/sounds/work_client_meeting.mp3') },
  { id: 'work_video_conference', name: 'Видеоконференция', category: 'work', voice: 'f', file: require('../assets/sounds/work_video_conference.mp3') },
  { id: 'work_call', name: 'Созвон', category: 'work', voice: 'f', file: require('../assets/sounds/work_call.mp3') },
  { id: 'work_wear_suit', name: 'Надеть костюм', category: 'work', voice: 'f', file: require('../assets/sounds/work_wear_suit.mp3') },
  { id: 'work_launch_ads', name: 'Запускай рекламу', category: 'work', voice: 'f', file: require('../assets/sounds/work_launch_ads.mp3') },
  { id: 'work_survived_friday', name: 'Ты выжила, пятница', category: 'work', voice: 'f', file: require('../assets/sounds/work_survived_friday.mp3') },
  { id: 'work_coffee_break', name: 'Кофе-брейк', category: 'work', voice: 'f', file: require('../assets/sounds/work_coffee_break.mp3') },
  { id: 'work_pay_taxes', name: 'Заплати налоги', category: 'work', voice: 'f', file: require('../assets/sounds/work_pay_taxes.mp3') },
  { id: 'work_computer', name: 'Компьютер', category: 'work', voice: 'f', file: require('../assets/sounds/work_computer.mp3') },
  { id: 'meetings_girls_waiting', name: 'Девочки уже ждут', category: 'meetings', voice: 'f', file: require('../assets/sounds/meetings_girls_waiting.mp3') },
  { id: 'meetings_business_meeting', name: 'Деловая встреча', category: 'meetings', voice: 'f', file: require('../assets/sounds/meetings_business_meeting.mp3') },
  { id: 'meetings_business_meeting_m', name: 'Деловая встреча', category: 'meetings', voice: 'm', file: require('../assets/sounds/meetings_business_meeting_m.mp3') },
  { id: 'meetings_with_team_m', name: 'Встреча с командой', category: 'meetings', voice: 'm', file: require('../assets/sounds/meetings_with_team_m.mp3') },
  { id: 'meetings_with_friends_m', name: 'Встреча с друзьями', category: 'meetings', voice: 'm', file: require('../assets/sounds/meetings_with_friends_m.mp3') },
  { id: 'meetings_online_m', name: 'Онлайн-встреча', category: 'meetings', voice: 'm', file: require('../assets/sounds/meetings_online_m.mp3') },
  { id: 'meetings_to_parents_m', name: 'К родителям', category: 'meetings', voice: 'm', file: require('../assets/sounds/meetings_to_parents_m.mp3') },
  { id: 'meetings_get_going_m', name: 'Выдвигайся', category: 'meetings', voice: 'm', file: require('../assets/sounds/meetings_get_going_m.mp3') },
  { id: 'meetings_with_people', name: 'С людьми', category: 'meetings', voice: 'f',file: require('../assets/sounds/meetings_with_people.mp3') },
  { id: 'meetings_with_parents', name: 'С родителями', category: 'meetings', voice: 'f', file: require('../assets/sounds/meetings_with_parents.mp3') },
  { id: 'meetings_with_friends', name: 'С друзьями', category: 'meetings', voice: 'f', file: require('../assets/sounds/meetings_with_friends.mp3') },
  { id: 'meetings_with_girlfriend', name: 'С подругой', category: 'meetings', voice: 'f', file: require('../assets/sounds/meetings_with_girlfriend.mp3') },
  { id: 'meetings_online', name: 'Онлайн', category: 'meetings', voice: 'f', file: require('../assets/sounds/meetings_online.mp3') },
  { id: 'meetings_with_team', name: 'С командой', category: 'meetings', voice: 'f', file: require('../assets/sounds/meetings_with_team.mp3') },
  { id: 'pets_feed_whiskers', name: 'Накорми усатого', category: 'pets', voice: 'f', file: require('../assets/sounds/pets_feed_whiskers.mp3') },
  { id: 'pets_food', name: 'Корм', category: 'pets', voice: 'f', file: require('../assets/sounds/pets_food.mp3') },
  { id: 'pets_treat', name: 'Пора лечить', category: 'pets', voice: 'f', file: require('../assets/sounds/pets_treat.mp3') },
  { id: 'pets_grooming', name: 'Салон красоты', category: 'pets', voice: 'f', file: require('../assets/sounds/pets_grooming.mp3') },
  { id: 'pets_drink', name: 'Попить', category: 'pets', voice: 'f', file: require('../assets/sounds/pets_drink.mp3') },
  { id: 'pets_mess_again', name: 'Опять нагадил', category: 'pets', voice: 'f', file: require('../assets/sounds/pets_mess_again.mp3') },
  { id: 'pets_walk_dog_m', name: 'Погулять с псом', category: 'pets', voice: 'm', file: require('../assets/sounds/pets_walk_dog_m.mp3') },
  { id: 'pets_feed_fluffy_m', name: 'Покорми пушистого', category: 'pets', voice: 'm', file: require('../assets/sounds/pets_feed_fluffy_m.mp3') },
  { id: 'pets_buy_food_m', name: 'Купи корм', category: 'pets', voice: 'm', file: require('../assets/sounds/pets_buy_food_m.mp3') },
  { id: 'pets_pour_water_m', name: 'Налей воды', category: 'pets', voice: 'm', file: require('../assets/sounds/pets_pour_water_m.mp3') },
  { id: 'pets_grooming_m', name: 'Салон красоты', category: 'pets', voice: 'm', file: require('../assets/sounds/pets_grooming_m.mp3') },
  { id: 'pets_walk', name: 'Выгулять', category: 'pets', voice: 'f',file: require('../assets/sounds/pets_walk.mp3') },
  { id: 'pets_walk_time', name: 'Пора выгулять', category: 'pets', voice: 'f', file: require('../assets/sounds/pets_walk_time.mp3') },
  { id: 'pets_open_can', name: 'Открой баночку', category: 'pets', voice: 'f', file: require('../assets/sounds/pets_open_can.mp3') },
  { id: 'pets_hungry', name: 'Хочет жрать', category: 'pets', voice: 'f', file: require('../assets/sounds/pets_hungry.mp3') },
  { id: 'sport_your_machine', name: 'Твой тренажёр', category: 'sport', voice: 'f', file: require('../assets/sounds/sport_your_machine.mp3') },
  { id: 'sport_dumbbells', name: 'Гантели', category: 'sport', voice: 'f', file: require('../assets/sounds/sport_dumbbells.mp3') },
  { id: 'sport_yoga', name: 'Йога', category: 'sport', voice: 'f', file: require('../assets/sounds/sport_yoga.mp3') },
  { id: 'sport_treadmill_20', name: '20 минут на дорожке', category: 'sport', voice: 'f', file: require('../assets/sounds/sport_treadmill_20.mp3') },
  { id: 'sport_gym_m', name: 'Тренажёрный зал', category: 'sport', voice: 'm', file: require('../assets/sounds/sport_gym_m.mp3') },
  { id: 'sport_football_m', name: 'Футбол', category: 'sport', voice: 'm', file: require('../assets/sounds/sport_football_m.mp3') },
  { id: 'sport_swimming_m', name: 'Плавание', category: 'sport', voice: 'm', file: require('../assets/sounds/sport_swimming_m.mp3') },
  { id: 'sport_pushups_m', name: 'Отжимания', category: 'sport', voice: 'm', file: require('../assets/sounds/sport_pushups_m.mp3') },
  { id: 'sport_10_min_warmup_m', name: '10 минут зарядки', category: 'sport', voice: 'm', file: require('../assets/sounds/sport_10_min_warmup_m.mp3') },
  { id: 'sport_running_m', name: 'Бег', category: 'sport', voice: 'm', file: require('../assets/sounds/sport_running_m.mp3') },
  { id: 'sport_pump_muscles_m', name: 'Качаем мускулы', category: 'sport', voice: 'm', file: require('../assets/sounds/sport_pump_muscles_m.mp3') },
  { id: 'sport_march_to_training_m', name: 'Марш на тренировку', category: 'sport', voice: 'm', file: require('../assets/sounds/sport_march_to_training_m.mp3') },
  { id: 'sport_get_sweaty', name: 'Ты будешь мокрой', category: 'sport', voice: 'f',file: require('../assets/sounds/sport_get_sweaty.mp3') },

  // Еда
  { id: 'oven_hot_thing_ready', name: 'Твоя горячая штучка готова', category: 'food', sub: 'oven', voice: 'f', file: require('../assets/sounds/food_oven_hot_thing_ready.mp3') },
  { id: 'oven_damn_hot', name: 'Чертовски горячее', category: 'food', sub: 'oven', voice: 'f', file: require('../assets/sounds/food_oven_damn_hot.mp3') },
  { id: 'food_brew_tea', name: 'Завари чай', category: 'food', voice: 'f', file: require('../assets/sounds/food_brew_tea.mp3') },
  { id: 'food_earned_espresso', name: 'Ты заслужила эспрессо', category: 'food', voice: 'f', file: require('../assets/sounds/food_earned_espresso.mp3') },
  { id: 'food_drink_coffee', name: 'Выпить кофе', category: 'food', voice: 'f', file: require('../assets/sounds/food_drink_coffee.mp3') },
  { id: 'food_only_salads', name: 'Только салаты', category: 'food', voice: 'f', file: require('../assets/sounds/food_only_salads.mp3') },
  { id: 'food_oven_time_to_take_out', name: 'Пора вынимать', category: 'food', sub: 'oven', voice: 'f', file: require('../assets/sounds/food_oven_time_to_take_out.mp3') },
  { id: 'food_oven_take_out_pie', name: 'Доставай пирог', category: 'food', sub: 'oven', voice: 'f', file: require('../assets/sounds/food_oven_take_out_pie.mp3') },
  { id: 'food_order_pizza', name: 'Закажи пиццу', category: 'food', voice: 'f', file: require('../assets/sounds/food_order_pizza.mp3') },
  { id: 'food_restaurant', name: 'Ресторан', category: 'food', voice: 'f', file: require('../assets/sounds/food_restaurant.mp3') },
  { id: 'food_time_to_feast', name: 'Пора красиво пожрать', category: 'food', voice: 'f', file: require('../assets/sounds/food_time_to_feast.mp3') },
  { id: 'food_breakfast', name: 'Завтрак', category: 'food', voice: 'f', file: require('../assets/sounds/food_breakfast.mp3') },
  { id: 'food_turn_on_stove', name: 'Включай плиту', category: 'food', voice: 'f', file: require('../assets/sounds/food_turn_on_stove.mp3') },
  { id: 'food_dinner_waits', name: 'Ужин ждёт', category: 'food', voice: 'f', file: require('../assets/sounds/food_dinner_waits.mp3') },
  { id: 'food_march_to_lunch', name: 'Марш на обед', category: 'food', voice: 'f', file: require('../assets/sounds/food_march_to_lunch.mp3') },
  { id: 'food_no_lunch_yet', name: 'Ты же не обедала', category: 'food', voice: 'f', file: require('../assets/sounds/food_no_lunch_yet.mp3') },
  { id: 'oven_turn_off_m', name: 'Выключай духовку', category: 'food', sub: 'oven', voice: 'm', file: require('../assets/sounds/food_oven_turn_off_m.mp3') },
  { id: 'food_turn_off_stove_m', name: 'Выключай плиту', category: 'food', voice: 'm', file: require('../assets/sounds/food_turn_off_stove_m.mp3') },
  { id: 'food_sit_and_eat_m', name: 'Садись жрать', category: 'food', voice: 'm', file: require('../assets/sounds/food_sit_and_eat_m.mp3') },
  { id: 'food_drink_water_m', name: 'Попей воды', category: 'food', voice: 'm', file: require('../assets/sounds/food_drink_water_m.mp3') },
  { id: 'food_eat_salad_m', name: 'Ешь салат', category: 'food', voice: 'm', file: require('../assets/sounds/food_eat_salad_m.mp3') },
  { id: 'food_restaurant_m', name: 'Ресторан', category: 'food', voice: 'm', file: require('../assets/sounds/food_restaurant_m.mp3') },
  { id: 'food_delivery_m', name: 'Доставка', category: 'food', voice: 'm', file: require('../assets/sounds/food_delivery_m.mp3') },
  { id: 'food_order_pizza_m', name: 'Закажи пиццу', category: 'food', voice: 'm', file: require('../assets/sounds/food_order_pizza_m.mp3') },
  { id: 'food_getting_cold_m', name: 'Еда остывает', category: 'food', voice: 'm', file: require('../assets/sounds/food_getting_cold_m.mp3') },
  { id: 'food_you_are_chef_m', name: 'Ты шеф-повар', category: 'food', voice: 'm', file: require('../assets/sounds/food_you_are_chef_m.mp3') },
  { id: 'food_feed_yourself_m', name: 'Прокормить себя', category: 'food', voice: 'm', file: require('../assets/sounds/food_feed_yourself_m.mp3') },
  { id: 'food_time_for_a_bite_m', name: 'Пора подкрепиться', category: 'food', voice: 'm', file: require('../assets/sounds/food_time_for_a_bite_m.mp3') },
  { id: 'food_your_lunch_m', name: 'У тебя обед', category: 'food', voice: 'm', file: require('../assets/sounds/food_your_lunch_m.mp3') },
  { id: 'food_time_for_breakfast_m', name: 'Пора завтракать', category: 'food', voice: 'm', file: require('../assets/sounds/food_time_for_breakfast_m.mp3') },
  { id: 'food_coffee_m', name: 'Кофе', category: 'food', voice: 'm', file: require('../assets/sounds/food_coffee_m.mp3') },

  // Дом
  { id: 'laundry_hang_wet_guys', name: 'Развесить мокрых парней', category: 'home', sub: 'laundry', voice: 'f', file: require('../assets/sounds/home_laundry_hang_wet_guys.mp3') },
  { id: 'laundry_your_laundry', name: 'Твоя стирка', category: 'home', sub: 'laundry', voice: 'f', file: require('../assets/sounds/home_laundry_your_laundry.mp3') },
  { id: 'laundry_dirty_clean', name: 'Грязные ублюдки чисты', category: 'home', sub: 'laundry', voice: 'f', file: require('../assets/sounds/home_laundry_dirty_clean.mp3') },
  { id: 'home_trash_bag', name: 'Мусорный пакет', category: 'home', voice: 'f', file: require('../assets/sounds/home_trash_bag.mp3') },
  { id: 'home_cleaning', name: 'Уборка', category: 'home', voice: 'f', file: require('../assets/sounds/home_cleaning.mp3') },
  { id: 'home_dishwasher', name: 'Посудомойка', category: 'home', voice: 'f', file: require('../assets/sounds/home_dishwasher.mp3') },
  { id: 'home_dishes', name: 'Посуда', category: 'home', voice: 'f', file: require('../assets/sounds/home_dishes.mp3') },
  { id: 'home_laundry_washing_machine', name: 'Стиральная машина', category: 'home', sub: 'laundry', voice: 'f', file: require('../assets/sounds/home_laundry_washing_machine.mp3') },
  { id: 'home_water_flowers', name: 'Полить цветы', category: 'home', voice: 'f', file: require('../assets/sounds/home_water_flowers.mp3') },
  { id: 'home_too_dirty', name: 'Слишком грязно', category: 'home', voice: 'f', file: require('../assets/sounds/home_too_dirty.mp3') },
  { id: 'home_vacuum', name: 'Пылесос', category: 'home', voice: 'f', file: require('../assets/sounds/home_vacuum.mp3') },
  { id: 'home_pay_bills', name: 'Оплата счетов', category: 'home', voice: 'f', file: require('../assets/sounds/home_pay_bills.mp3') },
  { id: 'home_pay_internet', name: 'Оплата интернета', category: 'home', voice: 'f', file: require('../assets/sounds/home_pay_internet.mp3') },
  { id: 'home_sort_wardrobe', name: 'Разбери шкаф', category: 'home', voice: 'f', file: require('../assets/sounds/home_sort_wardrobe.mp3') },
  { id: 'home_laundry_ironing', name: 'Погладить бельё', category: 'home', sub: 'laundry', voice: 'f', file: require('../assets/sounds/home_laundry_ironing.mp3') },
  { id: 'home_bed_linen', name: 'Постельное бельё', category: 'home', voice: 'f', file: require('../assets/sounds/home_bed_linen.mp3') },
  { id: 'home_change_bedding', name: 'Сменить постельное', category: 'home', voice: 'f', file: require('../assets/sounds/home_change_bedding.mp3') },
  { id: 'home_laundry_washing_machine_m', name: 'Стиральная машина', category: 'home', sub: 'laundry', voice: 'm', file: require('../assets/sounds/home_laundry_washing_machine_m.mp3') },
  { id: 'home_laundry_grab_iron_m', name: 'Хватай утюг', category: 'home', sub: 'laundry', voice: 'm', file: require('../assets/sounds/home_laundry_grab_iron_m.mp3') },
  { id: 'home_trash_m', name: 'Мусор', category: 'home', voice: 'm', file: require('../assets/sounds/home_trash_m.mp3') },
  { id: 'home_need_cleaning_m', name: 'Нужно прибраться', category: 'home', voice: 'm', file: require('../assets/sounds/home_need_cleaning_m.mp3') },
  { id: 'home_vacuum_m', name: 'Пылесос', category: 'home', voice: 'm', file: require('../assets/sounds/home_vacuum_m.mp3') },
  { id: 'home_wash_dishes_m', name: 'Помыть посуду', category: 'home', voice: 'm', file: require('../assets/sounds/home_wash_dishes_m.mp3') },
  { id: 'home_change_linen_m', name: 'Смени бельё', category: 'home', voice: 'm', file: require('../assets/sounds/home_change_linen_m.mp3') },
  { id: 'home_clean_den_m', name: 'Чистая берлога', category: 'home', voice: 'm', file: require('../assets/sounds/home_clean_den_m.mp3') },

  // Учёба
  { id: 'study_textbook_m', name: 'Учебник', category: 'study', voice: 'm', file: require('../assets/sounds/study_textbook_m.mp3') },
  { id: 'study_homework_m', name: 'Домашка', category: 'study', voice: 'm', file: require('../assets/sounds/study_homework_m.mp3') },
  { id: 'study_exam_m', name: 'Экзамен', category: 'study', voice: 'm', file: require('../assets/sounds/study_exam_m.mp3') },
  { id: 'study_english_m', name: 'Английский', category: 'study', voice: 'm', file: require('../assets/sounds/study_english_m.mp3') },
  { id: 'study_open_textbook', name: 'Раскрывай учебник', category: 'study', voice: 'f',file: require('../assets/sounds/study_open_textbook.mp3') },
  { id: 'study_homework', name: 'Домашка', category: 'study', voice: 'f', file: require('../assets/sounds/study_homework.mp3') },
  { id: 'study_online_lesson', name: 'Онлайн урок', category: 'study', voice: 'f', file: require('../assets/sounds/study_online_lesson.mp3') },
  { id: 'study_english', name: 'Английский', category: 'study', voice: 'f', file: require('../assets/sounds/study_english.mp3') },
  { id: 'study_diploma', name: 'Диплом', category: 'study', voice: 'f', file: require('../assets/sounds/study_diploma.mp3') },
  { id: 'study_french', name: 'По-французски', category: 'study', voice: 'f', file: require('../assets/sounds/study_french.mp3') },
  { id: 'study_prepare_exam', name: 'Готовиться к экзамену', category: 'study', voice: 'f', file: require('../assets/sounds/study_prepare_exam.mp3') },

  // Машина
  { id: 'car_refuel_m', name: 'Заправься', category: 'car', voice: 'm', file: require('../assets/sounds/car_refuel_m.mp3') },
  { id: 'car_full_tank_m', name: 'Полный бак', category: 'car', voice: 'm', file: require('../assets/sounds/car_full_tank_m.mp3') },
  { id: 'car_change_tires_m', name: 'Смени резину', category: 'car', voice: 'm', file: require('../assets/sounds/car_change_tires_m.mp3') },
  { id: 'car_pay_parking_m', name: 'Оплати парковку', category: 'car', voice: 'm', file: require('../assets/sounds/car_pay_parking_m.mp3') },
  { id: 'car_parking_expiring_m', name: 'Парковка заканчивается', category: 'car', voice: 'm', file: require('../assets/sounds/car_parking_expiring_m.mp3') },
  { id: 'car_service_m', name: 'Автосервис', category: 'car', voice: 'm', file: require('../assets/sounds/car_service_m.mp3') },
  { id: 'car_wash_m', name: 'Автомойка', category: 'car', voice: 'm', file: require('../assets/sounds/car_wash_m.mp3') },
  { id: 'car_iron_horse_m', name: 'Железный конь', category: 'car', voice: 'm', file: require('../assets/sounds/car_iron_horse_m.mp3') },
  { id: 'car_tire_fitting', name: 'Шиномонтаж', category: 'car', voice: 'f',file: require('../assets/sounds/car_tire_fitting.mp3') },
  { id: 'car_parking', name: 'Парковка', category: 'car', voice: 'f', file: require('../assets/sounds/car_parking.mp3') },
  { id: 'car_wash', name: 'Автомойка', category: 'car', voice: 'f', file: require('../assets/sounds/car_wash.mp3') },
  { id: 'car_service', name: 'Автосервис', category: 'car', voice: 'f', file: require('../assets/sounds/car_service.mp3') },
  { id: 'car_time_to_pay', name: 'Пора заплатить', category: 'car', voice: 'f', file: require('../assets/sounds/car_time_to_pay.mp3') },

  // Путешествия
  { id: 'travel_to_airport_m', name: 'В аэропорт', category: 'travel', voice: 'm', file: require('../assets/sounds/travel_to_airport_m.mp3') },
  { id: 'travel_buy_tickets_m', name: 'Покупай билеты', category: 'travel', voice: 'm', file: require('../assets/sounds/travel_buy_tickets_m.mp3') },
  { id: 'travel_suitcase_m', name: 'Чемодан', category: 'travel', voice: 'm', file: require('../assets/sounds/travel_suitcase_m.mp3') },
  { id: 'travel_train_m', name: 'Поезд', category: 'travel', voice: 'm', file: require('../assets/sounds/travel_train_m.mp3') },
  { id: 'travel_excursion_m', name: 'Экскурсия', category: 'travel', voice: 'm', file: require('../assets/sounds/travel_excursion_m.mp3') },
  { id: 'travel_to_beach_m', name: 'На пляж', category: 'travel', voice: 'm', file: require('../assets/sounds/travel_to_beach_m.mp3') },
  { id: 'travel_sunbathing_m', name: 'Солнечные ванны', category: 'travel', voice: 'm', file: require('../assets/sounds/travel_sunbathing_m.mp3') },
  { id: 'travel_plane', name: 'Самолёт', category: 'travel', voice: 'f',file: require('../assets/sounds/travel_plane.mp3') },
  { id: 'travel_pack_suitcase', name: 'Собрать чемодан', category: 'travel', voice: 'f', file: require('../assets/sounds/travel_pack_suitcase.mp3') },
  { id: 'travel_grab_suitcase', name: 'Хватай чемодан', category: 'travel', voice: 'f', file: require('../assets/sounds/travel_grab_suitcase.mp3') },
  { id: 'travel_beach', name: 'Пляж', category: 'travel', voice: 'f', file: require('../assets/sounds/travel_beach.mp3') },
  { id: 'travel_sights', name: 'Достопримечательности', category: 'travel', voice: 'f', file: require('../assets/sounds/travel_sights.mp3') },
  { id: 'travel_train', name: 'Поезд', category: 'travel', voice: 'f', file: require('../assets/sounds/travel_train.mp3') },
  { id: 'travel_time_to_go_home', name: 'Пора домой', category: 'travel', voice: 'f', file: require('../assets/sounds/travel_time_to_go_home.mp3') },

  // Ребёнок
  { id: 'baby_wake_up_m', name: 'Разбуди', category: 'baby', voice: 'm', file: require('../assets/sounds/baby_wake_up_m.mp3') },
  { id: 'baby_drive_to_school_m', name: 'Отвезти в школу', category: 'baby', voice: 'm', file: require('../assets/sounds/baby_drive_to_school_m.mp3') },
  { id: 'baby_pickup_kindergarten_m', name: 'Забери из сада', category: 'baby', voice: 'm', file: require('../assets/sounds/baby_pickup_kindergarten_m.mp3') },
  { id: 'baby_feed_m', name: 'Покорми', category: 'baby', voice: 'm', file: require('../assets/sounds/baby_feed_m.mp3') },
  { id: 'baby_bath_time_m', name: 'Пора отмыть', category: 'baby', voice: 'm', file: require('../assets/sounds/baby_bath_time_m.mp3') },
  { id: 'baby_class_m', name: 'Кружок', category: 'baby', voice: 'm', file: require('../assets/sounds/baby_class_m.mp3') },
  { id: 'baby_unplug_m', name: 'Отключай от сети', category: 'baby', voice: 'm', file: require('../assets/sounds/baby_unplug_m.mp3') },
  { id: 'baby_to_bed_m', name: 'Уложить спать', category: 'baby', voice: 'm', file: require('../assets/sounds/baby_to_bed_m.mp3') },
  { id: 'baby_club', name: 'Кружок', category: 'baby', voice: 'f', file: require('../assets/sounds/baby_club.mp3') },
  { id: 'baby_vitamins', name: 'Витамины', category: 'baby', voice: 'f', file: require('../assets/sounds/baby_vitamins.mp3') },
  { id: 'baby_pickup_kindergarten', name: 'Забрать из садика', category: 'baby', voice: 'f', file: require('../assets/sounds/baby_pickup_kindergarten.mp3') },
  { id: 'baby_little_messy', name: 'Маленький грязнуля', category: 'baby', voice: 'f', file: require('../assets/sounds/baby_little_messy.mp3') },
  { id: 'baby_to_bed', name: 'В постель', category: 'baby', voice: 'f', file: require('../assets/sounds/baby_to_bed.mp3') },
  { id: 'baby_time_to_feed', name: 'Пора накормить', category: 'baby', voice: 'f', file: require('../assets/sounds/baby_time_to_feed.mp3') },
  { id: 'baby_soup', name: 'Суп', category: 'baby', voice: 'f', file: require('../assets/sounds/baby_soup.mp3') },
  { id: 'baby_puree', name: 'Пюре', category: 'baby', voice: 'f', file: require('../assets/sounds/baby_puree.mp3') },
  { id: 'baby_nanny_or_kindergarten', name: 'Няня или садик', category: 'baby', voice: 'f', file: require('../assets/sounds/baby_nanny_or_kindergarten.mp3') },
  { id: 'baby_kindergarten', name: 'Садик', category: 'baby', voice: 'f', file: require('../assets/sounds/baby_kindergarten.mp3') },
  { id: 'baby_wake_up', name: 'Разбудить', category: 'baby', voice: 'f', file: require('../assets/sounds/baby_wake_up.mp3') },
  { id: 'baby_wake_up_2', name: 'Разбудить 2', category: 'baby', voice: 'f', file: require('../assets/sounds/baby_wake_up_2.mp3') },
  { id: 'baby_take_phone', name: 'Забери телефон', category: 'baby', voice: 'f', file: require('../assets/sounds/baby_take_phone.mp3') },

  // Лекарства
  { id: 'meds_on_schedule', name: 'Лекарства по расписанию', category: 'meds', voice: 'f', file: require('../assets/sounds/meds_on_schedule.mp3') },
  { id: 'meds_evening_ritual', name: 'Вечерний ритуал', category: 'meds', voice: 'f', file: require('../assets/sounds/meds_evening_ritual.mp3') },
  { id: 'meds_magnesium', name: 'Магний', category: 'meds', voice: 'f', file: require('../assets/sounds/meds_magnesium.mp3') },
  { id: 'meds_on_tongue', name: 'Положи на язык', category: 'meds', voice: 'f', file: require('../assets/sounds/meds_on_tongue.mp3') },
  { id: 'meds_vitamin_party', name: 'Витаминная вечеринка', category: 'meds', voice: 'f', file: require('../assets/sounds/meds_vitamin_party.mp3') },
  { id: 'meds_vitamin', name: 'Витамин', category: 'meds', voice: 'f', file: require('../assets/sounds/meds_vitamin.mp3') },
  { id: 'meds_take_your_pill', name: 'Возьми свою таблеточку', category: 'meds', voice: 'f', file: require('../assets/sounds/meds_take_your_pill.mp3') },
  { id: 'meds_pharmacy_m', name: 'Зайди в аптеку', category: 'meds', voice: 'm', file: require('../assets/sounds/meds_pharmacy_m.mp3') },
  { id: 'meds_supplement_m', name: 'БАД', category: 'meds', voice: 'm', file: require('../assets/sounds/meds_supplement_m.mp3') },
  { id: 'meds_magnesium_m', name: 'Магний', category: 'meds', voice: 'm', file: require('../assets/sounds/meds_magnesium_m.mp3') },
  { id: 'meds_vitamins_m', name: 'Витамины', category: 'meds', voice: 'm', file: require('../assets/sounds/meds_vitamins_m.mp3') },
  { id: 'meds_medication_m', name: 'Медикаменты', category: 'meds', voice: 'm', file: require('../assets/sounds/meds_medication_m.mp3') },
  { id: 'meds_swallow_baby', name: 'Глотай, детка', category: 'meds', voice: 'f',file: require('../assets/sounds/meds_swallow_baby.mp3') },

  // ТВ
  { id: 'tv_dont_miss_baby', name: 'Не пропусти, крошка', category: 'tv', voice: 'f', file: require('../assets/sounds/tv_dont_miss_baby.mp3') },
  { id: 'tv_gonna_be_hot', name: 'Будет жарко', category: 'tv', voice: 'f', file: require('../assets/sounds/tv_gonna_be_hot.mp3') },
  { id: 'tv_wanted_sequel', name: 'Хотела продолжения?', category: 'tv', voice: 'f', file: require('../assets/sounds/tv_wanted_sequel.mp3') },
  { id: 'tv_series', name: 'Сериал', category: 'tv', voice: 'f', file: require('../assets/sounds/tv_series.mp3') },
  { id: 'tv_get_comfy', name: 'Устраивайся поудобнее', category: 'tv', voice: 'f', file: require('../assets/sounds/tv_get_comfy.mp3') },
  { id: 'tv_family_comedy', name: 'Семейный просмотр комедии', category: 'tv', voice: 'f', file: require('../assets/sounds/tv_family_comedy.mp3') },
  { id: 'tv_talk_show', name: 'Ток-шоу', category: 'tv', voice: 'f', file: require('../assets/sounds/tv_talk_show.mp3') },
  { id: 'tv_reality_show', name: 'Реалити-шоу', category: 'tv', voice: 'f', file: require('../assets/sounds/tv_reality_show.mp3') },
  { id: 'tv_horror', name: 'Ужастик', category: 'tv', voice: 'f', file: require('../assets/sounds/tv_horror.mp3') },
  { id: 'tv_thriller', name: 'Триллер', category: 'tv', voice: 'f', file: require('../assets/sounds/tv_thriller.mp3') },
  { id: 'tv_news_m', name: 'Новости', category: 'tv', voice: 'm', file: require('../assets/sounds/tv_news_m.mp3') },
  { id: 'tv_match_m', name: 'Матч', category: 'tv', voice: 'm', file: require('../assets/sounds/tv_match_m.mp3') },
  { id: 'tv_comedy_m', name: 'Комедия', category: 'tv', voice: 'm', file: require('../assets/sounds/tv_comedy_m.mp3') },
  { id: 'tv_horror_m', name: 'Ужастик', category: 'tv', voice: 'm', file: require('../assets/sounds/tv_horror_m.mp3') },
  { id: 'tv_action_m', name: 'Боевик', category: 'tv', voice: 'm', file: require('../assets/sounds/tv_action_m.mp3') },
  { id: 'tv_series_m', name: 'Сериал', category: 'tv', voice: 'm', file: require('../assets/sounds/tv_series_m.mp3') },
  { id: 'tv_favorite_show_m', name: 'Любимое шоу', category: 'tv', voice: 'm', file: require('../assets/sounds/tv_favorite_show_m.mp3') },
  { id: 'tv_men_waiting', name: 'Тебя ждут несколько мужчин', category: 'tv', voice: 'f',file: require('../assets/sounds/tv_men_waiting.mp3') },
];

// Подходит ли запись под переключатель М/Ж: записи с voice: 'any' видны в обоих
export function fitsVoice(m: Melody, voice: Voice) {
  return m.voice === 'any' || m.voice === voice;
}

// Мелодии раздела по алфавиту (с учётом переключателя М/Ж)
export function melodiesIn(category: CategoryId, voice: Voice = 'm') {
  return MELODIES.filter((m) => m.category === category && fitsVoice(m, voice)).sort((a, b) =>
    a.name.localeCompare(b.name, 'ru'),
  );
}

export const DEFAULT_MELODY = 'sunrise';

export function getMelody(id: string): Melody {
  return MELODIES.find((m) => m.id === id) ?? MELODIES[0];
}

// Путь к файлу мелодии на телефоне (file://...) — его и отдаём будильнику
export async function melodyFileUri(id: string): Promise<string> {
  const asset = Asset.fromModule(getMelody(id).file);
  await asset.downloadAsync();
  if (!asset.localUri) throw new Error(`Не нашёлся файл мелодии «${id}»`);
  return asset.localUri;
}
