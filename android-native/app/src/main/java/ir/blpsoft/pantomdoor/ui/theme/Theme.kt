package ir.blpsoft.pantomdoor.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

// Theatrical royal-purple & glowing gold game-show stage palette
val StageBgTop = Color(0xFF160A3A)
val StageBgMid = Color(0xFF1F0E4F)
val StageBgBottom = Color(0xFF130830)
val StagePanel = Color(0xFF231156)
val StagePanelDeep = Color(0xFF160A3A)
val StageBorder = Color(0xFF7C5CFF)

val SkyBlue = Color(0xFF1D7BFF)
val SkyBlueLip = Color(0xFF0D3485)
val CobaltPrimary = Color(0xFF7C3AED)
val CobaltLip = Color(0xFF3B0764)
val CoralAccent = Color(0xFFEA6800)
val CoralLip = Color(0xFF9E3E00)
val EmeraldOk = Color(0xFF10C469)
val EmeraldLip = Color(0xFF055930)
val CrimsonFoul = Color(0xFFE11D48)
val CrimsonLip = Color(0xFF6A0B26)
val SunnyYellow = Color(0xFFFFE047)
val SunnyLip = Color(0xFF9E3E00)
val SunnyInk = Color(0xFF361800)
val NeonPink = Color(0xFFF472B6)
val TableWoodLight = Color(0xFFFFCA7A)
val TableWoodMid = Color(0xFFD97E2A)
val TableWoodDark = Color(0xFF592504)
val TableFeltTop = Color(0xFF8F47B8)
val TableFeltBottom = Color(0xFF240D4A)

private val StageColorScheme = darkColorScheme(
    primary = SunnyYellow,
    onPrimary = SunnyInk,
    secondary = CobaltPrimary,
    onSecondary = Color.White,
    tertiary = EmeraldOk,
    onTertiary = Color.White,
    background = StageBgBottom,
    onBackground = Color(0xFFF8F6FF),
    surface = StagePanel,
    onSurface = Color(0xFFF8F6FF),
    surfaceVariant = Color(0xFF1A0D42),
    onSurfaceVariant = Color(0xFFD6C8FF),
    outlineVariant = Color(0xFF5A3DB8),
    error = CrimsonFoul,
    onError = Color.White
)

@Composable
fun PantomDoorTheme(
    @Suppress("UNUSED_PARAMETER") darkTheme: Boolean = true,
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = StageColorScheme,
        content = content
    )
}
