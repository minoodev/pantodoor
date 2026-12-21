# راهنمای کامل ساخت و آپدیت نسخه نیتیو اندروید «پانتوم دور» (`ir.blpsoft.pantomdoor`)

این پوشه شامل **سورس کامل نیتیو اندروید با Kotlin + Jetpack Compose + Material 3** همراه با تمام **۱۱٬۹۷۲ کلمه و چالش فارسی آفلاین** (`app/src/main/assets/words.json`) است.

---

## مرحله ۱: ساخت کلید امضا (Keystore) — فقط یک‌بار برای همیشه!

برای این که در آپدیت‌های بعدی روی **کافه‌بازار، مایکت و Google Play** هیچ‌وقت خطای عدم تطابق امضا (Signature Mismatch) نگیرید، همین یک‌بار کلید بسازید و **یک نسخه بکاپ امن** پیش خودتان نگه دارید:

```bash
keytool -genkeypair -v \
  -keystore pantomdoor-release.jks \
  -alias pantomdoor \
  -keyalg RSA -keysize 2048 -validity 10000
```

سپس فایل `pantomdoor-release.jks` را به متن Base64 تبدیل کنید:

- **لینوکس / مک:**
  ```bash
  base64 -w 0 pantomdoor-release.jks > keystore_base64.txt
  ```
- **ویندوز (PowerShell):**
  ```powershell
  [Convert]::ToBase64String([IO.File]::ReadAllBytes("pantomdoor-release.jks")) | Set-Content keystore_base64.txt
  ```

---

## مرحله ۲: تعریف Secrets در GitHub

در مخزن گیت‌هاب خود به این مسیر بروید:
**Settings → Secrets and variables → Actions → New repository secret**

این ۴ کلید را اضافه کنید:

| نام Secret | مقدار |
| :--- | :--- |
| `KEYSTORE_BASE64` | محتوای کامل فایل `keystore_base64.txt` (یک خط) |
| `KEYSTORE_PASSWORD` | رمز اصلی فایل keystore |
| `KEY_ALIAS` | نام مستعار کلید (مثلاً `pantomdoor`) |
| `KEY_PASSWORD` | رمز کلید (معمولاً برابر رمز keystore) |

> **مهم:** فایل `.jks` را هرگز داخل گیت‌هاب کامیت نکنید! فقط داخل Secrets قرار دهید.

---

## مرحله ۳: گرفتن خروجی APK و AAB امضاشده از GitHub Actions

فایل اکشن آماده در مسیر `.github/workflows/android-release.yml` قرار دارد:

1. **اجرای دستی:** وارد تب **Actions** در گیت‌هاب شوید → **Build & Sign Android Release** → دکمه **Run workflow** را بزنید (می‌توانید `version_name` و `version_code` را وارد کنید).
2. **انتشار خودکار نسخه جدید با Tag:**
   ```bash
   git tag v1.0.1
   git push origin v1.0.1
   ```
   اکشن به‌صورت خودکار:
   - فایل امضاشده **APK** (مناسب کافه‌بازار و مایکت)
   - فایل امضاشده **AAB** (مناسب Google Play)
   را می‌سازد، امضا را با `apksigner verify` بررسی می‌کند، و در بخش **Artifacts** و **Releases** قرار می‌دهد!

---

## مرحله ۴: اتصال تبلیغات بنری (تپسل / ادوری / AdMob)

در فایل `android-native/app/build.gradle.kts` خط مربوط به پلتفرم تبلیغاتی مورد نظرتان را از کامنت خارج کنید:

- **تپسل پلاس (کافه‌بازار / مایکت):** `ir.tapsell.plus:tapsell-plus-sdk-android`
- **ادوری (واسطه هوشمند):** `com.adivery:sdk`
- **Google AdMob (گوگل‌پلی):** `com.google.android.gms:play-services-ads`

و در فایل `core/AdManager.kt` شناسه `App ID` و `Banner Zone ID` خود را قرار دهید.

---

## مرحله ۵: نوتیفیکیشن یادآور

برنامه از **NotificationChannel** استاندارد اندروید ۱۳+ و **WorkManager** برای ارسال خودکار کلمه روزانه و یادآور دورهمی استفاده می‌کند. هیچ سرور پولی لازم ندارد.
