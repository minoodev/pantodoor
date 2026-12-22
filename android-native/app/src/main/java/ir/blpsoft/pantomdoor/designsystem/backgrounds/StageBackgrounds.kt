package ir.blpsoft.pantomdoor.designsystem.backgrounds

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors

enum class StageBackdropStyle {
    MAIN_MENU,
    ROUND_TABLE,
    PANTOMIME_STAGE,
    VICTORY_ARENA
}

/**
 * Cosmic purple diagonal-striped crystalline backdrop (#3C1D7D -> #532398)
 * matching all 4 user-provided reference sheets strictly.
 */
@Composable
fun TheatricalStageBackground(
    style: StageBackdropStyle = StageBackdropStyle.MAIN_MENU,
    modifier: Modifier = Modifier,
    content: @Composable BoxScope.() -> Unit
) {
    Box(modifier = modifier.fillMaxSize()) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height

            val topCol = when (style) {
                StageBackdropStyle.VICTORY_ARENA -> Color(0xFF451E8C)
                StageBackdropStyle.PANTOMIME_STAGE -> Color(0xFF3E1C82)
                StageBackdropStyle.ROUND_TABLE -> Color(0xFF391978)
                StageBackdropStyle.MAIN_MENU -> Color(0xFF3C1D7D)
            }
            val midCol = Color(0xFF532398)
            val botCol = Color(0xFF2B1160)

            drawRect(
                brush = Brush.verticalGradient(listOf(topCol, midCol, botCol))
            )

            // Diagonal cosmic stripes matching reference kit
            val stripeWidth = 46f
            val stripeColor = Color(0x281D0A48)
            val span = w + h
            var offset = -h
            while (offset < span) {
                val p = Path().apply {
                    moveTo(offset, 0f)
                    lineTo(offset + stripeWidth, 0f)
                    lineTo(offset + stripeWidth + h, h)
                    lineTo(offset + h, h)
                    close()
                }
                drawPath(path = p, color = stripeColor)
                offset += stripeWidth * 2f
            }

            // Soft directional jewel rim glow at top center
            val aura = when (style) {
                StageBackdropStyle.VICTORY_ARENA -> GameColors.GoldBright.copy(alpha = 0.24f)
                StageBackdropStyle.PANTOMIME_STAGE -> Color(0x38A855F7)
                else -> Color(0x337C3AED)
            }
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(aura, Color.Transparent),
                    center = Offset(w * 0.5f, h * 0.12f),
                    radius = w * 0.85f
                ),
                center = Offset(w * 0.5f, h * 0.12f),
                radius = w * 0.85f
            )

            // Subtle corner sapphire & magenta crystal ambience
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(Color(0x2238BDF8), Color.Transparent),
                    center = Offset(w * 0.1f, h * 0.9f),
                    radius = w * 0.65f
                ),
                center = Offset(w * 0.1f, h * 0.9f),
                radius = w * 0.65f
            )
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(Color(0x22EC4899), Color.Transparent),
                    center = Offset(w * 0.9f, h * 0.85f),
                    radius = w * 0.6f
                ),
                center = Offset(w * 0.9f, h * 0.85f),
                radius = w * 0.6f
            )
        }
        content()
    }
}
