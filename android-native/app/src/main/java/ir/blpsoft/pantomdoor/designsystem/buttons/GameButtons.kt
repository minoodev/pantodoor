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

/**
 * High-contrast 2.5D faceted crystal button palette.
 * Gold ALWAYS uses crisp deep bronze ink (#240C00) for razor readability.
 * Blue/Purple/Success/Danger use crisp white ink.
 */
private fun styleFor(variant: GameButtonVariant): ButtonStyleSpec = when (variant) {
    GameButtonVariant.PRIMARY_GOLD -> ButtonStyleSpec(
        faceTop = Color(0xFFFFE866),
        faceBottom = Color(0xFFC97704),
        lip = Color(0xFF7C3C00),
        border = Color(0xFFFFF7B2),
        content = GameColors.GoldInk
    )
    GameButtonVariant.SECONDARY_BLUE -> ButtonStyleSpec(
        faceTop = Color(0xFF38BDF8),
        faceBottom = Color(0xFF133EA3),
        lip = Color(0xFF0B256B),
        border = Color(0xFFFDE68A),
        content = Color.White
    )
    GameButtonVariant.PURPLE -> ButtonStyleSpec(
        faceTop = Color(0xFFA855F7),
        faceBottom = Color(0xFF43138D),
        lip = Color(0xFF29075E),
        border = Color(0xFFFDE68A),
        content = Color.White
    )
    GameButtonVariant.SUCCESS -> ButtonStyleSpec(
        faceTop = Color(0xFF34D399),
        faceBottom = Color(0xFF047857),
        lip = Color(0xFF064E3B),
        border = Color(0xFFFDE68A),
        content = Color.White
    )
    GameButtonVariant.DANGER -> ButtonStyleSpec(
        faceTop = Color(0xFFF43F5E),
        faceBottom = Color(0xFF881337),
        lip = Color(0xFF55091F),
        border = Color(0xFFFDE68A),
        content = Color.White
    )
    GameButtonVariant.WARNING -> ButtonStyleSpec(
        faceTop = Color(0xFF38BDF8),
        faceBottom = Color(0xFF0369A1),
        lip = Color(0xFF0C4A6E),
        border = Color(0xFFBAE6FD),
        content = Color.White
    )
    GameButtonVariant.GLASS -> ButtonStyleSpec(
        faceTop = Color(0xFF432387),
        faceBottom = Color(0xFF241052),
        lip = Color(0xFF12062E),
        border = Color(0xFFD4A12E),
        content = Color.White
    )
}

@Composable
fun DsGameButton(
    onClick: () -> Unit,
    variant: GameButtonVariant = GameButtonVariant.PRIMARY_GOLD,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    loading: Boolean = false,
    cornerRadius: Dp = 16.dp,
    height: Dp = 52.dp,
    lipHeight: Dp = 4.dp,
    contentPadding: PaddingValues = PaddingValues(horizontal = 14.dp),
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
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(height)
                .align(Alignment.BottomCenter)
                .clip(shape)
                .background(spec.lip.copy(alpha = alpha))
        )
        Box(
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
                .border(2.dp, spec.border.copy(alpha = alpha), shape)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(height * 0.42f)
                    .background(
                        Brush.verticalGradient(
                            listOf(Color.White.copy(alpha = 0.25f * alpha), Color.Transparent)
                        )
                    )
            )
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(height)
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
