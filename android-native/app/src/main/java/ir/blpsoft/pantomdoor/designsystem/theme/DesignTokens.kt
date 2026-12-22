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
 * Central Design System Tokens for «دور و پانتومیم».
 * Single source of truth for colors, Vazirmatn typography, team colors, spacing, and radii.
 */
object GameColors {
    // Core stage palette
    val Background = Color(0xFF0B0618)
    val BackgroundSecondary = Color(0xFF140B28)
    val Surface = Color(0xFF201039)
    val Card = Color(0xFF291448)
    val CardElevated = Color(0xFF33195C)

    // Accents
    val PrimaryPurple = Color(0xFF8B35FF)
    val PrimaryPurpleDark = Color(0xFF4C1D95)
    val NeonPurple = Color(0xFFB45CFF)
    val ElectricBlue = Color(0xFF22D3EE)
    val BlueFace = Color(0xFF1D7BFF)
    val BlueLip = Color(0xFF0D3485)
    val Gold = Color(0xFFFFB52E)
    val GoldBright = Color(0xFFFFE047)
    val GoldLip = Color(0xFF9E3E00)
    val GoldInk = Color(0xFF361800)
    val Success = Color(0xFF22C55E)
    val SuccessLip = Color(0xFF14532D)
    val Danger = Color(0xFFF43F5E)
    val DangerLip = Color(0xFF6A0B26)
    val Warning = Color(0xFFF97316)
    val WarningLip = Color(0xFF9A3412)

    // Text
    val TextMain = Color(0xFFFFFFFF)
    val TextSecondary = Color(0xFFB9A9D4)
    val TextMuted = Color(0xFF8A76AD)

    // 5 Official Team Colors (Blue, Purple, Gold, Pink, Green)
    val TeamBlue = Color(0xFF2563EB)
    val TeamPurple = Color(0xFF9333EA)
    val TeamGold = Color(0xFFF59E0B)
    val TeamPink = Color(0xFFEC4899)
    val TeamGreen = Color(0xFF10B981)

    val OfficialTeamPalette = listOf(
        TeamBlue, TeamPurple, TeamGold, TeamPink, TeamGreen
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
    val Lg = 22.dp
    val Xl = 28.dp
    val Pill = 999.dp
}

/**
 * Genuine bundled Persian Vazirmatn font family (no system fallback distortion).
 */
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
