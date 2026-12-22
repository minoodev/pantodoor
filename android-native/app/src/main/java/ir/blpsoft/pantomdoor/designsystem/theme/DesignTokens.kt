package ir.blpsoft.pantomdoor.designsystem.theme

import androidx.compose.material3.Typography
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.R

/**
 * 2.5D Faceted Crystal & Gemstone Design System Tokens for «دور و پانتومیم».
 * Deep cosmic purple #3C1D7D -> #532398, faceted gold bevels, jewel accents.
 */
object GameColors {
    // Core cosmic purple & indigo palette
    val Background = Color(0xFF3C1D7D)
    val BackgroundSecondary = Color(0xFF532398)
    val Surface = Color(0xFF28115B)
    val Card = Color(0xFF351870)
    val CardElevated = Color(0xFF45208A)

    // Faceted gemstone accents
    val PrimaryPurple = Color(0xFF7C3AED)
    val PrimaryPurpleDark = Color(0xFF43138D)
    val NeonPurple = Color(0xFFC084FC)
    val ElectricBlue = Color(0xFF38BDF8)
    val BlueFace = Color(0xFF1D68E6)
    val BlueLip = Color(0xFF0B256B)
    val Gold = Color(0xFFF5B818)
    val GoldBright = Color(0xFFFFE866)
    val GoldBorder = Color(0xFFFACC15)
    val GoldLip = Color(0xFF7C3C00)
    val GoldInk = Color(0xFF240C00) // Deep bronze ink for razor readability on gold!
    val Success = Color(0xFF10B981)
    val SuccessLip = Color(0xFF064E3B)
    val Danger = Color(0xFFC81E45)
    val DangerLip = Color(0xFF55091F)
    val Warning = Color(0xFF0284C7)
    val WarningLip = Color(0xFF0C4A6E)

    // Text
    val TextMain = Color(0xFFFFFFFF)
    val TextSecondary = Color(0xFFE9D5FF)
    val TextMuted = Color(0xFFC4B5FD)

    // 5 Official Team Colors (Blue, Pink, Gold, Purple, Green)
    val TeamBlue = Color(0xFF1D68E6)
    val TeamPink = Color(0xFFDB2777)
    val TeamGold = Color(0xFFD97706)
    val TeamPurple = Color(0xFF7C3AED)
    val TeamGreen = Color(0xFF059669)

    val OfficialTeamPalette = listOf(
        TeamBlue, TeamPink, TeamGold, TeamPurple, TeamGreen
    )
}

object GameSpacing {
    val Xs = 4.dp
    val Sm = 8.dp
    val Md = 12.dp
    val Lg = 16.dp
    val Xl = 22.dp
    val TouchMin = 48.dp
}

object GameRadius {
    val Sm = 12.dp
    val Md = 16.dp
    val Lg = 20.dp
    val Xl = 26.dp
    val Pill = 999.dp
}

val VazirmatnFontFamily = FontFamily(
    Font(R.font.vazirmatn_regular, FontWeight.Normal),
    Font(R.font.vazirmatn_regular, FontWeight.Medium),
    Font(R.font.vazirmatn_bold, FontWeight.SemiBold),
    Font(R.font.vazirmatn_bold, FontWeight.Bold),
    Font(R.font.vazirmatn_extrabold, FontWeight.ExtraBold),
    Font(R.font.vazirmatn_extrabold, FontWeight.Black)
)

val GameTypography = Typography(
    displayLarge = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 36.sp,
        lineHeight = 46.sp,
        color = GameColors.TextMain
    ),
    headlineMedium = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 24.sp,
        lineHeight = 32.sp,
        color = GameColors.TextMain
    ),
    headlineSmall = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 20.sp,
        lineHeight = 28.sp,
        color = GameColors.TextMain
    ),
    titleLarge = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 18.sp,
        lineHeight = 26.sp,
        color = GameColors.TextMain
    ),
    titleMedium = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 16.sp,
        lineHeight = 24.sp,
        color = GameColors.TextMain
    ),
    bodyLarge = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 15.sp,
        lineHeight = 24.sp,
        color = GameColors.TextMain
    ),
    bodyMedium = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 22.sp,
        color = GameColors.TextSecondary
    ),
    bodySmall = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 12.sp,
        lineHeight = 19.sp,
        color = GameColors.TextSecondary
    ),
    labelLarge = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        color = GameColors.TextMain
    ),
    labelMedium = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 12.sp,
        lineHeight = 17.sp,
        color = GameColors.TextSecondary
    ),
    labelSmall = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 10.5.sp,
        lineHeight = 15.sp,
        color = GameColors.TextSecondary
    )
)
