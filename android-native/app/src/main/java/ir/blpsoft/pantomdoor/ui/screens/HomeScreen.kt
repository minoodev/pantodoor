package ir.blpsoft.pantomdoor.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AddCircle
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Repeat
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.TheaterComedy
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.R
import ir.blpsoft.pantomdoor.core.BannerAdSlot
import ir.blpsoft.pantomdoor.data.AdSettings
import ir.blpsoft.pantomdoor.data.Categories
import ir.blpsoft.pantomdoor.data.GameHistoryRecord
import ir.blpsoft.pantomdoor.designsystem.avatars.CartoonPlayerAvatar
import ir.blpsoft.pantomdoor.designsystem.buttons.DsGameButton
import ir.blpsoft.pantomdoor.designsystem.buttons.GameButtonVariant
import ir.blpsoft.pantomdoor.designsystem.components.DsStageCard
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors

@Composable
fun HomeScreen(
    totalWords: Int,
    customCount: Int,
    seenCount: Int,
    history: List<GameHistoryRecord>,
    adSettings: AdSettings,
    onOpenPantomime: () -> Unit,
    onOpenDowr: () -> Unit,
    onOpenWords: () -> Unit,
    onOpenSettings: () -> Unit
) {
    val latestTeams = history.firstOrNull()?.teams.orEmpty()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Compact 3D Theatrical Entry Card matching image_cc881429.png
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(28.dp))
                .background(Color(0xFF14082E))
                .border(2.5.dp, GameColors.GoldBright, RoundedCornerShape(28.dp))
        ) {
            Column(modifier = Modifier.fillMaxWidth()) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .aspectRatio(16f / 10f)
                ) {
                    Image(
                        painter = painterResource(id = R.drawable.hero_logo_stage),
                        contentDescription = "دور و پانتومیم",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize()
                    )
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(
                                Brush.verticalGradient(
                                    colors = listOf(Color.Transparent, Color(0x5512062B), Color(0xF512062B))
                                )
                            )
                    )
                    Column(
                        modifier = Modifier
                            .align(Alignment.BottomCenter)
                            .padding(bottom = 12.dp, start = 12.dp, end = 12.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = "دور",
                            fontSize = 54.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = GameColors.GoldBright,
                            lineHeight = 56.sp
                        )
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .background(
                                    Brush.horizontalGradient(
                                        listOf(Color(0xFF5B21B6), Color(0xFF8B35FF), Color(0xFF5B21B6))
                                    )
                                )
                                .border(1.5.dp, Color(0xFFE9D5FF), RoundedCornerShape(12.dp))
                                .padding(horizontal = 20.dp, vertical = 4.dp)
                        ) {
                            Text(
                                text = "دور و پانتومیم",
                                color = Color.White,
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 16.sp
                            )
                        }
                        Row(
                            modifier = Modifier.padding(top = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                        ) {
                            Icon(
                                Icons.Default.Lock,
                                contentDescription = null,
                                tint = GameColors.GoldBright,
                                modifier = Modifier.size(13.dp)
                            )
                            Text(
                                text = "${Categories.toPersianDigits(totalWords)} کلمه مخفی · آفلاین",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFFFFE899)
                            )
                        }
                    }
                }

                // Glossy 3D Button Stack matching reference UI kit
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Brush.verticalGradient(listOf(Color(0xFF1A0B3B), Color(0xFF0F0524))))
                        .padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    DsGameButton(
                        onClick = onOpenDowr,
                        variant = GameButtonVariant.PRIMARY_GOLD,
                        modifier = Modifier.fillMaxWidth(),
                        height = 56.dp
                    ) {
                        Icon(Icons.Default.PlayArrow, contentDescription = null, modifier = Modifier.size(28.dp))
                        Text("شروع بازی", fontWeight = FontWeight.ExtraBold, fontSize = 20.sp)
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        DsGameButton(
                            onClick = onOpenDowr,
                            variant = GameButtonVariant.PURPLE,
                            modifier = Modifier.weight(1f),
                            height = 50.dp
                        ) {
                            Icon(Icons.Default.Repeat, contentDescription = null, modifier = Modifier.size(18.dp))
                            Text("دُور میز زنده", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                        }
                        DsGameButton(
                            onClick = onOpenPantomime,
                            variant = GameButtonVariant.SECONDARY_BLUE,
                            modifier = Modifier.weight(1f),
                            height = 50.dp
                        ) {
                            Icon(Icons.Default.TheaterComedy, contentDescription = null, modifier = Modifier.size(18.dp))
                            Text("پانتومیم", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        DsGameButton(
                            onClick = onOpenSettings,
                            variant = GameButtonVariant.SECONDARY_BLUE,
                            modifier = Modifier.weight(1f),
                            height = 44.dp
                        ) {
                            Icon(Icons.Default.Settings, contentDescription = null, modifier = Modifier.size(17.dp))
                            Text("تنظیمات", fontWeight = FontWeight.ExtraBold, fontSize = 12.sp)
                        }
                        DsGameButton(
                            onClick = onOpenWords,
                            variant = GameButtonVariant.SUCCESS,
                            modifier = Modifier.weight(1f),
                            height = 44.dp
                        ) {
                            Icon(Icons.Default.AddCircle, contentDescription = null, modifier = Modifier.size(17.dp))
                            Text("کلمه من (${Categories.toPersianDigits(customCount)})", fontWeight = FontWeight.ExtraBold, fontSize = 12.sp)
                        }
                    }
                }
            }
        }

        // Clean Reference Leaderboard (رتبه | تیم | امتیاز)
        DsStageCard(
            topColor = Color(0xEE2E1563),
            bottomColor = Color(0xF2120829),
            borderColor = GameColors.Gold.copy(alpha = 0.85f),
            lipColor = Color(0xFF0A031A)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(Icons.Default.EmojiEvents, contentDescription = null, tint = GameColors.GoldBright)
                    Text("جدول امتیازات", fontWeight = FontWeight.ExtraBold, fontSize = 17.sp, color = GameColors.GoldBright)
                }
                Text(
                    text = "${Categories.toPersianDigits(history.size)} مسابقه · ${Categories.toPersianDigits(seenCount)} دیده‌شده",
                    style = MaterialTheme.typography.labelSmall,
                    color = GameColors.TextSecondary
                )
            }

            if (latestTeams.isNotEmpty()) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0xAA160A36))
                        .padding(horizontal = 10.dp, vertical = 6.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text("رتبه", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFFFE899))
                    Text("تیم", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFFFE899))
                    Text("امتیاز", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFFFE899))
                }
                latestTeams.forEachIndexed { idx, team ->
                    if (idx > 0) HorizontalDivider(color = Color(0x33A78BFA))
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 6.dp, horizontal = 6.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = if (idx == 0) "👑" else Categories.toPersianDigits(idx + 1),
                            fontSize = if (idx == 0) 18.sp else 14.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = if (idx == 0) GameColors.GoldBright else Color.White
                        )
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            CartoonPlayerAvatar(
                                avatarIndex = idx,
                                ringColor = Color(team.colorHex),
                                size = 30.dp
                            )
                            Text(
                                text = team.name,
                                fontWeight = FontWeight.Bold,
                                color = Color.White,
                                fontSize = 13.sp
                            )
                        }
                        Text(
                            text = Categories.toPersianDigits(team.score),
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 16.sp,
                            color = if (idx == 0) GameColors.GoldBright else Color.White
                        )
                    }
                }
            } else {
                Text(
                    text = "اولین میز دُور یا مسابقه پانتومیم را شروع کنید تا رتبه تیم‌ها اینجا ثبت شود.",
                    style = MaterialTheme.typography.bodySmall,
                    color = GameColors.TextSecondary,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp)
                )
            }
        }

        BannerAdSlot(
            adSettings = adSettings,
            placement = "home_bottom",
            onConfigureClick = onOpenSettings
        )
    }
}
