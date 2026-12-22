package ir.blpsoft.pantomdoor.designsystem.tables

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.data.Team
import ir.blpsoft.pantomdoor.designsystem.avatars.AvatarEmotion
import ir.blpsoft.pantomdoor.designsystem.avatars.CartoonPlayerAvatar
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin

enum class TableSkin(
    val titleFa: String,
    val rimLight: Color,
    val rimMid: Color,
    val rimDark: Color,
    val feltTop: Color,
    val feltBottom: Color,
    val glow: Color,
    val ringColor: Color
) {
    CLASSIC_WOOD(
        "چوبی کلاسیک",
        Color(0xFFFFCA7A), Color(0xFFD97E2A), Color(0xFF592504),
        Color(0xFF8F47B8), Color(0xFF240D4A),
        GameColors.Gold, Color(0xFFFFE047)
    ),
    NEON_CYBER(
        "نئون آینده‌نگر",
        Color(0xFF67E8F9), Color(0xFF8B35FF), Color(0xFF0B0618),
        Color(0xFF1E293B), Color(0xFF06030F),
        GameColors.ElectricBlue, GameColors.ElectricBlue
    ),
    ROYAL_FANTASY(
        "سلطنتی فانتزی",
        Color(0xFFFFF2A6), Color(0xFFFFB52E), Color(0xFF451A03),
        Color(0xFF10B981), Color(0xFF064E3B),
        GameColors.GoldBright, Color(0xFFFFE047)
    ),
    COZY_CAFE(
        "کافه دورهمی",
        Color(0xFFFDE68A), Color(0xFFD4A373), Color(0xFF3E2723),
        Color(0xFF7C2D12), Color(0xFF230C02),
        Color(0xFFFBBF24), Color(0xFFFDE68A)
    )
}

data class DsTableSeat(
    val seatIndex: Int,
    val teamIndex: Int,
    val partnerSeatIndex: Int,
    val playerName: String,
    val teamName: String,
    val teamColor: Color,
    val avatarIndex: Int
)

fun buildDsTableSeats(teams: List<Team>): List<DsTableSeat> {
    val pairCount = teams.size.coerceAtLeast(1)
    val totalSeats = pairCount * 2
    return List(totalSeats) { i ->
        val teamIdx = i % pairCount
        val team = teams[teamIdx]
        val memberIdx = if (i < pairCount) 0 else 1
        val name = team.members.getOrElse(memberIdx) { team.name }
        DsTableSeat(
            seatIndex = i,
            teamIndex = teamIdx,
            partnerSeatIndex = (i + pairCount) % totalSeats,
            playerName = name,
            teamName = team.name,
            teamColor = Color(team.colorHex),
            avatarIndex = i
        )
    }
}

/**
 * Dynamic, safe-bounded Round Table supporting 4, 6, 8, or 10 seats and 4 skins.
 * Uses BoxWithConstraints + generous top/bottom padding so player names & crowns
 * NEVER get clipped beneath the action bar!
 */
@Composable
fun DsRoundTable(
    teams: List<Team>,
    skin: TableSkin = TableSkin.CLASSIC_WOOD,
    activeSeatIndex: Int? = null,
    isDanger: Boolean = false,
    centerTitle: String = "میز دُور",
    centerSubtitle: String? = null,
    tableHeight: Dp = 304.dp
) {
    val seats = buildDsTableSeats(teams)
    val total = seats.size.coerceAtLeast(1)
    val activeSeat = activeSeatIndex?.let { seats.getOrNull(it % total) }
    val partnerSeat = activeSeat?.let { seats.getOrNull(it.partnerSeatIndex) }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxWidth()
            .height(tableHeight)
            .padding(vertical = 22.dp, horizontal = 18.dp),
        contentAlignment = Alignment.Center
    ) {
        val density = LocalDensity.current
        val minDimDp = min(maxWidth.value, maxHeight.value)
        val tableDiameterDp = (minDimDp * 0.72f).coerceIn(138f, 200f).dp
        val seatOrbitDp = (minDimDp * 0.44f).coerceIn(92f, 128f).dp
        val seatOrbitPx = with(density) { seatOrbitDp.toPx() }

        // Table surface + wooden/neon/royal rim + glowing beam
        Canvas(modifier = Modifier.size(tableDiameterDp)) {
            val center = Offset(size.width / 2f, size.height / 2f)
            val outerR = size.minDimension / 2f

            // Ambient aura
            drawCircle(
                color = (if (isDanger) GameColors.Danger else skin.glow).copy(alpha = 0.28f),
                radius = outerR + 10.dp.toPx(),
                center = center
            )
            // Outer Rim
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(skin.rimLight, skin.rimMid, skin.rimDark),
                    center = Offset(center.x - outerR * 0.22f, center.y - outerR * 0.22f),
                    radius = outerR * 1.25f
                ),
                radius = outerR,
                center = center
            )
            // Inner Felt Surface
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(skin.feltTop, skin.feltBottom),
                    center = center,
                    radius = outerR * 0.80f
                ),
                radius = outerR * 0.78f,
                center = center
            )
            // Dashed inner accent ring
            drawCircle(
                color = (if (isDanger) GameColors.Danger else skin.ringColor).copy(alpha = 0.55f),
                radius = outerR * 0.68f,
                center = center,
                style = Stroke(
                    width = 2.5.dp.toPx(),
                    pathEffect = PathEffect.dashPathEffect(floatArrayOf(12f, 10f))
                )
            )
            // Glowing beam between speaker & opposite guesser
            if (activeSeat != null && partnerSeat != null) {
                val r = outerR * 0.86f
                val a1 = (activeSeat.seatIndex.toDouble() / total) * 2.0 * PI - PI / 2.0
                val a2 = (partnerSeat.seatIndex.toDouble() / total) * 2.0 * PI - PI / 2.0
                val p1 = Offset(center.x + (cos(a1) * r).toFloat(), center.y + (sin(a1) * r).toFloat())
                val p2 = Offset(center.x + (cos(a2) * r).toFloat(), center.y + (sin(a2) * r).toFloat())
                drawLine(
                    color = if (isDanger) GameColors.Danger else GameColors.GoldBright,
                    start = p1,
                    end = p2,
                    strokeWidth = 4.dp.toPx(),
                    pathEffect = PathEffect.dashPathEffect(floatArrayOf(12f, 8f))
                )
            }
        }

        // Center content (clock / round badge)
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(2.dp)
        ) {
            Text(
                text = centerTitle,
                color = if (isDanger) Color(0xFFFF8FA3) else GameColors.GoldBright,
                fontWeight = FontWeight.ExtraBold,
                fontSize = 18.sp
            )
            if (!centerSubtitle.isNullOrBlank()) {
                Text(
                    text = centerSubtitle,
                    color = Color.White.copy(alpha = 0.92f),
                    fontWeight = FontWeight.Bold,
                    fontSize = 11.sp
                )
            }
        }

        // Seated cartoon avatars (strictly inside padded bounds — zero clipping!)
        seats.forEach { seat ->
            val isSpeaker = activeSeat?.seatIndex == seat.seatIndex
            val isGuesser = partnerSeat?.seatIndex == seat.seatIndex
            val angle = (seat.seatIndex.toDouble() / total) * 2.0 * PI - PI / 2.0
            val ox = (cos(angle) * seatOrbitPx).roundToInt()
            val oy = (sin(angle) * seatOrbitPx).roundToInt()

            Box(modifier = Modifier.offset { IntOffset(ox, oy) }) {
                CartoonPlayerAvatar(
                    avatarIndex = seat.avatarIndex,
                    ringColor = seat.teamColor,
                    size = if (isSpeaker || isGuesser) 44.dp else 36.dp,
                    highlighted = isSpeaker || isGuesser,
                    isLeader = isSpeaker,
                    emotion = when {
                        isSpeaker -> AvatarEmotion.EXCITED
                        isGuesser -> AvatarEmotion.HAPPY
                        else -> AvatarEmotion.NORMAL
                    },
                    badgeLabel = when {
                        isSpeaker -> "${seat.playerName.take(5)}·گوینده"
                        isGuesser -> "${seat.playerName.take(5)}·حدس"
                        else -> seat.playerName.take(7)
                    },
                    badgeColor = when {
                        isSpeaker -> if (isDanger) GameColors.Danger else GameColors.GoldBright
                        isGuesser -> GameColors.ElectricBlue
                        else -> Color(0xEE140B28)
                    },
                    badgeInk = if (isSpeaker && !isDanger) GameColors.GoldInk else if (isGuesser) Color(0xFF082F49) else Color.White
                )
            }
        }
    }
}
