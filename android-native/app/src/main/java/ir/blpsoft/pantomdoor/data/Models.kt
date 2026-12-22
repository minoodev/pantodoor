package ir.blpsoft.pantomdoor.data

import kotlinx.serialization.Serializable

enum class GameMode {
    PANTOMIME,
    DOWR,
    COMBO
}

enum class DowrSubMode(val titleFa: String, val subtitleFa: String) {
    CLASSIC_TEAMS(
        "دُور کلاسیک (میز زنده)",
        "تایمر یکسره با آهنگ هیجانی، فقط دو دکمه «صحیح» (پاس خودکار) و «کلمه بعدی (-۱)» با جریمه پایان زمان!"
    ),
    DOWR_PLUS(
        "دُور پلاس (زمان اختصاصی تیم)",
        "کل زمان انتخابی (۰۱:۳۰ تا ۰۲:۳۰) برای یک تیم؛ کلمه بعدی ۱- امتیاز دارد"
    )
}

enum class AdNetworkId(val titleFa: String, val descFa: String) {
    TAPSELL("تپسل پلاس", "محبوب‌ترین پلتفرم تبلیغات بنری و همسان برای کافه‌بازار و مایکت"),
    ADIVERY("ادوری", "واسطه هوشمند تبلیغات بنری با پشتیبانی از بازار و گوگل‌پلی"),
    ADMOB("Google AdMob", "شبکه رسمی گوگل برای انتشار روی Google Play"),
    BAZAAR("کافه‌بازار / مایکت", "جایگاه بنری اختصاصی و سازگار با مارکت‌های ایرانی")
}

enum class RoundResult {
    CORRECT, SKIP, FOUL, TIMEOUT, BOMB_PENALTY
}

@Serializable
data class WordEntry(
    val id: String,
    val text: String,
    val category: String,
    val difficulty: Int = 1,
    val forbidden: List<String> = emptyList(),
    val isCustom: Boolean = false
)

data class CategoryMeta(
    val id: String,
    val title: String,
    val shortTitle: String,
    val accentHex: Long
)

data class Team(
    val id: String,
    val name: String,
    val colorHex: Long,
    val members: List<String> = emptyList(),
    val score: Int = 0,
    val correctCount: Int = 0,
    val skipCount: Int = 0,
    val foulCount: Int = 0,
    val bombPenaltyCount: Int = 0,
    val totalTimeUsedSec: Int = 0,
    val roundsPlayed: Int = 0
)

data class RoundLog(
    val id: String,
    val roundNumber: Int,
    val teamId: String,
    val teamName: String,
    val speakerName: String? = null,
    val word: String,
    val category: String,
    val difficulty: Int,
    val result: RoundResult,
    val pointsDelta: Int,
    val timeUsedSec: Int
)

data class GameConfig(
    val mode: GameMode,
    val dowrSubMode: DowrSubMode = DowrSubMode.CLASSIC_TEAMS,
    val rounds: Int = 3,
    val turnDurationSec: Int = 120,
    val selectedCategories: Set<String> = emptySet(),
    val difficulties: Set<Int> = setOf(1, 2, 3),
    val wordLengthTier: String? = null, // "single", "double", "multi" for Dowr
    val speedRound: Boolean = false,
    val foulPenalty: Int = 10, // Used in Pantomime only
    val endTimerPenalty: Int = 5, // Dowr end-of-timer penalty: -2, -5, or -10 (default -5)
    val correctPoints: Int = 10, // Points awarded per correct guess in Dowr
    val maxSkipsPerTurn: Int = 3,
    val threeCardChoice: Boolean = true,
    val showForbiddenWords: Boolean = true,
    val avoidRepeats: Boolean = true,
    val soundEnabled: Boolean = true,
    val musicEnabled: Boolean = true,
    val vibrateEnabled: Boolean = true,
    val tableSkin: String = "CLASSIC_WOOD"
)

@Serializable
data class TeamSnapshot(
    val name: String,
    val colorHex: Long,
    val score: Int,
    val correctCount: Int,
    val totalTimeUsedSec: Int
)

@Serializable
data class GameHistoryRecord(
    val id: String,
    val timestampMs: Long,
    val mode: String,
    val winnerName: String,
    val teams: List<TeamSnapshot>,
    val totalWordsPlayed: Int
)

@Serializable
data class NotificationSettings(
    val enabled: Boolean = false,
    val dailyWordEnabled: Boolean = true,
    val weekendPartyEnabled: Boolean = true,
    val reminderHour: Int = 21,
    val reminderMinute: Int = 0
)

@Serializable
data class AdSettings(
    val bannersEnabled: Boolean = true,
    val activeNetwork: String = AdNetworkId.TAPSELL.name,
    val testMode: Boolean = true,
    val appIds: Map<String, String> = emptyMap(),
    val unitIds: Map<String, String> = emptyMap()
)

@Serializable
data class AppSettings(
    val darkMode: Boolean = true,
    val soundEnabled: Boolean = true,
    val vibrateEnabled: Boolean = true,
    val avoidRepeats: Boolean = true,
    val notifications: NotificationSettings = NotificationSettings(),
    val ads: AdSettings = AdSettings()
)
