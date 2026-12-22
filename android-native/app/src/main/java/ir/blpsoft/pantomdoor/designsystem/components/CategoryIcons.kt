package ir.blpsoft.pantomdoor.designsystem.components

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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.data.Categories
import ir.blpsoft.pantomdoor.data.CategoryMeta
import ir.blpsoft.pantomdoor.designsystem.buttons.GameButtonVariant
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors

private data class DsBadgePalette(
    val top: Color,
    val bottom: Color,
    val lip: Color,
    val border: Color,
    val ink: Color,
    val gloss: Color = Color.White.copy(alpha = 0.35f)
)

private fun badgePaletteFor(variant: GameButtonVariant): DsBadgePalette = when (variant) {
    GameButtonVariant.PRIMARY_GOLD -> DsBadgePalette(Color(0xFFFFE45C), Color(0xFFEA7A00), Color(0xFF9E3E00), Color(0xFFFFF4B8), GameColors.GoldInk)
    GameButtonVariant.SECONDARY_BLUE -> DsBadgePalette(Color(0xFF38E4FF), Color(0xFF1553C2), Color(0xFF0D3485), Color(0xFF9BEBFF), Color.White)
    GameButtonVariant.PURPLE -> DsBadgePalette(Color(0xFFC084FC), Color(0xFF5B21B6), Color(0xFF3B0764), Color(0xFFE9D5FF), Color.White)
    GameButtonVariant.SUCCESS -> DsBadgePalette(Color(0xFF4ADE80), Color(0xFF15803D), Color(0xFF14532D), Color(0xFFBBF7D0), Color.White)
    GameButtonVariant.DANGER -> DsBadgePalette(Color(0xFFFB7185), Color(0xFFBE123C), Color(0xFF6A0B26), Color(0xFFFECDD3), Color.White)
    GameButtonVariant.WARNING -> DsBadgePalette(Color(0xFFFDBA74), Color(0xFFEA580C), Color(0xFF9A3412), Color(0xFFFFEDD5), Color(0xFF3A1200))
    GameButtonVariant.GLASS -> DsBadgePalette(Color(0xFF3F237C), Color(0xFF201039), Color(0xFF0B0618), Color(0x99B45CFF), Color(0xFFF5EEFF), Color.White.copy(alpha = 0.16f))
}

data class CategoryVisual(
    val icon: ImageVector,
    val from: Color,
    val mid: Color,
    val to: Color,
    val ring: Color
)

fun categoryVisualFor(id: String): CategoryVisual = when (id) {
    "general" -> CategoryVisual(Icons.Rounded.MenuBook, Color(0xFF60A5FA), Color(0xFF2563EB), Color(0xFF1E3A8A), Color(0xFFBFDBFE))
    "objects" -> CategoryVisual(Icons.Rounded.Build, Color(0xFFFBBF24), Color(0xFFD97706), Color(0xFF78350F), Color(0xFFFDE68A))
    "foods" -> CategoryVisual(Icons.Rounded.Restaurant, Color(0xFFFB7185), Color(0xFFE11D48), Color(0xFF881337), Color(0xFFFECDD3))
    "animals" -> CategoryVisual(Icons.Rounded.Pets, Color(0xFFA3E635), Color(0xFF65A30D), Color(0xFF365314), Color(0xFFECFCCB))
    "jobs" -> CategoryVisual(Icons.Rounded.Work, Color(0xFF38BDF8), Color(0xFF0284C7), Color(0xFF0C4A6E), Color(0xFFBAE6FD))
    "places" -> CategoryVisual(Icons.Rounded.Place, Color(0xFFF472B6), Color(0xFFDB2777), Color(0xFF831843), Color(0xFFFBCFE8))
    "movies" -> CategoryVisual(Icons.Rounded.Movie, Color(0xFFC084FC), Color(0xFF7C3AED), Color(0xFF3B0764), Color(0xFFE9D5FF))
    "celebrities" -> CategoryVisual(Icons.Rounded.Person, Color(0xFFFDE047), Color(0xFFEA580C), Color(0xFF7C2D12), Color(0xFFFEF08A))
    "sports" -> CategoryVisual(Icons.Rounded.SportsSoccer, Color(0xFF4ADE80), Color(0xFF16A34A), Color(0xFF14532D), Color(0xFFBBF7D0))
    "proverbs" -> CategoryVisual(Icons.Rounded.FormatQuote, Color(0xFFFBBF24), Color(0xFFB45309), Color(0xFF451A03), Color(0xFFFDE68A))
    "nature" -> CategoryVisual(Icons.Rounded.Eco, Color(0xFF34D399), Color(0xFF059669), Color(0xFF064E3B), Color(0xFFA7F3D0))
    "tech" -> CategoryVisual(Icons.Rounded.Memory, Color(0xFF22D3EE), Color(0xFF0891B2), Color(0xFF164E63), Color(0xFFA5F3FC))
    "verbs" -> CategoryVisual(Icons.Rounded.LocalFireDepartment, Color(0xFFFB923C), Color(0xFFEA580C), Color(0xFF7C2D12), Color(0xFFFED7AA))
    "music" -> CategoryVisual(Icons.Rounded.MusicNote, Color(0xFFE879F9), Color(0xFFA21CAF), Color(0xFF4A044E), Color(0xFFF5D0FE))
    "fashion" -> CategoryVisual(Icons.Rounded.Checkroom, Color(0xFFF472B6), Color(0xFFBE185D), Color(0xFF500724), Color(0xFFFBCFE8))
    "vehicles" -> CategoryVisual(Icons.Rounded.DirectionsCar, Color(0xFF38BDF8), Color(0xFF1D4ED8), Color(0xFF172554), Color(0xFFBAE6FD))
    "history" -> CategoryVisual(Icons.Rounded.AccountBalance, Color(0xFFFCD34D), Color(0xFFA16207), Color(0xFF422006), Color(0xFFFEF3C7))
    "combo" -> CategoryVisual(Icons.Rounded.AutoAwesome, Color(0xFFFFE047), Color(0xFF9333EA), Color(0xFF3B0764), Color(0xFFFFF5B8))
    else -> CategoryVisual(Icons.Rounded.MenuBook, Color(0xFF60A5FA), Color(0xFF2563EB), Color(0xFF1E3A8A), Color(0xFFBFDBFE))
}

@Composable
fun DsGlossyCategoryBadge(
    categoryId: String,
    size: Dp = 46.dp,
    active: Boolean = true
) {
    val visual = remember(categoryId) { categoryVisualFor(categoryId) }
    Box(
        modifier = Modifier
            .size(size)
            .alpha(if (active) 1f else 0.5f)
            .clip(RoundedCornerShape(14.dp))
            .background(
                Brush.radialGradient(
                    colors = listOf(visual.from, visual.mid, visual.to)
                )
            )
            .border(
                width = 1.8.dp,
                color = if (active) visual.ring else Color(0x6694A3B8),
                shape = RoundedCornerShape(14.dp)
            ),
        contentAlignment = Alignment.Center
    ) {
        // Glossy top specular glass sheen
        Box(
            modifier = Modifier
                .align(Alignment.TopCenter)
                .fillMaxWidth()
                .height(size * 0.45f)
                .background(
                    Brush.verticalGradient(
                        listOf(Color.White.copy(alpha = 0.5f), Color.Transparent)
                    )
                )
        )
        Icon(
            imageVector = visual.icon,
            contentDescription = null,
            tint = Color.White,
            modifier = Modifier.size(size * 0.54f)
        )
    }
}

@Composable
fun DsCategoryTile(
    cat: CategoryMeta,
    count: Int,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val shape = RoundedCornerShape(18.dp)
    val bgBrush = if (selected) {
        Brush.verticalGradient(listOf(Color(0xEE351B78), Color(0xEE1B0D45)))
    } else {
        Brush.verticalGradient(listOf(Color(0xCC1E1042), Color(0xCC120829)))
    }
    Box(
        modifier = modifier
            .clip(shape)
            .background(bgBrush)
            .border(
                width = if (selected) 2.dp else 1.2.dp,
                color = if (selected) GameColors.GoldBright else Color(0x44A78BFA),
                shape = shape
            )
            .clickable(onClick = onClick)
            .padding(vertical = 10.dp, horizontal = 6.dp)
    ) {
        if (selected) {
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .size(18.dp)
                    .clip(CircleShape)
                    .background(GameColors.Success)
                    .border(1.dp, Color.White, CircleShape),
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
            verticalArrangement = Arrangement.spacedBy(5.dp)
        ) {
            DsGlossyCategoryBadge(categoryId = cat.id, size = 44.dp, active = selected)
            Text(
                text = cat.shortTitle,
                color = Color.White,
                fontWeight = FontWeight.ExtraBold,
                fontSize = 11.5.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                textAlign = TextAlign.Center
            )
            Text(
                text = "${Categories.toPersianDigits(count)} کلمه",
                color = if (selected) GameColors.GoldBright else GameColors.TextSecondary,
                fontWeight = FontWeight.Bold,
                fontSize = 9.5.sp,
                maxLines = 1
            )
        }
    }
}

/**
 * Glossy 3D reference button with a translucent circular icon badge on the leading side.
 */
@Composable
fun DsIconBadgeButton(
    text: String,
    icon: ImageVector,
    variant: GameButtonVariant,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    height: Dp = 54.dp,
    enabled: Boolean = true,
    fontSizeSp: Int = 16
) {
    val palette = badgePaletteFor(variant)
    val interaction = remember { MutableInteractionSource() }
    val pressed by interaction.collectIsPressedAsState()
    val lip = 5.dp
    val pressOffset = if (pressed && enabled) 3.dp else 0.dp
    val shape = RoundedCornerShape(18.dp)

    Box(
        modifier = modifier
            .height(height + lip)
            .alpha(if (enabled) 1f else 0.45f)
            .clickable(
                interactionSource = interaction,
                indication = null,
                enabled = enabled,
                onClick = onClick
            )
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(height)
                .align(Alignment.BottomCenter)
                .clip(shape)
                .background(palette.lip)
        )
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(height)
                .offset(y = pressOffset)
                .clip(shape)
                .background(Brush.verticalGradient(listOf(palette.top, palette.bottom)))
                .border(1.8.dp, palette.border, shape)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(height * 0.42f)
                    .background(Brush.verticalGradient(listOf(palette.gloss, Color.Transparent)))
            )
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(height * 0.64f)
                        .clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.28f))
                        .border(1.2.dp, Color.White.copy(alpha = 0.65f), CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = icon,
                        contentDescription = null,
                        tint = palette.ink,
                        modifier = Modifier.size(height * 0.36f)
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
