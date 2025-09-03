# 🚀 Настройка мобильной версии Quiz2Go

## 📱 **Что мы создаем:**

- **Android APK** - для установки на Android устройства
- **iOS приложение** - для установки на iPhone через профиль разработчика

## 🛠 **Требования:**

### **Для Android:**
- Node.js 18+
- Android Studio
- Android SDK
- Java JDK 11+

### **Для iOS:**
- macOS (обязательно!)
- Xcode 14+
- Apple Developer Account (для App Store)
- Или бесплатный аккаунт (для разработки)

## 🔧 **Пошаговая настройка:**

### **1. Установка зависимостей:**
```bash
npm install
```

### **2. Добавление мобильных платформ:**
```bash
npm run mobile:add
```

### **3. Сборка и синхронизация:**
```bash
npm run mobile:build
```

## 📱 **Android настройка:**

### **1. Открыть Android Studio:**
```bash
npm run mobile:android
```

### **2. Настроить подпись APK:**
- Build → Generate Signed Bundle/APK
- Выбрать APK
- Создать keystore или использовать существующий
- Выбрать release build variant

### **3. Собрать APK:**
- Build → Build Bundle(s) / APK(s) → Build APK(s)
- APK будет в `android/app/build/outputs/apk/release/`

## 🍎 **iOS настройка:**

### **1. Открыть Xcode:**
```bash
npm run mobile:ios
```

### **2. Настройка профиля разработчика:**

#### **Для бесплатного аккаунта (разработка):**
1. В Xcode: Signing & Capabilities
2. Team: выбрать ваш Apple ID
3. Bundle Identifier: уникальный (например: `com.yourname.quiz2go`)
4. Automatically manage signing: ✅

#### **Для платного аккаунта (App Store):**
1. Apple Developer Program ($99/год)
2. Создать App ID в Developer Portal
3. Создать Provisioning Profile
4. Создать Distribution Certificate

### **3. Установка на устройство:**
1. Подключить iPhone через USB
2. В Xcode выбрать ваше устройство
3. Product → Run (или ⌘+R)
4. На iPhone: Settings → General → Device Management → Trust Developer

## 📦 **Создание APK для Android:**

### **1. Командная строка:**
```bash
cd android
./gradlew assembleRelease
```

### **2. APK будет в:**
```
android/app/build/outputs/apk/release/app-release.apk
```

### **3. Установка на устройство:**
- Включить "Неизвестные источники" в настройках
- Скопировать APK на устройство
- Открыть APK и установить

## 🍎 **Создание IPA для iOS:**

### **1. В Xcode:**
1. Product → Archive
2. Distribute App
3. Development (для установки на устройство)
4. Export

### **2. Установка через профиль:**
1. Создать профиль в Developer Portal
2. Установить профиль на устройство
3. Установить приложение через Xcode

## 🔄 **Обновление приложения:**

### **После изменений в коде:**
```bash
# 1. Собрать веб-версию
npm run build

# 2. Синхронизировать с мобильными платформами
npm run mobile:sync

# 3. Открыть нужную платформу
npm run mobile:android  # для Android
npm run mobile:ios      # для iOS
```

## 📱 **Мобильная оптимизация:**

### **1. Адаптивный дизайн:**
- Использовать Tailwind CSS responsive классы
- Тестировать на разных размерах экранов

### **2. Touch-friendly интерфейс:**
- Увеличить размер кнопок (min 44px)
- Добавить touch feedback
- Оптимизировать для одной руки

### **3. Производительность:**
- Lazy loading компонентов
- Оптимизация изображений
- Минимизация bundle size

## 🚨 **Возможные проблемы:**

### **Android:**
- **Gradle sync failed**: обновить Android Studio
- **SDK not found**: установить Android SDK
- **Permission denied**: проверить права доступа

### **iOS:**
- **Code signing error**: проверить профили
- **Device not found**: переподключить устройство
- **Build failed**: очистить проект (Product → Clean Build Folder)

## 📋 **Чек-лист готовности:**

- [ ] Capacitor установлен
- [ ] Платформы добавлены
- [ ] Android Studio настроен
- [ ] Xcode настроен (для iOS)
- [ ] APK собирается
- [ ] iOS приложение запускается
- [ ] Установка на устройство работает

## 🎯 **Следующие шаги:**

1. **Установить зависимости:** `npm install`
2. **Добавить платформы:** `npm run mobile:add`
3. **Собрать проект:** `npm run mobile:build`
4. **Открыть Android Studio:** `npm run mobile:android`
5. **Открыть Xcode:** `npm run mobile:ios`

---

**Примечание:** Для iOS разработки обязательно нужен macOS и Xcode. Для Android можно использовать Windows/Linux/macOS.
