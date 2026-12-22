package ir.blpsoft.pantomdoor.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.Group
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.data.Categories
import ir.blpsoft.pantomdoor.data.GameHistoryRecord
import ir.blpsoft.pantomdoor.designsystem.avatars.CartoonPlayerAvatar
import ir.blpsoft.pantomdoor.designsystem.buttons.DsGameButton
import ir.blpsoft.pantomdoor.designsystem.buttons.GameButtonVariant
import ir.blpsoft.pantomdoor.designsystem.components.DsIconBadgeButton
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors

@Composable
fun ScoresScreen(
    history: List<GameHistoryRecord>,
    onStartNewGame: () -> Unit,
    onClearHistory: () -> Unit
) {
    val latest = history.firstOrNull()
    val latestTeams = latest?.teams.orEmpty()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 14.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(22.dp))
                .background(
                    Brush.linearGradient(
                        listOf(Color(0xFFFFF2A6), Color(0xFFEAB308), Color(0xFF9A5B06), Color(0xFFFACC15))
                    )
                )
                .padding(3.dp)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(19.dp))
                    .background(Brush.verticalGradient(listOf(Color(0xFF351870), Color(0xFF1A0A3E))))
                    .padding(16.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.EmojiEvents,
                    contentDescription = null,
                    tint = GameColors.GoldBright,
                    modifier = Modifier.size(44.dp)
                )
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        text = "جدول امتیازات",
                        fontSize = 24.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color(0xFFFFF3B0)
                    )
                    Text(
                        text = "${Categories.toPersianDigits(history.size)} مسابقه ثبت‌شده",
                        fontSize = 11.5.sp,
                        fontWeight = FontWeight.Bold,
                        color = GameColors.TextSecondary
                    )
                }

                if (latestTeams.isNotEmpty()) {
                    latestTeams.forEachIndexed { idx, team ->
                        val (bgStart, bgEnd, borderCol) = when (idx) {
                            0 -> Triple(Color(0xFF1D68E6), Color(0xFF0F2764), Color(0xFFFACC15))
                            1 -> Triple(Color(0xFFDB2777), Color(0xFF700B38), Color(0xFFFBCFE8))
                            2 -> Triple(Color(0xFFD97706), Color(0xFF652B06), Color(0xFFFDE68A))
                            3 -> Triple(Color(0xFF7C3AED), Color(0xFF340C62), Color(0xFFDDD6FE))
                            else -> Triple(Color(0xFF059669), Color(0xFF042F2E), Color(0xFFA7F3D0))
                        }
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(Brush.horizontalGradient(listOf(bgStart, bgEnd)))
                                .border(2.dp, borderCol, RoundedCornerShape(16.dp))
                                .padding(horizontal = 12.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(34.dp)
                                    .clip(CircleShape)
                                    .background(Color.Black.copy(alpha = 0.28f))
                                    .border(1.5.dp, Color(0xFFFDE68A), CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                if (idx <= 2) {
                                    Icon(
                                        imageVector = if (idx == 0) Icons.Rounded.EmojiEvents else Icons.Rounded.Star,
                                        contentDescription = null,
                                        tint = when (idx) {
                                            0 -> GameColors.GoldBright
                                            1 -> Color(0xFFE2E8F0)
                                            else -> Color(0xFFFCD34D)
                                        },
                                        modifier = Modifier.size(18.dp)
                                    )
                                } else {
                                    Text(
                                        text = Categories.toPersianDigits(idx + 1),
                                        color = Color.White,
                                        fontWeight = FontWeight.ExtraBold,
                                        fontSize = 14.sp
                                    )
                                }
                            }
                            CartoonPlayerAvatar(
                                avatarIndex = idx,
                                ringColor = Color(team.colorHex),
                                size = 34.dp
                            )
                            Text(
                                text = "رتبه ${Categories.toPersianDigits(idx + 1)} · ${team.name}",
                                color = Color.White,
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 13.sp,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                                modifier = Modifier.weight(1f)
                            )
                            Column(horizontalAlignment = Alignment.End) {
                                Text(
                                    text = Categories.toPersianDigits(team.score),
                                    color = Color(0xFFFFF3B0),
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 18.sp
                                )
                                Text(
                                    text = "امتیاز",
                                    color = Color.White.copy(alpha = 0.8f),
                                    fontSize = 9.sp,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }
                } else {
                    Column(
                        modifier = Modifier.padding(vertical = 26.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Group,
                            contentDescription = null,
                            tint = Color(0x99C4B5FD),
                            modifier = Modifier.size(44.dp)
                        )
                        Text(
                            text = "هنوز مسابقه‌ای ثبت نشده",
                            color = Color.White,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 15.sp
                        )
                        Text(
                            text = "یک بازی دور یا پانتومیم شروع کنید تا رتبه‌ها اینجا ثبت شود.",
                            color = GameColors.TextSecondary,
                            fontSize = 12.sp,
                            textAlign = TextAlign.Center
                        )
                    }
                }

                DsIconBadgeButton(
                    text = "شروع مسابقه جدید",
                    icon = Icons.Rounded.PlayArrow,
                    variant = GameButtonVariant.PRIMARY_GOLD,
                    onClick = onStartNewGame,
                    modifier = Modifier.fillMaxWidth(),
                    height = 52.dp,
                    fontSizeSp = 17
                )
                if (history.isNotEmpty()) {
                    DsGameButton(
                        onClick = onClearHistory,
                        variant = GameButtonVariant.DANGER,
                        height = 42.dp,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Icon(Icons.Rounded.Delete, contentDescription = null, modifier = Modifier.size(16.dp))
                        Text("پاک کردن تاریخچه امتیازات", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                    }
                }
            }
        }
    }
}
