package ir.blpsoft.pantomdoor.designsystem.buttons

import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.LocalContentColor
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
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
    val faceBottom: Color,
    val lip: Color,
    val border: Color,
    val content: Color
)

private fun styleFor(variant: GameButtonVariant): ButtonStyleSpec = when (variant) {
    GameButtonVariant.PRIMARY_GOLD -> ButtonStyleSpec(
        faceTop = Color(0xFFFFE45C),
        faceBottom = Color(0xFFEA7A00),
        lip = Color(0xFF9E3E00),
        border = Color(0xFFFFF4B8),
        content = GameColors.GoldInk
    )
    GameButtonVariant.SECONDARY_BLUE -> ButtonStyleSpec(
        faceTop = Color(0xFF38E4FF),
        faceBottom = Color(0xFF1553C2),
        lip = Color(0xFF0D3485),
        border = Color(0xFF9BEBFF),
        content = Color.White
    )
    GameButtonVariant.PURPLE -> ButtonStyleSpec(
        faceTop = Color(0xFFC084FC),
        faceBottom = Color(0xFF5B21B6),
        lip = Color(0xFF3B0764),
        border = Color(0xFFE9D5FF),
        content = Color.White
    )
    GameButtonVariant.SUCCESS -> ButtonStyleSpec(
        faceTop = Color(0xFF4ADE80),
        faceBottom = Color(0xFF15803D),
        lip = Color(0xFF14532D),
        border = Color(0xFFBBF7D0),
        content = Color.White
    )
    GameButtonVariant.DANGER -> ButtonStyleSpec(
        faceTop = Color(0xFFFB7185),
        faceBottom = Color(0xFFBE123C),
        lip = Color(0xFF6A0B26),
        border = Color(0xFFFECDD3),
        content = Color.White
    )
    GameButtonVariant.WARNING -> ButtonStyleSpec(
        faceTop = Color(0xFFFDBA74),
        faceBottom = Color(0xFFEA580C),
        lip = Color(0xFF9A3412),
        border = Color(0xFFFFEDD5),
        content = Color(0xFF3A1200)
    )
    GameButtonVariant.GLASS -> ButtonStyleSpec(
        faceTop = Color(0xFF3F237C),
        faceBottom = Color(0xFF201039),
        lip = Color(0xFF0B0618),
        border = Color(0x99B45CFF),
        content = Color(0xFFF5EEFF)
    )
}

/**
 * Glossy 3D game-show button with Normal, Pressed, Disabled, and Loading states.
 * Guarantees minimum 48dp touch height.
 */
@Composable
fun DsGameButton(
    onClick: () -> Unit,
    variant: GameButtonVariant = GameButtonVariant.PRIMARY_GOLD,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    loading: Boolean = false,
    cornerRadius: Dp = 18.dp,
    height: Dp = 54.dp,
    lipHeight: Dp = 5.dp,
    contentPadding: PaddingValues = PaddingValues(horizontal = 16.dp),
    content: @Composable RowScope.() -> Unit
) {
    val spec = styleFor(variant)
    val interaction = remember { MutableInteractionSource() }
    val pressed by interaction.collectIsPressedAsState()
    val interactive = enabled && !loading
    val topOffset by animateDpAsState(
        targetValue = if (pressed && interactive) lipHeight - 1.dp else 0.dp,
        label = "ds_btn_offset"
    )
    val scale by animateFloatAsState(
        targetValue = if (pressed && interactive) 0.985f else 1f,
        label = "ds_btn_scale"
    )
    val shape = RoundedCornerShape(cornerRadius)
    val alpha = if (enabled) 1f else 0.45f

    Box(
        modifier = modifier
            .graphicsLayer {
                scaleX = scale
                scaleY = scale
            }
            .height(height + lipHeight)
            .clickable(
                enabled = interactive,
                interactionSource = interaction,
                indication = null,
                onClick = onClick
            )
    ) {
        // 3D solid lower lip
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(height)
                .align(Alignment.BottomCenter)
                .clip(shape)
                .background(spec.lip.copy(alpha = alpha))
        )
        // Glossy gradient face with rim highlight
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(height)
                .offset(y = topOffset)
                .clip(shape)
                .background(
                    Brush.verticalGradient(
                        listOf(spec.faceTop.copy(alpha = alpha), spec.faceBottom.copy(alpha = alpha))
                    )
                )
                .border(1.8.dp, spec.border.copy(alpha = alpha), shape)
                .padding(contentPadding),
            horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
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
        cornerRadius = 14.dp,
        height = size,
        lipHeight = 3.dp,
        contentPadding = PaddingValues(0.dp),
        content = content
    )
}
