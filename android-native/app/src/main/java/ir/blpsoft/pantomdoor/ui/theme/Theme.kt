package ir.blpsoft.pantomdoor.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val CobaltPrimary = Color(0xFF1E3085)
val CobaltBright = Color(0xFF5C7CFA)
val CoralAccent = Color(0xFFE8590C)
val EmeraldOk = Color(0xFF0CA678)
val CrimsonFoul = Color(0xFFE03131)

private val LightPalette = lightColorScheme(
    primary = CobaltPrimary,
    onPrimary = Color.White,
    secondary = CoralAccent,
    onSecondary = Color.White,
    background = Color(0xFFF6F7FB),
    onBackground = Color(0xFF141824),
    surface = Color.White,
    onSurface = Color(0xFF141824),
    surfaceVariant = Color(0xFFEEF1F7),
    onSurfaceVariant = Color(0xFF52607A),
    outlineVariant = Color(0xFFE2E6F0)
)

private val DarkPalette = darkColorScheme(
    primary = CobaltBright,
    onPrimary = Color.White,
    secondary = Color(0xFFFF7B33),
    onSecondary = Color.White,
    background = Color(0xFF0D111A),
    onBackground = Color(0xFFF1F5F9),
    surface = Color(0xFF161B28),
    onSurface = Color(0xFFF1F5F9),
    surfaceVariant = Color(0xFF1F2638),
    onSurfaceVariant = Color(0xFF94A3B8),
    outlineVariant = Color(0xFF283147)
)

@Composable
fun PantomDoorTheme(
    darkTheme: Boolean,
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkPalette else LightPalette,
        content = content
    )
}
