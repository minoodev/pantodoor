package ir.blpsoft.pantomdoor.designsystem.components

import androidx.annotation.DrawableRes
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import ir.blpsoft.pantomdoor.R

enum class JewelFrameTone {
    BLUE, PURPLE, GREEN, GOLD, RUBY
}

private data class JewelPalette(
    val outer: List<Color>,
    val inner: List<Color>,
    val rail: Color,
    val gem: List<Color>,
    val gemBorder: Color,
    @DrawableRes val frameRes: Int
)

private fun paletteFor(tone: JewelFrameTone): JewelPalette = when (tone) {
    JewelFrameTone.BLUE -> JewelPalette(
        outer = listOf(Color(0xFF7DD3FC), Color(0xFF1D68E6), Color(0xFF0F2C7A)),
        inner = listOf(Color(0xFF2A1B66), Color(0xFF1B124A), Color(0xFF120B36)),
        rail = Color(0xCC38BDF8),
        gem = listOf(Color(0xFFE0F2FE), Color(0xFF38BDF8), Color(0xFF1D4ED8)),
        gemBorder = Color(0xFFFDE68A),
        frameRes = R.drawable.ui_frame_blue
    )
    JewelFrameTone.PURPLE -> JewelPalette(
        outer = listOf(Color(0xFFE9D5FF), Color(0xFF9333EA), Color(0xFF4C1D95)),
        inner = listOf(Color(0xFF3B176F), Color(0xFF261052), Color(0xFF170936)),
        rail = Color(0xD8C084FC),
        gem = listOf(Color(0xFFF3E8FF), Color(0xFFE879F9), Color(0xFF7E22CE)),
        gemBorder = Color(0xFFFDE68A),
        frameRes = R.drawable.ui_frame_purple
    )
    JewelFrameTone.GREEN -> JewelPalette(
        outer = listOf(Color(0xFFA7F3D0), Color(0xFF10B981), Color(0xFF065F46)),
        inner = listOf(Color(0xFF164044), Color(0xFF112A3E), Color(0xFF0B1C2F)),
        rail = Color(0xCC34D399),
        gem = listOf(Color(0xFFECFDF5), Color(0xFF34D399), Color(0xFF047857)),
        gemBorder = Color(0xFFFDE68A),
        frameRes = R.drawable.ui_frame_green
    )
    JewelFrameTone.GOLD -> JewelPalette(
        outer = listOf(Color(0xFFFFF7B2), Color(0xFFF5B818), Color(0xFF9A5B06)),
        inner = listOf(Color(0xFF422078), Color(0xFF291254), Color(0xFF180A38)),
        rail = Color(0xE6FACC15),
        gem = listOf(Color(0xFFFFFBEB), Color(0xFFFACC15), Color(0xFFB45309)),
        gemBorder = Color(0xFFFFF7B2),
        frameRes = R.drawable.ui_frame_gold
    )
    JewelFrameTone.RUBY -> JewelPalette(
        outer = listOf(Color(0xFFFDA4AF), Color(0xFFE11D48), Color(0xFF881337)),
        inner = listOf(Color(0xFF6D0B28), Color(0xFF48071B), Color(0xFF2B0411)),
        rail = Color(0xD8FB7185),
        gem = listOf(Color(0xFFFFE4E6), Color(0xFFF43F5E), Color(0xFF9F1239)),
        gemBorder = Color(0xFFFDE68A),
        frameRes = R.drawable.ui_frame_purple
    )
}

/**
 * Distortion-free crystal frame matching border_9a0b24c2.png for wide panels & dialogs.
 */
@Composable
fun DsJewelFrame(
    modifier: Modifier = Modifier,
    tone: JewelFrameTone = JewelFrameTone.GOLD,
    contentPadding: PaddingValues = PaddingValues(16.dp),
    content: @Composable BoxScope.() -> Unit
) {
    val p = remember(tone) { paletteFor(tone) }
    Box(modifier = modifier) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(20.dp))
                .background(Brush.linearGradient(p.outer))
                .padding(3.dp)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(17.dp))
                    .background(Brush.verticalGradient(p.inner))
                    .border(1.2.dp, p.rail, RoundedCornerShape(17.dp))
                    .padding(contentPadding),
                content = content
            )
        }
        // Top & bottom center diamond gems (unstretched!)
        GemPin(p, Modifier.align(Alignment.TopCenter).offset(y = (-5).dp), 12.dp)
        GemPin(p, Modifier.align(Alignment.BottomCenter).offset(y = 5.dp), 12.dp)
        // Corner diamond pins
        GemPin(p, Modifier.align(Alignment.TopStart).offset(x = (-3).dp, y = (-3).dp), 10.dp)
        GemPin(p, Modifier.align(Alignment.TopEnd).offset(x = 3.dp, y = (-3).dp), 10.dp)
        GemPin(p, Modifier.align(Alignment.BottomStart).offset(x = (-3).dp, y = 3.dp), 10.dp)
        GemPin(p, Modifier.align(Alignment.BottomEnd).offset(x = 3.dp, y = 3.dp), 10.dp)
    }
}

@Composable
private fun GemPin(p: JewelPalette, modifier: Modifier, size: Dp) {
    Box(
        modifier = modifier
            .size(size)
            .rotate(45f)
            .background(Brush.linearGradient(p.gem))
            .border(1.5.dp, p.gemBorder)
    )
}

/**
 * Exact portrait gemstone card overlaying user's sliced ui_frame_{blue,purple,green,gold}.png.
 */
@Composable
fun DsPortraitJewelCard(
    modifier: Modifier = Modifier,
    tone: JewelFrameTone = JewelFrameTone.BLUE,
    content: @Composable BoxScope.() -> Unit
) {
    val p = remember(tone) { paletteFor(tone) }
    Box(modifier = modifier) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 13.dp, vertical = 14.dp)
                .clip(RoundedCornerShape(14.dp))
                .background(Brush.verticalGradient(p.inner))
                .padding(horizontal = 6.dp, vertical = 8.dp),
            content = content
        )
        Image(
            painter = painterResource(id = p.frameRes),
            contentDescription = null,
            contentScale = ContentScale.FillBounds,
            modifier = Modifier.matchParentSize()
        )
    }
}

/**
 * Exact faceted crystal button PNG sliced directly from user's buttons_6fed5d82.png.
 */
@Composable
fun DsSpriteButton(
    @DrawableRes drawableRes: Int,
    contentDescription: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    height: Dp = 56.dp,
    enabled: Boolean = true,
    contentScale: ContentScale = ContentScale.Fit
) {
    val interaction = remember { MutableInteractionSource() }
    val pressed by interaction.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (pressed && enabled) 0.94f else 1f,
        animationSpec = spring(stiffness = Spring.StiffnessHigh),
        label = "sprite_btn_scale"
    )
    Image(
        painter = painterResource(id = drawableRes),
        contentDescription = contentDescription,
        contentScale = contentScale,
        modifier = modifier
            .height(height)
            .graphicsLayer {
                scaleX = scale
                scaleY = scale
                alpha = if (enabled) 1f else 0.48f
            }
            .clickable(
                interactionSource = interaction,
                indication = null,
                enabled = enabled,
                onClick = onClick
            )
    )
}
