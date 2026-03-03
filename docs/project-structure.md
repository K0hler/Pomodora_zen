Pomodora_zen/
│
├── app/                              # Маршрутизация (Expo Router, file-based)
│   ├── _layout.tsx                   #   Root layout: провайдеры, тема, splash, хост useTimer
│   └── (tabs)/                       #   Tab-навигатор (bottom tabs)
│       ├── _layout.tsx               #     Конфигурация табов (Timer / Stats / Settings)
│       ├── index.tsx                 #     Экран таймера (главный экран)
│       ├── stats.tsx                 #     Экран статистики (цель дня, стрик, неделя)
│       └── settings.tsx              #     Экран настроек (пресеты, степперы, тоглы)
│
├── components/                       # UI-компоненты (переиспользуемые)
│   ├── AnimatedCircle.tsx            #   Анимированный SVG-прогресс (кольцо таймера и цели)
│   ├── CycleDots.tsx                 #   Индикатор циклов (точки 1-4)
│   ├── DurationWidget.tsx            #   Виджет выбора длительности со степпером
│   ├── GlassCard.tsx                 #   Glassmorphism-карточка (стеклянный эффект)
│   ├── GradientBackground.tsx        #   Градиентный фон экранов
│   ├── LottiePlayPause.tsx           #   Lottie-анимация play/pause
│   ├── SessionCompleteOverlay.tsx    #   Оверлей завершения сессии
│   ├── SettingsSection.tsx           #   Секция настроек (группировка)
│   ├── Stepper.tsx                   #   Степпер +/- для числовых значений
│   ├── TimerControls.tsx             #   Кнопки управления таймером (старт/пауза/стоп)
│   └── __tests__/                    #   Тесты компонентов
│       ├── AnimatedCircle.test.tsx
│       ├── Settings.test.tsx
│       └── TimerControls.test.tsx
│
├── constants/                        # Константы и конфигурация
│   ├── colors.ts                     #   Палитра цветов по режимам и темам
│   └── sounds.ts                     #   Конфигурация звуков
│
├── hooks/                            # Кастомные React-хуки
│   ├── useTimer.ts                   #   Движок таймера (interval + Date.now, recovery)
│   ├── useNotifications.ts           #   Управление уведомлениями (Expo Notifications)
│   ├── useIsDark.ts                  #   Определение тёмной темы
│   ├── useLongPressStop.ts           #   Жест long press для остановки таймера
│   └── __tests__/
│       └── useTimer.test.ts
│
├── stores/                           # Управление состоянием (Zustand)
│   ├── useAppStore.ts                #   Единый store: timerSlice + settingsSlice + statsSlice
│   └── __tests__/
│       └── useAppStore.test.ts
│
├── types/                            # TypeScript типы
│   └── index.ts                      #   Все shared-типы, пресеты, дефолты
│
├── utils/                            # Утилиты
│   ├── time.ts                       #   Форматирование времени (mm:ss и т.д.)
│   └── __tests__/
│       └── time.test.ts
│
├── assets/                           # Статические ресурсы
│   ├── images/                       #   Фоновые изображения
│   │   ├── dark-bg.jpg              #     Фон для тёмной темы
│   │   └── light-bg.jpg             #     Фон для светлой темы
│   ├── lottie/                       #   Lottie-анимации
│   │   ├── mode-transition.json     #     Анимация смены режима
│   │   ├── play-pause.json          #     Анимация play/pause
│   │   └── session-complete.json    #     Анимация завершения сессии
│   ├── sounds/                       #   Звуковые файлы
│   │   ├── bell.mp3
│   │   ├── birds.mp3
│   │   └── gong.mp3
│   ├── adaptive-icon.png            #   Адаптивная иконка (Android)
│   ├── favicon.png                  #   Фавикон (web)
│   ├── icon.png                     #   Иконка приложения
│   └── splash-icon.png              #   Splash screen иконка
│
├── docs/                             # Документация проекта
│   ├── bug-report-glassmorphism-redesign.md
│   └── plans/                        #   Дизайн-документы и планы реализации
│       ├── 2026-02-27-glassmorphism-redesign-design.md
│       ├── 2026-02-27-glassmorphism-redesign.md
│       ├── 2026-03-01-fix-tab-overlap-and-light-contrast-plan.md
│       ├── 2026-03-01-fix-tab-overlap-and-light-contrast.md
│       ├── 2026-03-01-timer-screen-redesign-design.md
│       ├── 2026-03-01-timer-screen-redesign.md
│       ├── 2026-03-02-bugfix-reimplementation-design.md
│       ├── 2026-03-02-bugfix-reimplementation.md
│       ├── 2026-03-02-duration-widget-horizontal-buttons-design.md
│       └── 2026-03-02-duration-widget-horizontal-buttons.md
│
├── artifacts/                        # Артефакты инструментов
│   └── superpowers/
│       └── brainstorm.md             #   Результаты brainstorming-сессий
│
├── _bmad-output/                     # BMAD Framework — артефакты управления проектом
│   ├── implementation-artifacts/     #   Артефакты реализации
│   │   └── tech-spec-pomodoro-focus-timer-mvp.md  # Техническая спецификация MVP
│   ├── planning-artifacts/           #   Артефакты планирования
│   ├── test-artifacts/               #   Тестовые артефакты
│   └── bmb-creations/                #   Генерации BMAD-модулей
│
├── app.json                          # Конфигурация Expo-приложения
├── babel.config.js                   # Конфигурация Babel
├── CLAUDE.md                         # Инструкции для Claude Code
├── dev.bat                           # Скрипт запуска dev-сервера (Windows)
├── global.css                        # Глобальные CSS-стили (Tailwind/NativeWind)
├── jest.config.js                    # Конфигурация Jest
├── jest.setup.js                     # Setup Jest (до тестов)
├── jest.setup.afterEnv.js            # Setup Jest (после среды)
├── metro.config.js                   # Конфигурация Metro bundler (+ NativeWind)
├── nativewind-env.d.ts               # Типы для NativeWind
├── package.json                      # Зависимости и скрипты
├── package-lock.json                 # Lockfile зависимостей
├── tailwind.config.js                # Конфигурация Tailwind CSS
├── TODO.md                           # Список задач проекта
└── tsconfig.json                     # Конфигурация TypeScript

Краткая сводка по архитектуре
Слой	Директория	Назначение
Routing	app/	Файловая маршрутизация Expo Router, 3 таба
UI	components/	10 переиспользуемых компонентов (glassmorphism-стиль)
State	stores/	Zustand store с 3 слайсами + AsyncStorage
Logic	hooks/	Движок таймера, уведомления, тема, жесты
Types	types/	Единый файл типов и пресетов
Utils	utils/	Вспомогательные функции (форматирование)
Assets	assets/	Изображения, Lottie-анимации, звуки
Config	корень	Metro, Babel, Tailwind, Jest, TypeScript
Docs	docs/plans/	10 дизайн-документов и планов (история итераций)
BMAD	_bmad-output/	Техспецификация MVP и артефакты планирования
