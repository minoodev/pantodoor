package ir.blpsoft.pantomdoor.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

// Joyful candy-sky playful game palette inspired by modern kids/party mobile game UI
val SkyBlue = Color(0xFF1F7AE0)
val SkyBlueLip = Color(0xFF1355A3)
val CobaltPrimary = Color(0xFF6D4EF2)
val CobaltLip = Color(0xFF4B30BA)
val CoralAccent = Color(0xFFF25F16)
val CoralLip = Color(0xFFB84209)
val EmeraldOk = Color(0xFF12B066)
val EmeraldLip = Color(0xFF0A7D46)
val CrimsonFoul = Color(0xFFE03A3A)
val CrimsonLip = Color(0xFFA62020)
val SunnyYellow = Color(0xFFFFC929)
val SunnyLip = Color(0xFFBD8300)
val SunnyInk = Color(0xFF3D2600)

private val LightPalette = lightColorScheme(
    primary = SkyBlue,
    onPrimary = Color.White,
    secondary = CoralAccent,
    onSecondary = Color.White,
    background = Color(0xFFEDF6FF),
    onBackground = Color(0xFF162238),
    surface = Color.White,
    onSurface = Color(0xFF162238),
    surfaceVariant = Color(0xFFE6F0FC),
    onSurfaceVariant = Color(0xFF4E6180),
    outlineVariant = Color(0xFFCDE0F7)
)

private val DarkPalette = darkColorScheme(
    primary = Color(0xFF49A6FF),
    onPrimary = Color.White,
    secondary = Color(0xFFFF8A3D),
    onSecondary = Color.White,
    background = Color(0xFF10172A),
    onBackground = Color(0xFFF4F7FF),
    surface = Color(0xFF19233D),
    onSurface = Color(0xFFF4F7FF),
    surfaceVariant = Color(0xFF223052),
    onSurfaceVariant = Color(0xFF9DB0CE),
    outlineVariant = Color(0xFF2C3E66)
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
