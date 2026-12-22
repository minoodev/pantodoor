package ir.blpsoft.pantomdoor.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.data.Team
import ir.blpsoft.pantomdoor.ui.theme.CrimsonFoul
import ir.blpsoft.pantomdoor.ui.theme.SunnyYellow
import ir.blpsoft.pantomdoor.ui.theme.TableFeltBottom
import ir.blpsoft.pantomdoor.ui.theme.TableFeltTop
import ir.blpsoft.pantomdoor.ui.theme.TableWoodDark
import ir.blpsoft.pantomdoor.ui.theme.TableWoodLight
import ir.blpsoft.pantomdoor.ui.theme.TableWoodMid
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

data class DowrTableSeat(
    val seatIndex: Int,
    val teamIndex: Int,
    val partnerSeatIndex: Int,
    val playerName: String,
    val teamName: String,
    val teamColor: Color
)

/**
 * Seats 2-person teams strictly opposite each other around the warm wooden table.
 */
fun buildDowrTableSeats(teams: List<Team>): List<DowrTableSeat> {
    val pairCount = teams.size.coerceAtLeast(1)
    val totalSeats = pairCount * 2
    val seats = ArrayList<DowrTableSeat>(totalSeats)
    for (i in 0 until totalSeats) {
        val teamIdx = i % pairCount
        val team = teams[teamIdx]
        val memberIdx = if (i < pairCount) 0 else 1
        val name = team.members.getOrElse(memberIdx) { team.name }
        val partnerSeat = (i + pairCount) % totalSeats
        seats.add(
            DowrTableSeat(
                seatIndex = i,
                teamIndex = teamIdx,
                partnerSeatIndex = partnerSeat,
                playerName = name,
                teamName = team.name,
                teamColor = Color(team.colorHex)
            )
        )
    }
    return seats
}

@Composable
fun DowrRoundTable(
    teams: List<Team>,
    activeSeatIndex: Int? = null,
    isDanger: Boolean = false,
    centerTitle: String = "میز دُور",
    centerSubtitle: String? = null,
    tableHeight: Dp = 250.dp
) {
    val seats = buildDowrTableSeats(teams)
    val total = seats.size.coerceAtLeast(1)
    val activeSeat = activeSeatIndex?.let { seats.getOrNull(it % total) }
    val partnerSeat = activeSeat?.let { seats.getOrNull(it.partnerSeatIndex) }
    val radiusDp = 96.dp

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(tableHeight),
        contentAlignment = Alignment.Center
    ) {
        // Warm wooden table rim + glowing purple felt interior + connecting beam
        Canvas(modifier = Modifier.size(214.dp)) {
            val center = Offset(size.width / 2f, size.height / 2f)
            val outerR = size.minDimension / 2f - 4.dp.toPx()

            // Outer glow
            drawCircle(
                color = if (isDanger) CrimsonFoul.copy(alpha = 0.42f) else SunnyYellow.copy(alpha = 0.25f),
                radius = outerR + 6.dp.toPx(),
                center = center
            )
            // Wooden table rim
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(TableWoodLight, TableWoodMid, TableWoodDark),
                    center = Offset(center.x - 24f, center.y - 24f),
                    radius = outerR * 1.2f
                ),
                radius = outerR,
                center = center
            )
            // Felt interior
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(TableFeltTop, TableFeltBottom),
                    center = center,
                    radius = outerR * 0.80f
                ),
                radius = outerR * 0.78f,
                center = center
            )
            // Inner gold dashed ring
            drawCircle(
                color = if (isDanger) CrimsonFoul.copy(alpha = 0.75f) else SunnyYellow.copy(alpha = 0.45f),
                radius = outerR * 0.69f,
                center = center,
                style = Stroke(
                    width = 3.dp.toPx(),
                    pathEffect = PathEffect.dashPathEffect(floatArrayOf(12f, 10f))
                )
            )
            // Glowing beam between Speaker and opposite Guesser
            if (activeSeat != null && partnerSeat != null) {
                val r = outerR * 0.86f
                val a1 = (activeSeat.seatIndex.toDouble() / total) * 2.0 * PI - PI / 2.0
                val a2 = (partnerSeat.seatIndex.toDouble() / total) * 2.0 * PI - PI / 2.0
                val p1 = Offset(center.x + (cos(a1) * r).toFloat(), center.y + (sin(a1) * r).toFloat())
                val p2 = Offset(center.x + (cos(a2) * r).toFloat(), center.y + (sin(a2) * r).toFloat())
                drawLine(
                    color = if (isDanger) CrimsonFoul else SunnyYellow,
                    start = p1,
                    end = p2,
                    strokeWidth = 5.dp.toPx(),
                    pathEffect = PathEffect.dashPathEffect(floatArrayOf(14f, 8f))
                )
            }
        }

        // Center badge
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(2.dp)
        ) {
            Text(
                text = centerTitle,
                color = if (isDanger) Color(0xFFFF8FA3) else SunnyYellow,
                fontWeight = FontWeight.ExtraBold,
                fontSize = 16.sp
            )
            if (!centerSubtitle.isNullOrBlank()) {
                Text(
                    text = centerSubtitle,
                    color = Color.White.copy(alpha = 0.9f),
                    fontWeight = FontWeight.Bold,
                    fontSize = 11.sp
                )
            }
        }

        // Seated player avatars around the table
        seats.forEach { seat ->
            val isSpeaker = activeSeat?.seatIndex == seat.seatIndex
            val isGuesser = partnerSeat?.seatIndex == seat.seatIndex
            val angle = (seat.seatIndex.toDouble() / total) * 2.0 * PI - PI / 2.0
            val densityPx = androidx.compose.ui.platform.LocalDensity.current.density
            val rPx = radiusDp.value * densityPx
            val ox = (cos(angle) * rPx).roundToInt()
            val oy = (sin(angle) * rPx).roundToInt()

            Column(
                modifier = Modifier.offset { IntOffset(ox, oy) },
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Box(contentAlignment = Alignment.TopCenter) {
                    Box(
                        modifier = Modifier
                            .size(if (isSpeaker) 44.dp else 38.dp)
                            .clip(CircleShape)
                            .background(
                                Brush.verticalGradient(
                                    listOf(seat.teamColor.copy(alpha = 0.95f), seat.teamColor.copy(alpha = 0.65f))
                                )
                            )
                            .border(
                                width = if (isSpeaker || isGuesser) 3.dp else 2.dp,
                                color = when {
                                    isSpeaker -> if (isDanger) CrimsonFoul else SunnyYellow
                                    isGuesser -> Color(0xFF4CF59F)
                                    else -> Color.White.copy(alpha = 0.8f)
                                },
                                shape = CircleShape
                            ),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = seat.playerName.take(1).ifBlank { "?" },
                            color = Color.White,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = if (isSpeaker) 17.sp else 14.sp
                        )
                    }
                    if (isSpeaker) {
                        Text("👑", fontSize = 13.sp, modifier = Modifier.offset(y = (-12).dp))
                    }
                }
                Box(
                    modifier = Modifier
                        .offset(y = (-2).dp)
                        .clip(RoundedCornerShape(8.dp))
                        .background(
                            when {
                                isSpeaker -> if (isDanger) CrimsonFoul else SunnyYellow
                                isGuesser -> Color(0xFF10C469)
                                else -> Color(0xCC12072D)
                            }
                        )
                        .padding(horizontal = 6.dp, vertical = 1.dp)
                ) {
                    Text(
                        text = when {
                            isSpeaker -> "گوینده"
                            isGuesser -> "حدس"
                            else -> seat.playerName.take(6)
                        },
                        color = if (isSpeaker && !isDanger) Color(0xFF361800) else Color.White,
                        fontSize = 9.sp,
                        fontWeight = FontWeight.ExtraBold,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
        }
    }
}
