package ir.blpsoft.pantomdoor.designsystem.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AccountBalance
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Build
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Checkroom
import androidx.compose.material.icons.rounded.DirectionsCar
import androidx.compose.material.icons.rounded.Eco
import androidx.compose.material.icons.rounded.FormatQuote
import androidx.compose.material.icons.rounded.LocalFireDepartment
import androidx.compose.material.icons.rounded.Memory
import androidx.compose.material.icons.rounded.MenuBook
import androidx.compose.material.icons.rounded.Movie
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material.icons.rounded.Pets
import androidx.compose.material.icons.rounded.Place
import androidx.compose.material.icons.rounded.Restaurant
import androidx.compose.material.icons.rounded.SportsSoccer
import androidx.compose.material.icons.rounded.Work
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import kotlinx.coroutines.launch
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import ir.blpsoft.pantomdoor.designsystem.buttons.drawHexCrystalButton
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.R
import ir.blpsoft.pantomdoor.data.CategoryMeta
import ir.blpsoft.pantomdoor.designsystem.buttons.GameButtonVariant
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors

private data class DsBadgePalette(
    val top: Color,
    val bottom: Color,
    val lip: Color,
    val border: Color,
    val ink: Color,
    val gloss: Color = Color.White.copy(alpha = 0.28f)
)

private fun badgePaletteFor(variant: GameButtonVariant): DsBadgePalette = when (variant) {
    GameButtonVariant.PRIMARY_GOLD -> DsBadgePalette(Color(0xFFFFE866), Color(0xFFC97704), Color(0xFF7C3C00), Color(0xFFFFF7B2), GameColors.GoldInk)
    GameButtonVariant.SECONDARY_BLUE -> DsBadgePalette(Color(0xFF38BDF8), Color(0xFF133EA3), Color(0xFF0B256B), Color(0xFFFDE68A), Color.White)
    GameButtonVariant.PURPLE -> DsBadgePalette(Color(0xFFA855F7), Color(0xFF43138D), Color(0xFF29075E), Color(0xFFFDE68A), Color.White)
    GameButtonVariant.SUCCESS -> DsBadgePalette(Color(0xFF34D399), Color(0xFF047857), Color(0xFF064E3B), Color(0xFFFDE68A), Color.White)
    GameButtonVariant.DANGER -> DsBadgePalette(Color(0xFFF43F5E), Color(0xFF881337), Color(0xFF55091F), Color(0xFFFDE68A), Color.White)
    GameButtonVariant.WARNING -> DsBadgePalette(Color(0xFF38BDF8), Color(0xFF0369A1), Color(0xFF0C4A6E), Color(0xFFBAE6FD), Color.White)
    GameButtonVariant.GLASS -> DsBadgePalette(Color(0xFF432387), Color(0xFF241052), Color(0xFF12062E), Color(0xFFD4A12E), Color.White, Color.White.copy(alpha = 0.14f))
}

data class CategoryVisual(
    val drawableRes: Int,
    val icon: ImageVector,
    val from: Color,
    val mid: Color,
    val to: Color,
    val ring: Color
)

fun categoryVisualFor(id: String): CategoryVisual = when (id) {
    "general" -> CategoryVisual(R.drawable.cat_general, Icons.Rounded.MenuBook, Color(0xFF60A5FA), Color(0xFF2563EB), Color(0xFF1E3A8A), Color(0xFFBFDBFE))
    "objects" -> CategoryVisual(R.drawable.cat_objects, Icons.Rounded.Build, Color(0xFFFBBF24), Color(0xFFD97706), Color(0xFF78350F), Color(0xFFFDE68A))
    "foods" -> CategoryVisual(R.drawable.cat_foods, Icons.Rounded.Restaurant, Color(0xFFFB7185), Color(0xFFE11D48), Color(0xFF881337), Color(0xFFFECDD3))
    "animals" -> CategoryVisual(R.drawable.cat_animals, Icons.Rounded.Pets, Color(0xFF4ADE80), Color(0xFF16A34A), Color(0xFF14532D), Color(0xFFBBF7D0))
    "jobs" -> CategoryVisual(R.drawable.cat_jobs, Icons.Rounded.Work, Color(0xFF38BDF8), Color(0xFF0284C7), Color(0xFF0C4A6E), Color(0xFFBAE6FD))
    "places" -> CategoryVisual(R.drawable.cat_places, Icons.Rounded.Place, Color(0xFFC084FC), Color(0xFF7C3AED), Color(0xFF3B0764), Color(0xFFE9D5FF))
    "movies" -> CategoryVisual(R.drawable.cat_movies, Icons.Rounded.Movie, Color(0xFFA855F7), Color(0xFF6D28D9), Color(0xFF2E1065), Color(0xFFE9D5FF))
    "celebrities" -> CategoryVisual(R.drawable.cat_celebrities, Icons.Rounded.Person, Color(0xFFF43F5E), Color(0xFFBE123C), Color(0xFF4C0519), Color(0xFFFECDD3))
    "sports" -> CategoryVisual(R.drawable.cat_sports, Icons.Rounded.SportsSoccer, Color(0xFF3B82F6), Color(0xFF1D4ED8), Color(0xFF172554), Color(0xFFBFDBFE))
    "proverbs" -> CategoryVisual(R.drawable.cat_proverbs, Icons.Rounded.FormatQuote, Color(0xFFF59E0B), Color(0xFFB45309), Color(0xFF451A03), Color(0xFFFDE68A))
    "nature" -> CategoryVisual(R.drawable.cat_nature, Icons.Rounded.Eco, Color(0xFF4ADE80), Color(0xFF15803D), Color(0xFF052E16), Color(0xFFBBF7D0))
    "tech" -> CategoryVisual(R.drawable.cat_tech, Icons.Rounded.Memory, Color(0xFF22D3EE), Color(0xFF0891B2), Color(0xFF164E63), Color(0xFFA5F3FC))
    "verbs" -> CategoryVisual(R.drawable.cat_verbs, Icons.Rounded.LocalFireDepartment, Color(0xFFFB923C), Color(0xFFC2410C), Color(0xFF431407), Color(0xFFFED7AA))
    "music" -> CategoryVisual(R.drawable.cat_music, Icons.Rounded.MusicNote, Color(0xFFE879F9), Color(0xFFA21CAF), Color(0xFF4A044E), Color(0xFFF5D0FE))
    "fashion" -> CategoryVisual(R.drawable.cat_fashion, Icons.Rounded.Checkroom, Color(0xFF5EEAD4), Color(0xFF0F766E), Color(0xFF042F2E), Color(0xFF99F6E4))
    "vehicles" -> CategoryVisual(R.drawable.cat_vehicles, Icons.Rounded.DirectionsCar, Color(0xFFFACC15), Color(0xFFCA8A04), Color(0xFF422006), Color(0xFFFEF08A))
    "history" -> CategoryVisual(R.drawable.cat_history, Icons.Rounded.AccountBalance, Color(0xFFD97706), Color(0xFF92400E), Color(0xFF451A03), Color(0xFFFDE68A))
    "combo" -> CategoryVisual(R.drawable.cat_combo, Icons.Rounded.AutoAwesome, Color(0xFFF472B6), Color(0xFF9333EA), Color(0xFF3B0764), Color(0xFFFDE68A))
    else -> CategoryVisual(R.drawable.cat_general, Icons.Rounded.MenuBook, Color(0xFF60A5FA), Color(0xFF2563EB), Color(0xFF1E3A8A), Color(0xFFBFDBFE))
}

/**
 * Exact cropped 2.5D winged gemstone category shield from reference image_a6536b20.png
 */
@Composable
fun DsGlossyCategoryBadge(
    categoryId: String,
    size: Dp = 56.dp,
    active: Boolean = true
) {
    val visual = remember(categoryId) { categoryVisualFor(categoryId) }
    Image(
        painter = painterResource(id = visual.drawableRes),
        contentDescription = categoryId,
        contentScale = ContentScale.Fit,
        modifier = Modifier
            .size(size)
            .alpha(if (active) 1f else 0.55f)
    )
}

/**
 * Clean faceted gemstone category tile — NO word count underneath per user request!
 */
@Composable
fun DsCategoryTile(
    cat: CategoryMeta,
    count: Int = 0, // kept optional for caller compatibility, intentionally not rendered
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val shape = RoundedCornerShape(16.dp)
    val bgBrush = if (selected) {
        Brush.verticalGradient(listOf(Color(0xFF432387), Color(0xFF1D0B44)))
    } else {
        Brush.verticalGradient(listOf(Color(0xCC241052), Color(0xCC160834)))
    }
    Box(
        modifier = modifier
            .clip(shape)
            .background(bgBrush)
            .border(
                width = if (selected) 2.2.dp else 1.2.dp,
                color = if (selected) GameColors.GoldBorder else Color(0x44C084FC),
                shape = shape
            )
            .clickable(onClick = onClick)
            .padding(vertical = 8.dp, horizontal = 4.dp)
    ) {
        if (selected) {
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .size(18.dp)
                    .clip(CircleShape)
                    .background(GameColors.Success)
                    .border(1.2.dp, Color(0xFFFDE68A), CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Rounded.Check,
                    contentDescription = null,
                    tint = Color.White,
                    modifier = Modifier.size(12.dp)
                )
            }
        }
        Column(
            modifier = Modifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            DsGlossyCategoryBadge(categoryId = cat.id, size = 56.dp, active = selected)
            Text(
                text = cat.shortTitle,
                color = Color.White,
                fontWeight = FontWeight.ExtraBold,
                fontSize = 11.5.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                textAlign = TextAlign.Center
            )
        }
    }
}

@Composable
fun DsIconBadgeButton(
    text: String,
    icon: ImageVector,
    variant: GameButtonVariant,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    height: Dp = 54.dp,
    enabled: Boolean = true,
    fontSizeSp: Int = 16,
    mirrorIcon: Boolean = false
) {
    val palette = badgePaletteFor(variant)
    val interaction = remember { MutableInteractionSource() }
    val pressed by interaction.collectIsPressedAsState()
    val scope = rememberCoroutineScope()
    val flash = remember { Animatable(0f) }
    val pulse = remember { Animatable(1f) }
    val pressScale by animateFloatAsState(
        targetValue = if (pressed && enabled) 0.93f else 1f,
        animationSpec = spring(stiffness = Spring.StiffnessHigh),
        label = "badge_btn_press"
    )
    val pressOffset = if (pressed && enabled) 1.5.dp else 0.dp

    Box(
        modifier = modifier
            .height(height)
            .graphicsLayer {
                val s = pressScale * pulse.value
                scaleX = s
                scaleY = s
            }
            .alpha(if (enabled) 1f else 0.48f)
            .clickable(
                interactionSource = interaction,
                indication = null,
                enabled = enabled,
                onClick = {
                    scope.launch {
                        flash.snapTo(0.50f)
                        flash.animateTo(0f, animationSpec = tween(240))
                    }
                    scope.launch {
                        pulse.snapTo(0.91f)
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
                .offset(y = pressOffset)
        ) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                drawHexCrystalButton(
                    faceTop = palette.top,
                    faceMid = Color(
                        red = (palette.top.red * 0.48f + palette.bottom.red * 0.52f),
                        green = (palette.top.green * 0.48f + palette.bottom.green * 0.52f),
                        blue = (palette.top.blue * 0.48f + palette.bottom.blue * 0.52f)
                    ),
                    faceBottom = palette.bottom,
                    innerRim = palette.lip,
                    flashAlpha = if (pressed && enabled) maxOf(flash.value, 0.28f) else flash.value
                )
            }
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(height * 0.56f)
                        .clip(CircleShape)
                        .background(palette.ink.copy(alpha = 0.14f))
                        .border(1.4.dp, palette.ink.copy(alpha = 0.42f), CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = icon,
                        contentDescription = null,
                        tint = palette.ink,
                        modifier = Modifier
                            .size(height * 0.34f)
                            .graphicsLayer { scaleX = if (mirrorIcon) -1f else 1f }
                    )
                }
                Text(
                    text = text,
                    color = palette.ink,
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = fontSizeSp.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.weight(1f)
                )
            }
        }
    }
}
