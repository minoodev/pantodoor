package ir.blpsoft.pantomdoor.designsystem.backgrounds

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin
import kotlin.random.Random

enum class StageBackdropStyle {
    MAIN_MENU,
    ROUND_TABLE,
    PANTOMIME_STAGE,
    VICTORY_ARENA
}

private data class StarParticle(
    val xFrac: Float,
    val yFrac: Float,
    val radius: Float,
    val phase: Float,
    val color: Color
)

/**
 * Rich layered theatrical gaming stage background with:
 * - Velvet dark indigo/purple stage drapes
 * - Animated sweeping spotlight cones
 * - Glowing ambient floor bokeh & arena rings
 * - Twinkling starlight particles
 * Zero flat solid colors!
 */
@Composable
fun TheatricalStageBackground(
    style: StageBackdropStyle = StageBackdropStyle.MAIN_MENU,
    modifier: Modifier = Modifier,
    content: @Composable BoxScope.() -> Unit
) {
    val stars = remember(style) {
        val rng = Random(style.ordinal * 913 + 42)
        val palette = when (style) {
            StageBackdropStyle.VICTORY_ARENA -> listOf(GameColors.GoldBright, GameColors.Gold, Color.White, GameColors.NeonPurple)
            StageBackdropStyle.PANTOMIME_STAGE -> listOf(GameColors.ElectricBlue, GameColors.NeonPurple, Color.White, Color(0xFFF472B6))
            StageBackdropStyle.ROUND_TABLE -> listOf(GameColors.Gold, GameColors.NeonPurple, GameColors.ElectricBlue, Color.White)
            StageBackdropStyle.MAIN_MENU -> listOf(GameColors.GoldBright, GameColors.NeonPurple, GameColors.ElectricBlue, Color.White)
        }
        List(38) {
            StarParticle(
                xFrac = rng.nextFloat(),
                yFrac = rng.nextFloat(),
                radius = 1.6f + rng.nextFloat() * 3.8f,
                phase = rng.nextFloat() * 2f * PI.toFloat(),
                color = palette[it % palette.size]
            )
        }
    }

    val transition = rememberInfiniteTransition(label = "stage_bg")
    val sway by transition.animateFloat(
        initialValue = -1f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 6500, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "spotlight_sway"
    )
    val twinkle by transition.animateFloat(
        initialValue = 0f,
        targetValue = (2 * PI).toFloat(),
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 4800, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "star_twinkle"
    )

    Box(modifier = modifier.fillMaxSize()) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height

            // 1. Rich multi-stop velvet stage gradient
            val baseColors = when (style) {
                StageBackdropStyle.MAIN_MENU -> listOf(
                    Color(0xFF0E0524), Color(0xFF1E0B4A), Color(0xFF281054), Color(0xFF0B0618)
                )
                StageBackdropStyle.ROUND_TABLE -> listOf(
                    Color(0xFF0C0520), Color(0xFF1A0A3B), Color(0xFF260E4B), Color(0xFF0B0618)
                )
                StageBackdropStyle.PANTOMIME_STAGE -> listOf(
                    Color(0xFF080926), Color(0xFF121952), Color(0xFF2A0F5C), Color(0xFF0B0618)
                )
                StageBackdropStyle.VICTORY_ARENA -> listOf(
                    Color(0xFF1C0838), Color(0xFF391463), Color(0xFF250B47), Color(0xFF0B0618)
                )
            }
            drawRect(brush = Brush.verticalGradient(baseColors))

            // 2. Central radial ambient stage aura
            val topAuraColor = when (style) {
                StageBackdropStyle.VICTORY_ARENA -> GameColors.Gold.copy(alpha = 0.34f)
                StageBackdropStyle.PANTOMIME_STAGE -> GameColors.ElectricBlue.copy(alpha = 0.28f)
                else -> GameColors.PrimaryPurple.copy(alpha = 0.42f)
            }
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(topAuraColor, Color.Transparent),
                    center = Offset(w * 0.5f, h * 0.14f),
                    radius = w * 0.85f
                ),
                radius = w * 0.85f,
                center = Offset(w * 0.5f, h * 0.14f)
            )

            // 3. Sweeping theatrical spotlight beams from top-left and top-right corners
            val leftBeamColor = when (style) {
                StageBackdropStyle.VICTORY_ARENA -> GameColors.GoldBright.copy(alpha = 0.18f)
                StageBackdropStyle.PANTOMIME_STAGE -> GameColors.ElectricBlue.copy(alpha = 0.22f)
                else -> GameColors.NeonPurple.copy(alpha = 0.22f)
            }
            val rightBeamColor = when (style) {
                StageBackdropStyle.VICTORY_ARENA -> Color(0xFFF472B6).copy(alpha = 0.18f)
                StageBackdropStyle.PANTOMIME_STAGE -> GameColors.NeonPurple.copy(alpha = 0.22f)
                else -> GameColors.ElectricBlue.copy(alpha = 0.18f)
            }

            val leftPath = Path().apply {
                moveTo(w * 0.04f, -20f)
                lineTo(w * 0.18f, -20f)
                lineTo(w * (0.62f + sway * 0.08f), h * 0.78f)
                lineTo(w * (0.28f + sway * 0.06f), h * 0.78f)
                close()
            }
            drawPath(
                path = leftPath,
                brush = Brush.verticalGradient(listOf(leftBeamColor, Color.Transparent))
            )

            val rightPath = Path().apply {
                moveTo(w * 0.82f, -20f)
                lineTo(w * 0.96f, -20f)
                lineTo(w * (0.72f - sway * 0.06f), h * 0.78f)
                lineTo(w * (0.38f - sway * 0.08f), h * 0.78f)
                close()
            }
            drawPath(
                path = rightPath,
                brush = Brush.verticalGradient(listOf(rightBeamColor, Color.Transparent))
            )

            // 4. Side velvet curtain silhouettes (subtle theatrical frame)
            val curtainLeft = Path().apply {
                moveTo(0f, 0f)
                lineTo(w * 0.16f, 0f)
                quadraticTo(w * 0.03f, h * 0.28f, w * 0.08f, h * 0.56f)
                quadraticTo(w * 0.02f, h * 0.78f, 0f, h)
                close()
            }
            val curtainRight = Path().apply {
                moveTo(w, 0f)
                lineTo(w * 0.84f, 0f)
                quadraticTo(w * 0.97f, h * 0.28f, w * 0.92f, h * 0.56f)
                quadraticTo(w * 0.98f, h * 0.78f, w, h)
                close()
            }
            val curtainBrushL = Brush.horizontalGradient(
                listOf(Color(0xBB3B0764), Color(0x557E22CE), Color.Transparent),
                startX = 0f,
                endX = w * 0.18f
            )
            val curtainBrushR = Brush.horizontalGradient(
                listOf(Color.Transparent, Color(0x557E22CE), Color(0xBB3B0764)),
                startX = w * 0.82f,
                endX = w
            )
            drawPath(curtainLeft, brush = curtainBrushL)
            drawPath(curtainRight, brush = curtainBrushR)

            // 5. Glowing stage floor ellipse at bottom
            drawOval(
                brush = Brush.radialGradient(
                    colors = listOf(
                        if (style == StageBackdropStyle.VICTORY_ARENA) GameColors.Gold.copy(alpha = 0.28f)
                        else GameColors.NeonPurple.copy(alpha = 0.28f),
                        Color.Transparent
                    ),
                    center = Offset(w * 0.5f, h * 0.94f),
                    radius = w * 0.68f
                ),
                topLeft = Offset(w * -0.18f, h * 0.80f),
                size = androidx.compose.ui.geometry.Size(w * 1.36f, h * 0.30f)
            )

            // 6. Victory golden sunburst rays
            if (style == StageBackdropStyle.VICTORY_ARENA) {
                val center = Offset(w * 0.5f, h * 0.22f)
                val rays = 14
                for (i in 0 until rays) {
                    val a1 = (i.toDouble() / rays) * 2.0 * PI + sway * 0.12
                    val a2 = a1 + (PI / rays) * 0.48
                    val rayLen = h * 0.85f
                    val p = Path().apply {
                        moveTo(center.x, center.y)
                        lineTo(center.x + (cos(a1) * rayLen).toFloat(), center.y + (sin(a1) * rayLen).toFloat())
                        lineTo(center.x + (cos(a2) * rayLen).toFloat(), center.y + (sin(a2) * rayLen).toFloat())
                        close()
                    }
                    drawPath(p, color = GameColors.GoldBright.copy(alpha = 0.08f))
                }
            }

            // 7. Twinkling starlight & bokeh particles
            stars.forEach { st ->
                val pulse = 0.35f + 0.65f * ((sin(twinkle + st.phase) + 1f) / 2f)
                drawCircle(
                    color = st.color.copy(alpha = pulse * 0.75f),
                    radius = st.radius * (0.85f + 0.25f * pulse),
                    center = Offset(st.xFrac * w, st.yFrac * h)
                )
            }
        }

        content()
    }
}
