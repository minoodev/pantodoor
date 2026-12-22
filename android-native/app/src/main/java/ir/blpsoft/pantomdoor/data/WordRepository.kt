package ir.blpsoft.pantomdoor.data

import android.content.Context
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.util.Calendar
import kotlin.random.Random

class WordRepository(private val context: Context) {
    private val json = Json { ignoreUnknownKeys = true }
    private val prefs = context.getSharedPreferences("pantom_door_words", Context.MODE_PRIVATE)

    @Volatile
    private var cachedBuiltIn: List<WordEntry>? = null

    fun getBuiltInWords(): List<WordEntry> {
        cachedBuiltIn?.let { return it }
        return synchronized(this) {
            cachedBuiltIn?.let { return@synchronized it }
            val parsed = try {
                val raw = context.assets.open("words.json").bufferedReader(Charsets.UTF_8).use {
                    it.readText()
                }
                json.decodeFromString<List<WordEntry>>(raw)
            } catch (e: Exception) {
                listOf(
                    WordEntry("fb_1", "قورمه‌سبزی", "foods", 1, listOf("سبزی", "لوبیا")),
                    WordEntry("fb_2", "تخت‌جمشید", "places", 1, listOf("شیراز", "ستون")),
                    WordEntry("fb_3", "یوزپلنگ", "animals", 2, listOf("سریع", "ایران"))
                )
            }
            cachedBuiltIn = parsed
            parsed
        }
    }

    fun getCustomWords(): List<WordEntry> {
        val raw = prefs.getString(KEY_CUSTOM, null) ?: return emptyList()
        return try {
            json.decodeFromString<List<WordEntry>>(raw)
        } catch (_: Exception) {
            emptyList()
        }
    }

    fun addCustomWord(text: String, category: String, difficulty: Int, forbidden: List<String>): WordEntry {
        val entry = WordEntry(
            id = "custom_${System.currentTimeMillis()}_${Random.nextInt(1000, 9999)}",
            text = text.trim(),
            category = category,
            difficulty = difficulty,
            forbidden = forbidden.filter { it.isNotBlank() },
            isCustom = true
        )
        val updated = listOf(entry) + getCustomWords()
        prefs.edit().putString(KEY_CUSTOM, json.encodeToString(updated)).apply()
        return entry
    }

    fun deleteCustomWord(id: String) {
        val updated = getCustomWords().filterNot { it.id == id }
        prefs.edit().putString(KEY_CUSTOM, json.encodeToString(updated)).apply()
    }

    fun getAllWords(): List<WordEntry> = getCustomWords() + getBuiltInWords()

    fun countPersianWords(text: String): Int {
        val cleaned = text.trim().replace(Regex("\\s+"), " ")
        if (cleaned.isEmpty()) return 0
        return cleaned.split(" ").count { it.isNotBlank() }
    }

    fun matchesWordLengthTier(text: String, tier: String): Boolean {
        val n = countPersianWords(text)
        return when (tier) {
            "single" -> n == 1
            "double" -> n == 2
            "multi" -> n >= 3
            else -> true
        }
    }

    fun getCategoryCounts(): Map<String, Int> {
        val counts = mutableMapOf<String, Int>()
        for (w in getAllWords()) {
            counts[w.category] = (counts[w.category] ?: 0) + 1
        }
        return counts
    }

    fun getCategoryCountsByTier(tier: String?): Map<String, Int> {
        if (tier.isNullOrBlank()) return getCategoryCounts()
        val counts = mutableMapOf<String, Int>()
        for (w in getAllWords()) {
            if (matchesWordLengthTier(w.text, tier)) {
                counts[w.category] = (counts[w.category] ?: 0) + 1
            }
        }
        return counts
    }

    fun getSeenIds(): Set<String> {
        return prefs.getStringSet(KEY_SEEN, emptySet())?.toSet() ?: emptySet()
    }

    fun markSeen(id: String) {
        val next = getSeenIds().toMutableSet()
        next.add(id)
        prefs.edit().putStringSet(KEY_SEEN, next).apply()
    }

    fun resetSeen() {
        prefs.edit().remove(KEY_SEEN).apply()
    }

    fun getDailyWord(): WordEntry {
        val core = getBuiltInWords().filter { it.id.startsWith("c_") }.ifEmpty { getBuiltInWords() }
        val cal = Calendar.getInstance()
        val seed = cal.get(Calendar.YEAR) * 1000 + cal.get(Calendar.DAY_OF_YEAR)
        return core[seed % core.size]
    }

    fun drawRandomWord(
        categories: Set<String>,
        difficulties: Set<Int>,
        avoidRepeats: Boolean,
        excludeIds: Set<String> = emptySet(),
        wordLengthTier: String? = null
    ): WordEntry {
        val all = getAllWords()
        val seen = if (avoidRepeats) getSeenIds() else emptySet()

        fun matches(w: WordEntry, allowSeen: Boolean, requireTier: Boolean, requireCat: Boolean): Boolean {
            return (!requireCat || categories.isEmpty() || w.category in categories) &&
                (difficulties.isEmpty() || w.difficulty in difficulties) &&
                (!requireTier || wordLengthTier.isNullOrBlank() || matchesWordLengthTier(w.text, wordLengthTier)) &&
                w.id !in excludeIds &&
                (allowSeen || w.id !in seen)
        }

        var pool = all.filter { matches(it, allowSeen = false, requireTier = true, requireCat = true) }
        if (pool.isEmpty()) {
            pool = all.filter { matches(it, allowSeen = true, requireTier = true, requireCat = true) }
        }
        if (pool.isEmpty() && !wordLengthTier.isNullOrBlank()) {
            pool = all.filter { matches(it, allowSeen = true, requireTier = true, requireCat = false) }
        }
        if (pool.isEmpty()) {
            pool = all.filter { matches(it, allowSeen = true, requireTier = false, requireCat = true) }
        }
        if (pool.isEmpty()) pool = all

        // Balance classic curated & expanded words (65%) with hilarious scenario combos (35%)
        if (Random.nextFloat() < 0.65f) {
            val core = pool.filter { it.isCustom || it.id.startsWith("c_") || it.id.startsWith("ex_") }
            if (core.isNotEmpty()) pool = core
        }

        return pool[Random.nextInt(pool.size)]
    }

    fun drawThreeCards(
        categories: Set<String>,
        avoidRepeats: Boolean,
        excludeIds: Set<String>
    ): List<WordEntry> {
        val used = excludeIds.toMutableSet()
        return listOf(1, 2, 3).map { diff ->
            val card = drawRandomWord(categories, setOf(diff), avoidRepeats, used)
            used.add(card.id)
            card
        }
    }

    companion object {
        private const val KEY_CUSTOM = "custom_words_json"
        private const val KEY_SEEN = "seen_word_ids"
    }
}
