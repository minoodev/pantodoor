package ir.blpsoft.pantomdoor.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors
import ir.blpsoft.pantomdoor.designsystem.theme.GameTypography

// Theatrical royal-purple & glowing gold game-show stage palette (synced with DesignTokens)
val StageBgTop = Color(0xFF0E0524)
val StageBgMid = Color(0xFF1E0B4A)
val StageBgBottom = GameColors.Background
val StagePanel = GameColors.Card
val StagePanelDeep = GameColors.BackgroundSecondary
val StageBorder = GameColors.PrimaryPurple

val SkyBlue = GameColors.BlueFace
val SkyBlueLip = GameColors.BlueLip
val CobaltPrimary = GameColors.PrimaryPurple
val CobaltLip = GameColors.PrimaryPurpleDark
val CoralAccent = GameColors.Warning
val CoralLip = GameColors.WarningLip
val EmeraldOk = GameColors.Success
val EmeraldLip = GameColors.SuccessLip
val CrimsonFoul = GameColors.Danger
val CrimsonLip = GameColors.DangerLip
val SunnyYellow = GameColors.GoldBright
val SunnyLip = GameColors.GoldLip
val SunnyInk = GameColors.GoldInk
val NeonPink = GameColors.TeamPink
val TableWoodLight = Color(0xFFFFCA7A)
val TableWoodMid = Color(0xFFD97E2A)
val TableWoodDark = Color(0xFF592504)
val TableFeltTop = Color(0xFF8F47B8)
val TableFeltBottom = Color(0xFF240D4A)

private val StageColorScheme = darkColorScheme(
    primary = GameColors.GoldBright,
    onPrimary = GameColors.GoldInk,
    secondary = GameColors.PrimaryPurple,
    onSecondary = Color.White,
    tertiary = GameColors.Success,
    onTertiary = Color.White,
    background = GameColors.Background,
    onBackground = GameColors.TextMain,
    surface = GameColors.Card,
    onSurface = GameColors.TextMain,
    surfaceVariant = GameColors.Surface,
    onSurfaceVariant = GameColors.TextSecondary,
    outlineVariant = Color(0xFF5A3DB8),
    error = GameColors.Danger,
    onError = Color.White
)

@Composable
fun PantomDoorTheme(
    @Suppress("UNUSED_PARAMETER") darkTheme: Boolean = true,
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = StageColorScheme,
        typography = GameTypography,
        content = content
    )
}
