package ir.blpsoft.pantomdoor.designsystem.backgrounds

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import ir.blpsoft.pantomdoor.R

enum class StageBackdropStyle {
    MAIN_MENU,
    ROUND_TABLE,
    PANTOMIME_STAGE,
    VICTORY_ARENA
}

/**
 * Exact cosmic purple crystalline grid backdrop sliced from user-provided backgrounds_6b63cfb7.jpeg
 */
@Composable
fun TheatricalStageBackground(
    style: StageBackdropStyle = StageBackdropStyle.MAIN_MENU,
    modifier: Modifier = Modifier,
    content: @Composable BoxScope.() -> Unit
) {
    Box(modifier = modifier.fillMaxSize()) {
        Image(
            painter = painterResource(id = R.drawable.bg_cosmic_grid),
            contentDescription = null,
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize()
        )
        // Subtle tint variation per stage for depth without hiding the artwork
        val tintTop = when (style) {
            StageBackdropStyle.VICTORY_ARENA -> Color(0x28FACC15)
            StageBackdropStyle.PANTOMIME_STAGE -> Color(0x22A855F7)
            StageBackdropStyle.ROUND_TABLE -> Color(0x220EA5E9)
            StageBackdropStyle.MAIN_MENU -> Color(0x147C3AED)
        }
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Brush.verticalGradient(listOf(tintTop, Color.Transparent, Color(0x44160736))))
        )
        content()
    }
}
