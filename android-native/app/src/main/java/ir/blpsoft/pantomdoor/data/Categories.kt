package ir.blpsoft.pantomdoor.data

object Categories {
    val TEAM_COLORS: List<Long> = listOf(
        0xFF3B5BDB,
        0xFFE8590C,
        0xFF0CA678,
        0xFF9C36B5,
        0xFFD9480F,
        0xFF1098AD
    )

    val DEFAULT_TEAM_NAMES = listOf("تیم سپهر", "تیم آفتاب", "تیم فیروزه", "تیم انار", "تیم زاگرس")

    val DEFAULT_PLAYERS = listOf("سارا", "امیر", "نیما", "مهسا", "پارسا", "زهرا", "کیان", "هانیه", "آرش", "نازنین")

    val ALL: List<CategoryMeta> = listOf(
        CategoryMeta("general", "عمومی", "عمومی", 0xFF3B5BDB),
        CategoryMeta("objects", "اشیاء و ابزارها", "اشیاء", 0xFF1098AD),
        CategoryMeta("foods", "غذا و خوراکی", "خوراکی", 0xFFE8590C),
        CategoryMeta("animals", "حیوانات", "حیوانات", 0xFF0CA678),
        CategoryMeta("jobs", "مشاغل و حرفه‌ها", "مشاغل", 0xFF4C6EF5),
        CategoryMeta("places", "اماکن و گردشگری", "اماکن", 0xFF2B8A3E),
        CategoryMeta("movies", "فیلم و سریال", "سینما", 0xFFC2255C),
        CategoryMeta("celebrities", "مشاهیر و چهره‌ها", "مشاهیر", 0xFF7048E8),
        CategoryMeta("sports", "ورزش و بازی", "ورزش", 0xFF099268),
        CategoryMeta("proverbs", "ضرب‌المثل و اصطلاحات", "ضرب‌المثل", 0xFFD9480F),
        CategoryMeta("nature", "طبیعت و فضا", "طبیعت", 0xFF2F9E44),
        CategoryMeta("tech", "تکنولوژی و دیجیتال", "تکنولوژی", 0xFF1971C2),
        CategoryMeta("verbs", "افعال و حرکت‌ها", "حرکت‌ها", 0xFF5C7CFA),
        CategoryMeta("music", "موسیقی و هنر", "موسیقی", 0xFFAE3EC9),
        CategoryMeta("fashion", "لباس و مد", "پوشاک", 0xFFE64980),
        CategoryMeta("vehicles", "وسایل نقلیه", "نقلیه", 0xFF364FC7),
        CategoryMeta("history", "تاریخ و تمدن", "تاریخ", 0xFF9A6700),
        CategoryMeta("combo", "چالش ترکیبی", "چالش بامزه", 0xFFF03E3E)
    )

    val MAP: Map<String, CategoryMeta> = ALL.associateBy { it.id }

    fun difficultyLabel(diff: Int): String = when (diff) {
        1 -> "ساده"
        2 -> "متوسط"
        else -> "سخت"
    }

    fun difficultyPoints(diff: Int): Int = when (diff) {
        1 -> 2
        2 -> 4
        else -> 6
    }

    fun toPersianDigits(input: Int): String = toPersianDigits(input.toString())

    fun toPersianDigits(input: String): String {
        val map = charArrayOf('۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹')
        val sb = StringBuilder(input.length)
        for (ch in input) {
            if (ch in '0'..'9') sb.append(map[ch - '0']) else sb.append(ch)
        }
        return sb.toString()
    }
}
