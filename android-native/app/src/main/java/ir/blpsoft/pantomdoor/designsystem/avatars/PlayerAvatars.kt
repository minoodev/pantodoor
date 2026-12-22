package ir.blpsoft.pantomdoor.designsystem.avatars

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors

enum class AvatarEmotion {
    NORMAL, HAPPY, EXCITED, SURPRISED, WINNER, LOSER
}

data class AvatarSpec(
    val skin: Color,
    val hair: Color,
    val shirt: Color,
    val bg: Color,
    val longHair: Boolean = false,
    val glasses: Boolean = false,
    val beard: Boolean = false,
    val hat: Boolean = false
)

/**
 * 20 distinct stylized 3D-cartoon avatars matching the Design System sheet.
 */
object AvatarCatalog {
    val ALL: List<AvatarSpec> = listOf(
        AvatarSpec(Color(0xFFFCD5B5), Color(0xFF4A2C11), Color(0xFF2563EB), Color(0xFF1D4ED8)),
        AvatarSpec(Color(0xFFFFE0BD), Color(0xFF2D1A0E), Color(0xFFEC4899), Color(0xFF7E22CE), longHair = true),
        AvatarSpec(Color(0xFFF3C69F), Color(0xFF6B3410), Color(0xFF10B981), Color(0xFF047857), glasses = true),
        AvatarSpec(Color(0xFFFFE3C8), Color(0xFF1F140F), Color(0xFFF59E0B), Color(0xFFB45309), longHair = true, glasses = true),
        AvatarSpec(Color(0xFFF8CEAC), Color(0xFF3B2314), Color(0xFF8B5CF6), Color(0xFF5B21B6), beard = true),
        AvatarSpec(Color(0xFFFAD2B4), Color(0xFF7C2D12), Color(0xFFEF4444), Color(0xFFB91C1C), longHair = true),
        AvatarSpec(Color(0xFFEFC097), Color(0xFF1C1917), Color(0xFF06B6D4), Color(0xFF0E7490), glasses = true, beard = true),
        AvatarSpec(Color(0xFFFFE4CC), Color(0xFF92400E), Color(0xFFF97316), Color(0xFFC2410C), longHair = true),
        AvatarSpec(Color(0xFFF6CCA8), Color(0xFF312E81), Color(0xFF22C55E), Color(0xFF15803D), hat = true),
        AvatarSpec(Color(0xFFFFDAB9), Color(0xFF4C1D95), Color(0xFFF43F5E), Color(0xFFBE123C), longHair = true, glasses = true),
        AvatarSpec(Color(0xFFE5B28B), Color(0xFF111827), Color(0xFF3B82F6), Color(0xFF1E3A8A), beard = true, hat = true),
        AvatarSpec(Color(0xFFFFE6D1), Color(0xFFB45309), Color(0xFFA855F7), Color(0xFF6B21A8), longHair = true),
        AvatarSpec(Color(0xFFD9A077), Color(0xFF27272A), Color(0xFF14B8A6), Color(0xFF115E59), glasses = true),
        AvatarSpec(Color(0xFFFDE0C6), Color(0xFF581C87), Color(0xFFE11D48), Color(0xFF881337), longHair = true),
        AvatarSpec(Color(0xFFF0BC91), Color(0xFF451A03), Color(0xFFF59E0B), Color(0xFF92400E), glasses = true, beard = true),
        AvatarSpec(Color(0xFFFFD4B3), Color(0xFF7F1D1D), Color(0xFF22D3EE), Color(0xFF155E75), longHair = true, glasses = true),
        AvatarSpec(Color(0xFFE8B892), Color(0xFF0F172A), Color(0xFF4F46E5), Color(0xFF312E81), hat = true),
        AvatarSpec(Color(0xFFFFF0E0), Color(0xFF854D0E), Color(0xFFDB2777), Color(0xFF831843), longHair = true),
        AvatarSpec(Color(0xFFD49A71), Color(0xFF18181B), Color(0xFF16A34A), Color(0xFF14532D), glasses = true, beard = true, hat = true),
        AvatarSpec(Color(0xFFFCE2CC), Color(0xFF3B0764), Color(0xFF9333EA), Color(0xFF4C1D95), longHair = true)
    )

    fun get(index: Int): AvatarSpec = ALL[kotlin.math.abs(index) % ALL.size]
}

@Composable
fun CartoonPlayerAvatar(
    avatarIndex: Int,
    ringColor: Color,
    size: Dp = 44.dp,
    highlighted: Boolean = false,
    isLeader: Boolean = false,
    emotion: AvatarEmotion = AvatarEmotion.HAPPY,
    badgeLabel: String? = null,
    badgeColor: Color = GameColors.GoldBright,
    badgeInk: Color = GameColors.GoldInk
) {
    val spec = AvatarCatalog.get(avatarIndex)
    val outerBorderColor = if (highlighted) GameColors.GoldBright else ringColor

    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Box(contentAlignment = Alignment.TopCenter) {
            Box(
                modifier = Modifier
                    .size(size)
                    .clip(CircleShape)
                    .background(
                        Brush.radialGradient(
                            listOf(spec.bg, GameColors.BackgroundSecondary)
                        )
                    )
                    .border(
                        width = if (highlighted) 3.dp else 2.dp,
                        color = outerBorderColor,
                        shape = CircleShape
                    )
            ) {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val s = this.size.minDimension / 64f

                    // Long hair backdrop
                    if (spec.longHair) {
                        drawOval(
                            color = spec.hair,
                            topLeft = Offset(12f * s, 12f * s),
                            size = Size(40f * s, 44f * s)
                        )
                    }
                    // Shirt / shoulders
                    val shirtPath = Path().apply {
                        moveTo(10f * s, 64f * s)
                        cubicTo(13f * s, 47f * s, 22f * s, 43f * s, 32f * s, 43f * s)
                        cubicTo(42f * s, 43f * s, 51f * s, 47f * s, 54f * s, 64f * s)
                        close()
                    }
                    drawPath(shirtPath, color = spec.shirt)
                    // Collar highlight
                    val collar = Path().apply {
                        moveTo(27f * s, 43f * s)
                        lineTo(32f * s, 52f * s)
                        lineTo(37f * s, 43f * s)
                        close()
                    }
                    drawPath(collar, color = Color.White.copy(alpha = 0.85f))

                    // Neck
                    drawRoundRect(
                        color = spec.skin,
                        topLeft = Offset(28f * s, 38f * s),
                        size = Size(8f * s, 9f * s)
                    )
                    // Ears
                    drawCircle(spec.skin, radius = 3.2f * s, center = Offset(18f * s, 30f * s))
                    drawCircle(spec.skin, radius = 3.2f * s, center = Offset(46f * s, 30f * s))
                    // Face
                    drawCircle(spec.skin, radius = 14f * s, center = Offset(32f * s, 29f * s))

                    // Hair top
                    val hairPath = Path().apply {
                        moveTo(17f * s, 26f * s)
                        cubicTo(17f * s, 13f * s, 26f * s, 10f * s, 33f * s, 10f * s)
                        cubicTo(42f * s, 10f * s, 48f * s, 15f * s, 47f * s, 26f * s)
                        quadraticTo(32f * s, 18f * s, 17f * s, 26f * s)
                        close()
                    }
                    drawPath(hairPath, color = spec.hair)

                    // Hat
                    if (spec.hat) {
                        val hat = Path().apply {
                            moveTo(16f * s, 18f * s)
                            cubicTo(18f * s, 7f * s, 46f * s, 7f * s, 48f * s, 18f * s)
                            close()
                        }
                        drawPath(hat, color = spec.shirt)
                        drawRect(
                            color = GameColors.Gold,
                            topLeft = Offset(14f * s, 16.5f * s),
                            size = Size(36f * s, 4f * s)
                        )
                    }

                    // Beard
                    if (spec.beard) {
                        val beard = Path().apply {
                            moveTo(20f * s, 33f * s)
                            cubicTo(21f * s, 43f * s, 43f * s, 43f * s, 44f * s, 33f * s)
                            quadraticTo(32f * s, 38f * s, 20f * s, 33f * s)
                            close()
                        }
                        drawPath(beard, color = spec.hair.copy(alpha = 0.88f))
                    }

                    // Eyes + glossy specular dots
                    drawCircle(Color(0xFF1E1B4B), radius = 2.4f * s, center = Offset(26.5f * s, 29f * s))
                    drawCircle(Color(0xFF1E1B4B), radius = 2.4f * s, center = Offset(37.5f * s, 29f * s))
                    drawCircle(Color.White, radius = 0.9f * s, center = Offset(27.3f * s, 28.2f * s))
                    drawCircle(Color.White, radius = 0.9f * s, center = Offset(38.3f * s, 28.2f * s))

                    // Glasses
                    if (spec.glasses) {
                        drawCircle(Color(0xFF2E1065), radius = 4.9f * s, center = Offset(26.5f * s, 29f * s), style = Stroke(width = 1.6f * s))
                        drawCircle(Color(0xFF2E1065), radius = 4.9f * s, center = Offset(37.5f * s, 29f * s), style = Stroke(width = 1.6f * s))
                        drawLine(Color(0xFF2E1065), Offset(31.4f * s, 29f * s), Offset(32.6f * s, 29f * s), strokeWidth = 1.6f * s)
                    }

                    // Rosy cheeks
                    drawOval(Color(0xFFFB7185).copy(alpha = 0.45f), Offset(20f * s, 31.8f * s), Size(5f * s, 2.8f * s))
                    drawOval(Color(0xFFFB7185).copy(alpha = 0.45f), Offset(39f * s, 31.8f * s), Size(5f * s, 2.8f * s))

                    // Expression mouth
                    when (emotion) {
                        AvatarEmotion.SURPRISED -> {
                            drawCircle(Color(0xFF7C2D12), radius = 2.8f * s, center = Offset(32f * s, 36.2f * s))
                        }
                        AvatarEmotion.LOSER -> {
                            val frown = Path().apply {
                                moveTo(27.5f * s, 37.5f * s)
                                quadraticTo(32f * s, 33.5f * s, 36.5f * s, 37.5f * s)
                            }
                            drawPath(frown, Color(0xFF7C2D12), style = Stroke(width = 2f * s, cap = StrokeCap.Round))
                        }
                        AvatarEmotion.EXCITED, AvatarEmotion.WINNER -> {
                            val bigSmile = Path().apply {
                                moveTo(26f * s, 34f * s)
                                quadraticTo(32f * s, 42f * s, 38f * s, 34f * s)
                                close()
                            }
                            drawPath(bigSmile, color = Color.White)
                            drawPath(bigSmile, color = Color(0xFF7C2D12), style = Stroke(width = 1.4f * s))
                        }
                        else -> {
                            val smile = Path().apply {
                                moveTo(27.5f * s, 34.5f * s)
                                quadraticTo(32f * s, 39f * s, 36.5f * s, 34.5f * s)
                            }
                            drawPath(smile, Color(0xFF7C2D12), style = Stroke(width = 1.9f * s, cap = StrokeCap.Round))
                        }
                    }
                }
            }

            if (isLeader) {
                Text("👑", fontSize = 13.sp, modifier = Modifier.offset(y = (-13).dp))
            }
        }

        if (!badgeLabel.isNullOrBlank()) {
            Box(
                modifier = Modifier
                    .offset(y = (-2).dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(badgeColor)
                    .padding(horizontal = 6.dp, vertical = 1.5.dp)
            ) {
                Text(
                    text = badgeLabel.take(8),
                    color = badgeInk,
                    fontSize = 9.5.sp,
                    fontWeight = FontWeight.ExtraBold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
    }
}
