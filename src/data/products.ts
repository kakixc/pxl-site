import repositories from './repositories.json';
import clipsSnapshot from './clips-release.json';
import { storeAppUrl, storeUrl, storeVersion } from './store';

export const locales = ['ru', 'en'] as const;
export type Locale = (typeof locales)[number];
export type Localized = Record<Locale, string>;
export const tr = (ru: string, en: string): Localized => ({ ru, en });
export type ProductId = keyof typeof repositories;
export type Screen = { file: string; width: number; height: number; caption: Localized };
type Product = {
  name: string;
  platform: string;
  summary: Localized;
  description: Localized;
  requirements: Localized;
  features: { title: Localized; text: Localized }[];
  screens: Screen[];
  video?: { file: string; width: number; height: number };
  icon?: string;
  storeApp?: number;
  documentation: Record<Locale, string>;
  credits: Localized;
  attribution?: string;
  links?: { label: Localized; url: string; kind?: 'site'; summary?: Localized }[];
};

const feature = (ru: string, en: string, textRu: string, textEn: string) => ({ title: tr(ru, en), text: tr(textRu, textEn) });
const screen = (file: string, width: number, height: number, ru: string, en: string): Screen => ({ file, width, height, caption: tr(ru, en) });
export const repoUrl = (id: ProductId) => `https://github.com/${repositories[id]}`;

export const featured = ['connect', 'cone', 'presence'] as const satisfies readonly ProductId[];
export const productIds = Object.keys(repositories) as ProductId[];
export const products: Record<ProductId, Product> = {
  connect: {
    name: 'PXLNET Connect', storeApp: 2, platform: 'Android', icon: 'connect-logo.svg',
    summary: tr('Android-клиент для VPN-подключений и управления DNS.', 'An Android client for VPN connections and DNS management.'),
    description: tr('Подключайтесь к VPN-серверам через приложение с интерфейсом Material 3 Expressive. Войдите через PXL ID, чтобы загрузить подписку PXLNET, или импортируйте ссылку без аккаунта.', 'Connect to VPN servers in a Material 3 Expressive app. Sign in with PXL ID to load your PXLNET subscription, or import a link without an account.'),
    requirements: tr('Android 7.0 или новее для опубликованных APK. Для подключения нужен доступ к VPN-серверу или подписка. Соблюдайте правила использования VPN, действующие в вашем регионе.', 'The published APKs require Android 7.0 or later. Connecting requires access to a VPN server or a subscription. Follow the rules on VPN use that apply in your region.'),
    features: [
      feature('Профили и серверы', 'Profiles and servers', 'Подписки и отдельные серверы, ручной выбор и режим AUTO. PXL Guard может повторно проверить сбой и переключиться на доступный сервер.', 'Use subscriptions or individual servers, with manual selection or AUTO. PXL Guard can recheck a failure and switch to an available server.'),
      feature('Протоколы', 'Protocols', 'VLESS и Hysteria2 работают через sing-box. Стандартная сборка также поддерживает VLESS XHTTP через Xray с TLS или REALITY.', 'VLESS and Hysteria2 run on sing-box. The standard build also supports VLESS XHTTP through Xray with TLS or REALITY.'),
      feature('Маршрутизация', 'Traffic routing', 'Выберите весь трафик, правила Smart Routing или отдельные приложения.', 'Route all traffic, apply Smart Routing rules, or choose individual apps.'),
      feature('Expressive DNS', 'Expressive DNS', 'Настраивайте DNS-профили и правила для доменов или приложений. DNS можно использовать отдельно или вместе с VPN.', 'Set up DNS profiles and rules for domains or apps. Use DNS on its own or alongside the VPN.'),
    ],
    screens: [screen('connect-home.webp', 640, 1332, 'Консоль подключения и выбранный сервер', 'Connection console and selected server'), screen('connect-account.webp', 640, 1332, 'Вход в аккаунт PXLNET', 'PXLNET account sign-in'), screen('connect-dns.webp', 640, 1332, 'Профиль Expressive DNS', 'Expressive DNS profile')],
    documentation: { ru: `${repoUrl('connect')}/blob/main/README.ru.md`, en: `${repoUrl('connect')}/blob/main/README.md` },
    credits: tr('На базе sing-box for Android. Лицензия GPLv3 или новее. PXLNET Connect — приложение, а PXLNET — отдельный сервис подписки.', 'Based on sing-box for Android and licensed under GPLv3 or later. PXLNET Connect is the app, while PXLNET is a separate subscription service.'),
    attribution: `${repoUrl('connect')}/blob/main/THIRD_PARTY_NOTICES.md`,
    links: [
      { label: tr('Официальный сайт Connect', 'Official Connect website'), url: 'https://kakixc.github.io/PXLNET-Connect/', kind: 'site', summary: tr('Обзор клиента и история версий', 'An overview of the client and its releases') },
      { label: tr('Appteka · неофициальное распространение', 'Appteka · unofficial distribution'), url: 'https://appteka.store/app/f52r343981' },
      { label: tr('Сервис PXLNET', 'PXLNET service'), url: 'https://t.me/pxlnet_bot' },
    ],
  },
  cone: {
    name: 'PXL Cone Launcher', platform: 'Windows / Linux', icon: 'cone-logo.svg',
    summary: tr('Лаунчер Minecraft и рабочее пространство для игровых сборок.', 'A Minecraft launcher and workspace for your game instances.'),
    description: tr('Храните сборки Minecraft в одной библиотеке, подбирайте моды и делитесь готовыми сборками. PXL Cone добавляет собственный интерфейс к основе PineconeMC и Prism Launcher.', 'Keep Minecraft instances in one library, find mods and share a setup with a friend. PXL Cone brings its own interface to the PineconeMC and Prism Launcher foundation.'),
    requirements: tr('Доступны установщик и переносимая сборка для Windows x64. AppImage для Linux x86_64 экспериментальный. Запуск на настольном Linux в этой альфе ещё не подтверждён.', 'An installer and portable build are available for Windows x64. The Linux x86_64 AppImage is experimental. This alpha has yet to be verified on desktop Linux.'),
    features: [
      feature('Библиотека сборок', 'Instance library', 'Создавайте сборки с нужной версией Minecraft и загрузчиком. Переключайте вид библиотеки, меняйте обложки и возвращайтесь к последней игре.', 'Create instances for your chosen Minecraft version and loader. Switch library views, change covers and get back to your last game.'),
      feature('Дополнения', 'Game content', 'Ищите моды, ресурспаки и шейдеры через поддерживаемые каталоги Modrinth и CurseForge. Перед установкой можно проверить выбор и зависимости.', 'Find mods, resource packs and shaders through the supported Modrinth and CurseForge catalogs. Review your selections and dependencies before installing.'),
      feature('Передача сборок', 'Sharing and transfer', 'Делитесь сборками в .pxlconep и переносите свои сборки с помощью .pxlt. Можно включить выбранные миры и скриншоты.', 'Share a pack as .pxlconep or move your own instances with .pxlt. Transfers can include selected worlds and screenshots.'),
      feature('Java и профили', 'Java and profiles', 'Лаунчер может подобрать и загрузить Java. Доступны профили Microsoft, Ely.by и офлайн-профили.', 'The launcher can select and download Java. Microsoft, Ely.by and offline profiles are available.'),
    ],
    screens: [screen('cone-home.webp', 1440, 957, 'Главный экран и библиотека сборок', 'Launcher home and instance library'), screen('cone-content.webp', 1440, 952, 'Поиск дополнений в каталоге', 'Searching for add-ons in the content browser'), screen('cone-share.webp', 896, 776, 'Экспорт и перенос сборки', 'Exporting and transferring an instance')],
    documentation: { ru: `${repoUrl('cone')}/blob/develop/README_RU.md`, en: `${repoUrl('cone')}/blob/develop/README.md` },
    credits: tr('Основан на PineconeMC и Prism Launcher. Применяются лицензия GPL-3.0 и уведомления об авторстве исходных проектов. Minecraft принадлежит соответствующим правообладателям.', 'Based on PineconeMC and Prism Launcher, with GPL-3.0 licensing and upstream copyright notices. Minecraft belongs to its respective rights holders.'),
    attribution: `${repoUrl('cone')}/blob/develop/LICENSE`,
    links: [{ label: tr('Официальный сайт Cone Launcher', 'Official Cone Launcher website'), url: 'https://kakixc.github.io/PXL-Cone-Launcher/', kind: 'site', summary: tr('Обзор лаунчера и загрузки', 'Launcher overview and downloads') }],
  },
  presence: {
    name: 'PXL Presence', platform: 'Windows', icon: 'presence-logo.webp',
    summary: tr('Локальный MCP-инструмент, который помогает ИИ-агенту выбрать способ связи.', 'A local MCP tool that helps AI agents choose how to reach you.'),
    description: tr('PXL Presence учитывает ваш статус в Windows, чтобы ИИ-агент мог оставить вопрос в чате или связаться с вами через AgentRing.', 'PXL Presence uses your Windows activity status to help an AI agent decide whether to leave a question in chat or reach you through AgentRing.'),
    requirements: tr('Windows 11 x64 и .NET 10 Desktop Runtime. Для связи с телефоном используется отдельная сторонняя интеграция AgentRing.', 'Requires Windows 11 x64 and .NET 10 Desktop Runtime. Phone contact uses the separate third-party AgentRing integration.'),
    features: [
      feature('Присутствие в Windows', 'Windows presence', 'Приложение учитывает активность, блокировку экрана и режим «Не беспокоить». Статус доступен из системного трея.', 'The app considers activity, screen lock and Do Not Disturb. Your status is available from the system tray.'),
      feature('Локальные MCP-клиенты', 'Local MCP clients', 'Установка настраивает Codex. Claude Code и Cursor можно подключить из раздела «Клиенты».', 'Setup configures Codex. Connect Claude Code and Cursor from the Clients screen.'),
      feature('Связь через AgentRing', 'Contact via AgentRing', 'Агент может отправить вопрос на телефон или запросить звонок, если это допускают статус и настройки. Ответ возвращается для конкретного обращения.', 'An agent can send a question to your phone or request a call when status and settings allow. Your reply is returned to that request.'),
    ],
    screens: [screen('presence-home.webp', 956, 698, 'Главный экран со статусом присутствия', 'Main window showing your presence status'), screen('presence-clients.webp', 956, 698, 'Настройка локальных MCP-клиентов', 'Local MCP client setup')],
    documentation: { ru: `${repoUrl('presence')}#установка`, en: repoUrl('presence') },
    credits: tr('MCP-инструмент работает с локальными клиентами. Связь через AgentRing предназначена для вопросов и уведомлений, а управление активными чатами Codex остаётся в самом Codex.', 'The MCP tool works with local clients. AgentRing handles questions and notifications, while active Codex chats are managed in Codex itself.'),
    attribution: `${repoUrl('presence')}/blob/main/LICENSE`,
  },
  meshastick: {
    name: 'PXL MESHASTICK', platform: 'Meshtastic', icon: 'meshtastic-powered.svg',
    summary: tr('Неофициальные сборки Meshtastic с изменениями интерфейса PXL.', 'Unofficial Meshtastic builds with PXL interface changes.'),
    description: tr('Прошивки для совместимых устройств Meshtastic. PXL добавляет экран загрузки и отдельный экран состояния устройства, сохраняя совместимость с обычной сетью Meshtastic.', 'Firmware for compatible Meshtastic devices. PXL adds a boot screen and a dedicated device status view while retaining compatibility with the standard Meshtastic mesh.'),
    requirements: tr('В релизе есть файлы для Heltec V3/V4, Heltec Mesh Node T096/T114 и вариантов LilyGo T3S3. Выбирайте файл по точной модели платы. Основное тестовое устройство — Heltec V3.', 'Release files cover Heltec V3/V4, Heltec Mesh Node T096/T114 and LilyGo T3S3 variants. Choose the file for your exact board. Heltec V3 is the primary test device.'),
    features: [
      feature('Экран состояния', 'Status screen', 'Показывает заряд, напряжение, число узлов, загрузку канала и роль устройства.', 'Shows battery charge, voltage, node count, channel utilization and device role.'),
      feature('Загрузка и кириллица', 'Boot and Cyrillic support', 'Анимация загрузки на OLED/TFT, статичный экран на E-Ink и отображение кириллицы на поддерживаемых OLED.', 'An animated boot on OLED/TFT, a static E-Ink layout and Cyrillic rendering on supported OLED screens.'),
      feature('Совместимость', 'Compatibility', 'Радиопротокол, маршрутизация, ограничения региона и мощности соответствуют исходной прошивке Meshtastic.', 'The radio protocol, routing, regional settings and power limits follow the upstream Meshtastic firmware.'),
    ],
    screens: [],
    documentation: { ru: repoUrl('meshastick'), en: repoUrl('meshastick') },
    credits: tr('Самостоятельный неофициальный проект на основе Meshtastic firmware.', 'An independent, unofficial project based on Meshtastic firmware.'),
    attribution: 'https://github.com/meshtastic/firmware',
    links: [{ label: tr('Знак совместимости Meshtastic', 'Meshtastic compatibility mark'), url: 'https://github.com/meshtastic/design/tree/master/Meshtastic%20Powered%20Logo' }],
  },
  weather: {
    name: 'PXL Weather', storeApp: 1, platform: 'Android', icon: "labs/weather/icon.svg",
    summary: tr("Прогноз, погодные эффекты и виджеты на Android.", "Forecasts, weather effects, and widgets on Android."),
    description: tr("Погода для Android с точечным интерфейсом, живыми эффектами и настраиваемыми виджетами. Можно смотреть прогноз для нескольких городов и включить снег, который реагирует на наклон телефона.", "Weather for Android with a dot-matrix interface, live effects, and customizable widgets. Check the forecast for several cities and turn on snow that responds when you tilt your phone."),
    requirements: tr("Android 8.0 и новее. Для обновления прогноза нужен интернет. Город можно выбрать вручную, доступ к геолокации не требуется. Есть русский и английский интерфейс.", "Android 8.0 or later. Refreshing forecasts requires an internet connection. You can choose a city manually without granting location access. The app is available in Russian and English."),
    features: [
      { title: tr("Прогноз по городам", "Forecasts by city"), text: tr("Выбирай города и смотри прогноз на 24 часа и 7 дней, время восхода и заката.", "Choose your cities and see 24-hour and 7-day forecasts, sunrise, and sunset.") },
      { title: tr("Погодные эффекты", "Weather effects"), text: tr("Включай дождь, листопад или снег поверх других приложений. Снежинки меняют направление при наклоне телефона.", "Show rain, falling leaves, or snow over other apps. Snowflakes change direction as you tilt your phone.") },
      { title: tr("Свои виджеты", "Custom widgets"), text: tr("Настраивай виджеты в стилях Glass, Nothing и Material You, сохраняй пресеты и делись ими.", "Customize widgets in Glass, Nothing, or Material You styles, and import or export presets.") },
    ],
    screens: [
      screen("labs/weather/01-forecast.webp", 960, 1707, "Главный экран с прогнозом.", "The main forecast screen."),
      screen("labs/weather/02-snow.webp", 960, 1707, "Снег поверх приложений.", "Snow falling over other apps."),
      screen("labs/weather/03-widget.webp", 960, 1707, "Виджет погоды в стиле Nothing.", "A Nothing-style weather widget."),
    ],
    video: { file: "labs/weather/pxl-weather-2.6.mp4", width: 1080, height: 1920 },
    documentation: { ru: repoUrl('weather'), en: repoUrl('weather') },
    credits: tr('Прогноз погоды предоставляется Open-Meteo.', 'Weather forecasts are provided by Open-Meteo.'),
    links: [{ label: tr('Данные Open-Meteo', 'Open-Meteo data'), url: 'https://open-meteo.com/' }],
  },
};

export const contacts = {
  github: 'https://github.com/kakixc', telegram: 'https://t.me/pxl_serv', support: 'https://t.me/kaktusi_top',
  pxlnetChannel: 'https://t.me/pxlnet', pxlnetBot: 'https://t.me/pxlnet_bot',
};

type CatalogItem = { name: string; icon?: string; description: Localized; status?: Localized; route?: string; platform?: string; links?: { label: Localized; url: string }[] };
export const service: CatalogItem = { name: 'PXLNET', icon: 'pxlnet-icon.webp', description: tr('VPN-сервис с подключением по подписке и автоматизацией.', 'A subscription VPN service focused on straightforward setup and automation.'), links: [{ label: tr('Канал PXLNET', 'PXLNET channel'), url: contacts.pxlnetChannel }, { label: tr('Бот PXLNET', 'PXLNET bot'), url: contacts.pxlnetBot }] };

export const storeProjects = [
  {
    id: 'store', name: 'PXL Store', icon: 'store-logo.svg', platform: 'Android',
    description: tr('Каталог Android-приложений и прошивок PXL с веб-кабинетом издателя и API публикации.', 'A catalog of PXL Android apps and firmware with a web publisher dashboard and publishing API.'),
    url: storeUrl('/store'),
    action: tr('Открыть каталог', 'Open catalog'),
    status: tr(storeVersion + ' · Каталог приложений', storeVersion + ' · App catalog'),
    install: storeUrl('/install'),
    features: [
      feature('Каталог приложений', 'App catalog', 'Находите приложения по названию или издателю.', 'Find apps by name or publisher.'),
      feature('История версий', 'Release history', 'Просматривайте версии и список изменений перед загрузкой.', 'Browse versions and changelogs before downloading.'),
      feature('Кабинет издателя на ПК', 'Desktop publisher dashboard', 'Войдите по QR-коду, управляйте карточками, черновиками релизов и API-ключами в браузере.', 'Sign in by QR code and manage listings, release drafts and API keys in your browser.'),
      feature('REST API публикации', 'Publishing REST API', 'Загружайте подписанные APK и патчи частями, отправляйте выпуски на проверку и отслеживайте статус.', 'Upload signed APKs and patches in chunks, submit releases for review and track their status.'),
      feature('AI-агенты и SKILL.md', 'AI agents and SKILL.md', 'Подключите AI-агента к процессу публикации по инструкции и файлу SKILL.md.', 'Connect an AI agent to the publishing workflow with the guide and SKILL.md.'),
    ],
  },
  {
    id: 'music', name: 'PXL Music', icon: 'music-logo.webp', platform: 'Android',
    description: tr('Музыкальный плеер с локальной медиатекой, плейлистами, текстами песен и онлайн-поиском в YouTube Music и SoundCloud.', 'A music player with a local library, playlists, lyrics and online search across YouTube Music and SoundCloud.'),
    url: storeAppUrl(3),
    action: tr('Открыть в PXL Store', 'Open in PXL Store'),
    status: tr('0.8.5 · Эксклюзив PXL Store', '0.8.5 · PXL Store exclusive'),
    source: 'https://github.com/kakixc/pxl-music',
    releases: 'https://github.com/kakixc/pxl-music/releases',
    features: [
      feature('Медиатека', 'Library', 'Локальные треки, плейлисты, избранное и история прослушивания.', 'Local tracks, playlists, favorites and listening history.'),
      feature('Онлайн-музыка', 'Online music', 'Поиск в YouTube Music и SoundCloud.', 'Search YouTube Music and SoundCloud.'),
      feature('Motion Blur и тексты', 'Motion Blur and lyrics', 'Настройка интенсивности Motion Blur, источников Your Mix и поиска текстов песен.', 'Adjust Motion Blur intensity, Your Mix sources and online lyrics search.'),
    ],
  },
];

const clipsRelease: { version: string | null; url: string | null } = clipsSnapshot;
export const clips = {
  id: 'clips', name: 'PXL Clips', icon: 'clips-logo.svg', platform: 'Windows',
  url: 'https://clips.thepxl.xyz/',
  action: tr('Официальный сайт', 'Official website'),
  description: tr('Локальная студия нарезки стримов и монтажа вертикальных клипов 9:16 для Windows.', 'A local Windows studio for cutting streams and editing vertical 9:16 clips.'),
  overview: tr('PXL Clips ищет удачные моменты в записях стримов по речи, звуку, движению и чату. Уточните границы в редакторе, разместите вебкамеру и геймплей в кадре 9:16, добавьте субтитры и экспортируйте MP4. Основной сценарий работает локально, облачные сервисы можно подключить по желанию.', 'PXL Clips finds highlights in stream recordings using speech, audio, motion and chat. Fine-tune the cuts, lay out the webcam and gameplay in a 9:16 frame, add subtitles and export an MP4. The core workflow runs locally, with optional cloud services.'),
  status: clipsRelease.version ? tr(clipsRelease.version, clipsRelease.version) : tr('Версия на сайте', 'Version on official site'),
  download: clipsRelease.url ?? undefined,
  cover: screen('clips-studio-preview.webp', 1440, 1000, 'Библиотека клипов PXL Clips', 'The PXL Clips library'),
  screens: [
    screen('clips-shot-overview.webp', 1440, 900, 'Обзор записей и клипов', 'Recordings and clips overview'),
    screen('clips-shot-series.webp', 1440, 980, 'Клипы, сгруппированные в серии', 'Clips grouped into series'),
    screen('clips-shot-editor.webp', 1440, 940, 'Редактор границ с дорожками звука и чата', 'Trim editor with audio and chat tracks'),
  ],
  requirements: tr('Windows 10 или 11, x64. Интерфейс использует WebView2.', 'Windows 10 or 11, x64. The interface uses WebView2.'),
  features: [
    feature('Поиск ярких моментов', 'Highlight detection', 'Находит моменты по речи, звуку, движению и чату.', 'Find highlights using speech, audio, motion and chat.'),
    feature('Вертикальный монтаж', 'Vertical editing', 'Нарезает длинные записи и помогает собрать клипы в формате 9:16.', 'Split long recordings and edit them into 9:16 clips.'),
    feature('Вебкамера и пресеты', 'Webcam and presets', 'Находит вебкамеру и предлагает готовые компоновки для геймплея и лица.', 'Detect the webcam and choose layouts for gameplay and facecam.'),
    feature('Субтитры и экспорт', 'Subtitles and export', 'Расшифровывает речь, добавляет субтитры и передаёт готовые клипы на телефон по локальной сети.', 'Transcribe speech, add subtitles and transfer finished clips to a phone over the local network.'),
  ],
};

type ExternalProject = {
  id: string;
  name: string;
  icon: string;
  platform: string;
  url: string;
  action: Localized;
  description: Localized;
  status: Localized;
  features: Product['features'];
  download?: string;
  install?: string;
  source?: string;
  releases?: string;
  overview?: Localized;
  cover?: Screen;
  screens?: Screen[];
  requirements?: Localized;
};

export const externalProjects: ExternalProject[] = [...storeProjects, clips];

export const catalog: { id: string; name: Localized; items: CatalogItem[] }[] = [
  { id: 'closed-testing', name: tr('Закрытая бета', 'Closed beta'), items: [
    { name: 'PXLNET LITE', status: tr('Закрытая бета', 'Closed beta'), description: tr('Бесплатный прокси-плагин для extera и ayuGram.', 'A free proxy plugin for extera and ayuGram.') },
  ] },
  { id: 'in-development', name: tr('В работе', 'In progress'), items: [
    { name: 'CodexFlow', description: tr('Локальная утилита для мониторинга лимитов Codex и ведения очереди задач.', 'A local utility for monitoring Codex limits and managing a task queue.') },
    { name: 'PXL City', description: tr('Проект в разработке. Публичного описания пока нет.', 'A project in development. A public description is yet to be announced.') },
  ] },
  { id: 'concepts', name: tr('В планах', 'Planned'), items: [
    { name: 'PXLNET Connect Desktop', status: tr('В планах', 'Planned'), description: tr('Настольная версия PXLNET Connect.', 'A desktop version of PXLNET Connect.') },
    { name: 'PXLNot AI', status: tr('Отложено', 'Deferred'), description: tr('Концепция ИИ-сервиса.', 'An AI service concept.') },
  ] },
];
