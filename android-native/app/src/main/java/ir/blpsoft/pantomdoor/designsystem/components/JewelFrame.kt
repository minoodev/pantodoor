package ir.blpsoft.pantomdoor.designsystem.components

import androidx.annotation.DrawableRes
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.withTransform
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
    val innerTop: Color,
    val innerMid: Color,
    val innerBot: Color,
    val groove: Color,
    val strokeTint: Color,
    val sheen: Color,
    val gemTL: Color,
    val gemTR: Color,
    val gemBL: Color,
    val gemBR: Color,
    val gemOutline: Color,
    @DrawableRes val frameRes: Int
)

private fun paletteFor(tone: JewelFrameTone): JewelPalette = when (tone) {
    JewelFrameTone.BLUE -> JewelPalette(
        innerTop = Color(0xFF243C8A),
        innerMid = Color(0xFF182563),
        innerBot = Color(0xFF0F1846),
        groove = Color(0xFF0B1236),
        strokeTint = Color(0xFF60A5FA),
        sheen = Color(0xFF93C5FD),
        gemTL = Color(0xFFE0F2FE),
        gemTR = Color(0xFF7DD3FC),
        gemBL = Color(0xFF2563EB),
        gemBR = Color(0xFF1E3A8A),
        gemOutline = Color(0xFF172554),
        frameRes = R.drawable.ui_frame_blue
    )
    JewelFrameTone.PURPLE -> JewelPalette(
        innerTop = Color(0xFF4A218A),
        innerMid = Color(0xFF36176E),
        innerBot = Color(0xFF250D54),
        groove = Color(0xFF1B093D),
        strokeTint = Color(0xFFA78BFA),
        sheen = Color(0xFFD8B4FE),
        gemTL = Color(0xFFF7D4FF),
        gemTR = Color(0xFFD56CFF),
        gemBL = Color(0xFF8E2CE2),
        gemBR = Color(0xFF4C1499),
        gemOutline = Color(0xFF2E0A5E),
        frameRes = R.drawable.ui_frame_purple
    )
    JewelFrameTone.GREEN -> JewelPalette(
        innerTop = Color(0xFF165D56),
        innerMid = Color(0xFF0F4140),
        innerBot = Color(0xFF0A2B2E),
        groove = Color(0xFF071F22),
        strokeTint = Color(0xFF34D399),
        sheen = Color(0xFF6EE7B7),
        gemTL = Color(0xFFD1FAE5),
        gemTR = Color(0xFF34D399),
        gemBL = Color(0xFF059669),
        gemBR = Color(0xFF064E3B),
        gemOutline = Color(0xFF042F2E),
        frameRes = R.drawable.ui_frame_green
    )
    JewelFrameTone.GOLD -> JewelPalette(
        innerTop = Color(0xFF4C248A),
        innerMid = Color(0xFF331566),
        innerBot = Color(0xFF210C48),
        groove = Color(0xFF170733),
        strokeTint = Color(0xFFFACC15),
        sheen = Color(0xFFFDE047),
        gemTL = Color(0xFFFFFBE0),
        gemTR = Color(0xFFFACC15),
        gemBL = Color(0xFFD97706),
        gemBR = Color(0xFF78350F),
        gemOutline = Color(0xFF451A03),
        frameRes = R.drawable.ui_frame_gold
    )
    JewelFrameTone.RUBY -> JewelPalette(
        innerTop = Color(0xFF7D1134),
        innerMid = Color(0xFF580A23),
        innerBot = Color(0xFF390517),
        groove = Color(0xFF26030F),
        strokeTint = Color(0xFFFB7185),
        sheen = Color(0xFFFDA4AF),
        gemTL = Color(0xFFFFE4E6),
        gemTR = Color(0xFFFB7185),
        gemBL = Color(0xFFBE123C),
        gemBR = Color(0xFF4C0519),
        gemOutline = Color(0xFF380312),
        frameRes = R.drawable.ui_frame_purple
    )
}

/**
 * Ornate beveled metallic gold crystal frame matching dlg_confirm.png 1:1.
 * Draws dark bronze outer hairline, thick beveled metallic gold rail, inner dark groove,
 * subtle diagonal corner sheen triangles, and 4 sculpted angled gold corner shields
 * embedding 4-facet gleaming pyramid diamond gemstones via Canvas.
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
                .padding(3.dp)
        ) {
            // Draw ornate beveled gold frame body + inner jewel background
            Canvas(modifier = Modifier.matchParentSize()) {
                val outerR = 16.dp.toPx()
                val rail = 5.5.dp.toPx()
                val innerR = 11.dp.toPx()

                // 1. Dark bronze outer hairline
                drawRoundRect(
                    color = Color(0xFF4E2605),
                    topLeft = Offset.Zero,
                    size = size,
                    cornerRadius = CornerRadius(outerR, outerR)
                )

                // 2. Thick beveled metallic gold outer rail
                val b = 1.6.dp.toPx()
                drawRoundRect(
                    brush = Brush.verticalGradient(
                        0f to Color(0xFFFFF5BA),
                        0.28f to Color(0xFFE8AB34),
                        0.72f to Color(0xFFB47118),
                        1f to Color(0xFF8A4F0B)
                    ),
                    topLeft = Offset(b, b),
                    size = Size(size.width - b * 2, size.height - b * 2),
                    cornerRadius = CornerRadius(outerR - b, outerR - b)
                )

                // 3. Inner dark groove border
                drawRoundRect(
                    color = p.groove,
                    topLeft = Offset(rail - 1.2.dp.toPx(), rail - 1.2.dp.toPx()),
                    size = Size(size.width - (rail - 1.2.dp.toPx()) * 2, size.height - (rail - 1.2.dp.toPx()) * 2),
                    cornerRadius = CornerRadius(innerR + 1.dp.toPx(), innerR + 1.dp.toPx())
                )

                // 4. Inner saturated jewel body
                drawRoundRect(
                    brush = Brush.verticalGradient(listOf(p.innerTop, p.innerMid, p.innerBot)),
                    topLeft = Offset(rail, rail),
                    size = Size(size.width - rail * 2, size.height - rail * 2),
                    cornerRadius = CornerRadius(innerR, innerR)
                )

                // 5. Subtle upper gloss highlight stroke
                drawRoundRect(
                    color = p.strokeTint.copy(alpha = 0.42f),
                    topLeft = Offset(rail + 0.8.dp.toPx(), rail + 0.8.dp.toPx()),
                    size = Size(size.width - (rail + 0.8.dp.toPx()) * 2, size.height - (rail + 0.8.dp.toPx()) * 2),
                    cornerRadius = CornerRadius(innerR, innerR),
                    style = Stroke(width = 1.2.dp.toPx())
                )
            }

            // Content inside frame padding
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(6.dp)
                    .padding(contentPadding),
                content = content
            )

            // 4 Sculpted Angled Gold Corner Shields + 4-Facet Pyramid Diamond Gemstones
            Canvas(modifier = Modifier.matchParentSize()) {
                val cs = 26.dp.toPx()
                drawCornerShield(cs, p, flipX = false, flipY = false)
                drawCornerShield(cs, p, flipX = true, flipY = false)
                drawCornerShield(cs, p, flipX = false, flipY = true)
                drawCornerShield(cs, p, flipX = true, flipY = true)
            }
        }
    }
}

private fun DrawScope.drawCornerShield(
    cs: Float,
    p: JewelPalette,
    flipX: Boolean,
    flipY: Boolean
) {
    val sx = if (flipX) -1f else 1f
    val sy = if (flipY) -1f else 1f
    val px = if (flipX) size.width else 0f
    val py = if (flipY) size.height else 0f
    val u = cs / 42f

    withTransform({
        translate(left = px - (if (flipX) -2f * u else 2f * u), top = py - (if (flipY) -2f * u else 2f * u))
        scale(scaleX = sx, scaleY = sy, pivot = Offset.Zero)
    }) {
        // Subtle diagonal jewel sheen triangle just inside body beneath corner shield
        val sheenPath = Path().apply {
            moveTo(10f * u, 28f * u)
            lineTo(24f * u, 18f * u)
            lineTo(14f * u, 34f * u)
            close()
        }
        drawPath(sheenPath, p.sheen.copy(alpha = 0.22f))

        // Outer dark bronze shield outline
        val outlinePath = Path().apply {
            moveTo(2f * u, 11f * u)
            lineTo(11f * u, 2f * u)
            lineTo(39f * u, 2f * u)
            lineTo(30f * u, 11f * u)
            lineTo(20f * u, 20f * u)
            lineTo(11f * u, 30f * u)
            lineTo(2f * u, 39f * u)
            close()
        }
        drawPath(outlinePath, Color(0xFF4E2605))

        // Sculpted metallic gold shield mount
        val shieldPath = Path().apply {
            moveTo(4f * u, 12f * u)
            lineTo(12f * u, 4f * u)
            lineTo(36f * u, 4f * u)
            lineTo(28f * u, 11f * u)
            lineTo(19f * u, 19f * u)
            lineTo(11f * u, 28f * u)
            lineTo(4f * u, 36f * u)
            close()
        }
        drawPath(
            shieldPath,
            Brush.linearGradient(
                listOf(Color(0xFFFFF7BD), Color(0xFFF2B93B), Color(0xFFB87319), Color(0xFF7C4408)),
                start = Offset(0f, 0f),
                end = Offset(36f * u, 36f * u)
            )
        )

        // Bright upper gold bevel edge highlight
        val ridgePath = Path().apply {
            moveTo(4f * u, 12f * u)
            lineTo(12f * u, 4f * u)
            lineTo(36f * u, 4f * u)
            lineTo(33f * u, 7f * u)
            lineTo(14f * u, 7f * u)
            lineTo(7f * u, 14f * u)
            lineTo(7f * u, 33f * u)
            lineTo(4f * u, 36f * u)
            close()
        }
        drawPath(ridgePath, Color(0xFFFFF9CC).copy(alpha = 0.65f))

        // Inner recessed socket
        drawRect(
            color = Color(0xFF6B3907),
            topLeft = Offset(9f * u, 9f * u),
            size = Size(12f * u, 12f * u)
        )

        // 4-Facet Gleaming Pyramid Diamond Gemstone (apex at 15, 15)
        val cx = 15f * u
        val cy = 15f * u
        val g0 = 10f * u
        val g1 = 20f * u
        drawPath(Path().apply { moveTo(g0, g0); lineTo(g1, g0); lineTo(cx, cy); close() }, p.gemTL)
        drawPath(Path().apply { moveTo(g0, g0); lineTo(cx, cy); lineTo(g0, g1); close() }, p.gemTR)
        drawPath(Path().apply { moveTo(g1, g0); lineTo(g1, g1); lineTo(cx, cy); close() }, p.gemBL)
        drawPath(Path().apply { moveTo(g1, g1); lineTo(g0, g1); lineTo(cx, cy); close() }, p.gemBR)

        drawRect(
            color = p.gemOutline,
            topLeft = Offset(g0, g0),
            size = Size(g1 - g0, g1 - g0),
            style = Stroke(width = 0.9f * u)
        )
        drawLine(Color.White.copy(alpha = 0.55f), Offset(g0, g0), Offset(g1, g1), strokeWidth = 0.65f * u, cap = StrokeCap.Round)
        drawLine(Color.White.copy(alpha = 0.4f), Offset(g1, g0), Offset(g0, g1), strokeWidth = 0.5f * u, cap = StrokeCap.Round)
        drawCircle(Color.White.copy(alpha = 0.95f), radius = 1.5f * u, center = Offset(cx, cy))
    }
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
                .background(Brush.verticalGradient(listOf(p.innerTop, p.innerMid, p.innerBot)))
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
        targetValue = if (pressed && enabled) 0.93f else 1f,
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
                alpha = if (!enabled) 0.48f else if (pressed) 0.88f else 1f
            }
            .clickable(
                interactionSource = interaction,
                indication = null,
                enabled = enabled,
                onClick = onClick
            )
    )
}
