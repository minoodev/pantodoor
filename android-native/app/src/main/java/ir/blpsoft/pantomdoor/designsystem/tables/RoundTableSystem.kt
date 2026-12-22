package ir.blpsoft.pantomdoor.designsystem.tables

import androidx.annotation.DrawableRes
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.R
import ir.blpsoft.pantomdoor.data.Team
import ir.blpsoft.pantomdoor.designsystem.avatars.AvatarEmotion
import ir.blpsoft.pantomdoor.designsystem.avatars.CartoonPlayerAvatar
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

enum class TableSkin(
    val titleFa: String,
    @DrawableRes val drawableRes: Int,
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
        R.drawable.table_classic_wood_3d,
        Color(0xFFFFCA7A), Color(0xFFD97E2A), Color(0xFF592504),
        Color(0xFF8F47B8), Color(0xFF240D4A),
        GameColors.Gold, Color(0xFFFFE047)
    ),
    NEON_CYBER(
        "نئون آینده‌نگر",
        R.drawable.table_neon_cyber_3d,
        Color(0xFF67E8F9), Color(0xFF8B35FF), Color(0xFF0B0618),
        Color(0xFF1E293B), Color(0xFF06030F),
        GameColors.ElectricBlue, GameColors.ElectricBlue
    ),
    ROYAL_FANTASY(
        "سنگی سلطنتی",
        R.drawable.table_royal_stone_3d,
        Color(0xFFFFF2A6), Color(0xFFFFB52E), Color(0xFF451A03),
        Color(0xFF64748B), Color(0xFF1E293B),
        GameColors.GoldBright, Color(0xFFFFE047)
    ),
    COZY_CAFE(
        "کازینو سبز",
        R.drawable.table_green_felt_3d,
        Color(0xFF6EE7B7), Color(0xFF10B981), Color(0xFF064E3B),
        Color(0xFF059669), Color(0xFF022C22),
        Color(0xFF34D399), Color(0xFF6EE7B7)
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
 * Real 3D Isometric Perspective Round Table with chairs supporting 4, 6, 8, or 10 seats and 4 skins.
 * Generous top clearance guarantees player avatars, speaker tags, and golden crowns NEVER clip
 * under the top action bar!
 */
@Composable
fun DsRoundTable(
    teams: List<Team>,
    skin: TableSkin = TableSkin.CLASSIC_WOOD,
    activeSeatIndex: Int? = null,
    isDanger: Boolean = false,
    centerTitle: String = "میز دُور",
    centerSubtitle: String? = null,
    tableHeight: Dp = 300.dp
) {
    val seats = buildDsTableSeats(teams)
    val total = seats.size.coerceAtLeast(1)
    val activeSeat = activeSeatIndex?.let { seats.getOrNull(it % total) }
    val partnerSeat = activeSeat?.let { seats.getOrNull(it.partnerSeatIndex) }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxWidth()
            .height(tableHeight)
            .padding(top = 34.dp, bottom = 18.dp, start = 14.dp, end = 14.dp),
        contentAlignment = Alignment.Center
    ) {
        val density = LocalDensity.current
        val wPx = with(density) { maxWidth.toPx() }
        val hPx = with(density) { maxHeight.toPx() }
        val rxPx = wPx * 0.39f
        val ryPx = hPx * 0.38f
        val centerOffsetYPx = hPx * 0.04f

        // Real 3D Table Image with chairs & subtle readability vignette
        Box(
            modifier = Modifier
                .fillMaxSize()
                .clip(RoundedCornerShape(24.dp))
                .border(
                    width = 2.5.dp,
                    color = if (isDanger) GameColors.Danger else skin.ringColor.copy(alpha = 0.7f),
                    shape = RoundedCornerShape(24.dp)
                )
        ) {
            Image(
                painter = painterResource(id = skin.drawableRes),
                contentDescription = skin.titleFa,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize()
            )
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.radialGradient(
                            colors = listOf(
                                Color(0x8012072B),
                                Color(0x2812072B),
                                Color(0x990B0618)
                            )
                        )
                    )
            )
        }

        // Dashed glowing laser beam connecting Speaker <-> Opposite Guesser
        if (activeSeat != null && partnerSeat != null) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                val cx = size.width / 2f
                val cy = size.height / 2f + centerOffsetYPx
                val a1 = (activeSeat.seatIndex.toDouble() / total) * 2.0 * PI - PI / 2.0
                val a2 = (partnerSeat.seatIndex.toDouble() / total) * 2.0 * PI - PI / 2.0
                val p1 = Offset(cx + (cos(a1) * rxPx).toFloat(), cy + (sin(a1) * ryPx).toFloat())
                val p2 = Offset(cx + (cos(a2) * rxPx).toFloat(), cy + (sin(a2) * ryPx).toFloat())
                drawLine(
                    color = if (isDanger) GameColors.Danger else GameColors.GoldBright,
                    start = p1,
                    end = p2,
                    strokeWidth = 3.5.dp.toPx(),
                    pathEffect = PathEffect.dashPathEffect(floatArrayOf(12f, 8f))
                )
            }
        }

        // Crisp center glassmorphic clock/round badge
        Column(
            modifier = Modifier
                .clip(RoundedCornerShape(18.dp))
                .background(Color(0xD914082E))
                .border(
                    width = 1.5.dp,
                    color = if (isDanger) GameColors.Danger else GameColors.GoldBright.copy(alpha = 0.75f),
                    shape = RoundedCornerShape(18.dp)
                )
                .padding(horizontal = 16.dp, vertical = 8.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(2.dp)
        ) {
            Text(
                text = centerTitle,
                color = if (isDanger) Color(0xFFFF8FA3) else GameColors.GoldBright,
                fontWeight = FontWeight.ExtraBold,
                fontSize = 19.sp
            )
            if (!centerSubtitle.isNullOrBlank()) {
                Text(
                    text = centerSubtitle,
                    color = Color.White.copy(alpha = 0.94f),
                    fontWeight = FontWeight.Bold,
                    fontSize = 11.sp
                )
            }
        }

        // Seated cartoon avatars positioned elliptically around the 3D chairs
        seats.forEach { seat ->
            val isSpeaker = activeSeat?.seatIndex == seat.seatIndex
            val isGuesser = partnerSeat?.seatIndex == seat.seatIndex
            val angle = (seat.seatIndex.toDouble() / total) * 2.0 * PI - PI / 2.0
            val ox = (cos(angle) * rxPx).roundToInt()
            val oy = (centerOffsetYPx + sin(angle) * ryPx).roundToInt()

            Box(modifier = Modifier.offset { IntOffset(ox, oy) }) {
                CartoonPlayerAvatar(
                    avatarIndex = seat.avatarIndex,
                    ringColor = seat.teamColor,
                    size = if (isSpeaker || isGuesser) 42.dp else 34.dp,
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
