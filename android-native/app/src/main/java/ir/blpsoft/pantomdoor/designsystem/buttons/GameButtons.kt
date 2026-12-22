package ir.blpsoft.pantomdoor.designsystem.buttons

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.LocalContentColor
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import kotlinx.coroutines.launch
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors

enum class GameButtonVariant {
    PRIMARY_GOLD,
    SECONDARY_BLUE,
    PURPLE,
    SUCCESS,
    DANGER,
    WARNING,
    GLASS
}

private data class ButtonStyleSpec(
    val faceTop: Color,
    val faceMid: Color,
    val faceBottom: Color,
    val innerRim: Color,
    val content: Color
)

/**
 * Hexagonal chamfered gold-beveled faceted crystal gemstone palette
 * matching dlg_confirm.png's emerald "بله" and ruby "خیر" buttons 1:1.
 */
private fun styleFor(variant: GameButtonVariant): ButtonStyleSpec = when (variant) {
    GameButtonVariant.PRIMARY_GOLD -> ButtonStyleSpec(
        faceTop = Color(0xFFFFE96B),
        faceMid = Color(0xFFF5B818),
        faceBottom = Color(0xFFC97704),
        innerRim = Color(0xFF7C3C00),
        content = GameColors.GoldInk
    )
    GameButtonVariant.SECONDARY_BLUE -> ButtonStyleSpec(
        faceTop = Color(0xFF4CC3FF),
        faceMid = Color(0xFF1C6AE6),
        faceBottom = Color(0xFF103A9D),
        innerRim = Color(0xFF0B256B),
        content = Color.White
    )
    GameButtonVariant.PURPLE -> ButtonStyleSpec(
        faceTop = Color(0xFFC06BFF),
        faceMid = Color(0xFF7B2BE0),
        faceBottom = Color(0xFF43138D),
        innerRim = Color(0xFF29075E),
        content = Color.White
    )
    GameButtonVariant.SUCCESS -> ButtonStyleSpec(
        faceTop = Color(0xFF49E486),
        faceMid = Color(0xFF12B854),
        faceBottom = Color(0xFF057838),
        innerRim = Color(0xFF044620),
        content = Color.White
    )
    GameButtonVariant.DANGER -> ButtonStyleSpec(
        faceTop = Color(0xFFFF5A6B),
        faceMid = Color(0xFFDC2238),
        faceBottom = Color(0xFF920D22),
        innerRim = Color(0xFF580616),
        content = Color.White
    )
    GameButtonVariant.WARNING -> ButtonStyleSpec(
        faceTop = Color(0xFF38BDF8),
        faceMid = Color(0xFF0284C7),
        faceBottom = Color(0xFF0369A1),
        innerRim = Color(0xFF0C4A6E),
        content = Color.White
    )
    GameButtonVariant.GLASS -> ButtonStyleSpec(
        faceTop = Color(0xFF4A2796),
        faceMid = Color(0xFF2A1260),
        faceBottom = Color(0xFF1D0B44),
        innerRim = Color(0xFF12062E),
        content = Color.White
    )
}

internal fun DrawScope.hexCrystalPath(inset: Float, chamfer: Float): Path {
    val w = size.width
    val h = size.height
    val c = chamfer.coerceAtMost((w - inset * 2f) * 0.25f)
    return Path().apply {
        moveTo(inset + c, inset)
        lineTo(w - inset - c, inset)
        lineTo(w - inset, h / 2f)
        lineTo(w - inset - c, h - inset)
        lineTo(inset + c, h - inset)
        lineTo(inset, h / 2f)
        close()
    }
}

internal fun DrawScope.drawHexCrystalButton(
    faceTop: Color,
    faceMid: Color,
    faceBottom: Color,
    innerRim: Color,
    alpha: Float = 1f,
    flashAlpha: Float = 0f
) {
    val compact = size.height < 46.dp.toPx()
    val chamfer = (size.height * (if (compact) 0.21f else 0.25f)).coerceAtMost(14.dp.toPx())
    val bezel = (if (compact) 2.5.dp else 3.4.dp).toPx()

    // 1. Dark bronze outer hairline
    val outerPath = hexCrystalPath(0f, chamfer)
    drawPath(outerPath, Color(0xFF4E2605).copy(alpha = alpha))

    // 2. Thick beveled metallic gold hexagonal frame
    val goldPath = hexCrystalPath(1.1.dp.toPx(), chamfer - 0.7.dp.toPx())
    drawPath(
        goldPath,
        Brush.verticalGradient(
            listOf(
                Color(0xFFFFF5BA).copy(alpha = alpha),
                Color(0xFFE8AB34).copy(alpha = alpha),
                Color(0xFFB47118).copy(alpha = alpha),
                Color(0xFF7C4408).copy(alpha = alpha)
            )
        )
    )

    // 3. Saturated inner faceted gemstone fill
    val gemPath = hexCrystalPath(bezel, (chamfer - bezel * 0.65f).coerceAtLeast(3.5.dp.toPx()))
    drawPath(
        gemPath,
        Brush.verticalGradient(
            listOf(
                faceTop.copy(alpha = alpha),
                faceMid.copy(alpha = alpha),
                faceBottom.copy(alpha = alpha)
            )
        )
    )

    // 4. Inner dark facet groove stroke
    drawPath(gemPath, innerRim.copy(alpha = 0.55f * alpha), style = Stroke(width = 1.dp.toPx()))

    // 5. Crisp upper crystal gloss facet band
    val w = size.width
    val h = size.height
    val ci = (chamfer - bezel * 0.65f).coerceAtLeast(3.5.dp.toPx())
    val glossPath = Path().apply {
        moveTo(bezel + ci, bezel + 0.7.dp.toPx())
        lineTo(w - bezel - ci, bezel + 0.7.dp.toPx())
        lineTo(w - bezel - ci * 0.25f, h * 0.48f)
        lineTo(bezel + ci * 0.25f, h * 0.48f)
        close()
    }
    drawPath(
        glossPath,
        Brush.verticalGradient(
            listOf(Color.White.copy(alpha = 0.36f * alpha), Color.White.copy(alpha = 0.04f * alpha))
        )
    )

    // 6. Instant luminous crystal flash overlay on every tap (visible even on quick clicks!)
    if (flashAlpha > 0.005f) {
        drawPath(gemPath, Color.White.copy(alpha = flashAlpha.coerceIn(0f, 0.55f)))
        drawPath(goldPath, Color(0xFFFFF59D).copy(alpha = (flashAlpha * 0.8f).coerceIn(0f, 0.5f)), style = Stroke(width = 2.dp.toPx()))
    }
}

@Composable
fun DsGameButton(
    onClick: () -> Unit,
    variant: GameButtonVariant = GameButtonVariant.PRIMARY_GOLD,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    loading: Boolean = false,
    cornerRadius: Dp = 16.dp, // kept for caller compatibility
    height: Dp = 52.dp,
    lipHeight: Dp = 4.dp,     // kept for caller compatibility
    contentPadding: PaddingValues = PaddingValues(horizontal = 10.dp),
    content: @Composable RowScope.() -> Unit
) {
    val spec = styleFor(variant)
    val interaction = remember { MutableInteractionSource() }
    val pressed by interaction.collectIsPressedAsState()
    val interactive = enabled && !loading
    val scope = rememberCoroutineScope()
    val flash = remember { Animatable(0f) }
    val pulse = remember { Animatable(1f) }
    val pressScale by animateFloatAsState(
        targetValue = if (pressed && interactive) 0.94f else 1f,
        animationSpec = spring(stiffness = Spring.StiffnessHigh),
        label = "ds_btn_scale"
    )
    val alpha = if (enabled) 1f else 0.48f

    Box(
        modifier = modifier
            .graphicsLayer {
                val s = pressScale * pulse.value
                scaleX = s
                scaleY = s
            }
            .height(height)
            .clickable(
                enabled = interactive,
                interactionSource = interaction,
                indication = null,
                onClick = {
                    scope.launch {
                        flash.snapTo(0.48f)
                        flash.animateTo(0f, animationSpec = tween(240))
                    }
                    scope.launch {
                        pulse.snapTo(0.92f)
                        pulse.animateTo(1f, animationSpec = spring(dampingRatio = Spring.DampingRatioMediumBouncy, stiffness = Spring.StiffnessMedium))
                    }
                    onClick()
                }
            )
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(height)
                .offset(y = if (pressed && interactive) 1.5.dp else 0.dp)
        ) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                drawHexCrystalButton(
                    faceTop = spec.faceTop,
                    faceMid = spec.faceMid,
                    faceBottom = spec.faceBottom,
                    innerRim = spec.innerRim,
                    alpha = alpha,
                    flashAlpha = if (pressed && interactive) maxOf(flash.value, 0.28f) else flash.value
                )
            }
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(height)
                    .padding(contentPadding),
                horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
                verticalAlignment = Alignment.CenterVertically
            ) {
                CompositionLocalProvider(LocalContentColor provides spec.content) {
                    if (loading) {
                        CircularProgressIndicator(
                            color = spec.content,
                            strokeWidth = 2.5.dp,
                            modifier = Modifier.size(20.dp)
                        )
                    } else {
                        content()
                    }
                }
            }
        }
    }
}

@Composable
fun DsIconButton(
    onClick: () -> Unit,
    variant: GameButtonVariant = GameButtonVariant.GLASS,
    modifier: Modifier = Modifier,
    size: Dp = 44.dp,
    enabled: Boolean = true,
    content: @Composable RowScope.() -> Unit
) {
    DsGameButton(
        onClick = onClick,
        variant = variant,
        modifier = modifier,
        enabled = enabled,
        height = size,
        contentPadding = PaddingValues(0.dp),
        content = content
    )
}
