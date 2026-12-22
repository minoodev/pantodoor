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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.core.BannerAdSlot
import ir.blpsoft.pantomdoor.data.AdSettings
import ir.blpsoft.pantomdoor.data.Categories
import ir.blpsoft.pantomdoor.data.GameHistoryRecord
import ir.blpsoft.pantomdoor.ui.components.ChunkyGameButton
import ir.blpsoft.pantomdoor.ui.components.GameCard
import ir.blpsoft.pantomdoor.ui.theme.CobaltLip
import ir.blpsoft.pantomdoor.ui.theme.CobaltPrimary
import ir.blpsoft.pantomdoor.ui.theme.CoralAccent
import ir.blpsoft.pantomdoor.ui.theme.CoralLip
import ir.blpsoft.pantomdoor.ui.theme.EmeraldLip
import ir.blpsoft.pantomdoor.ui.theme.EmeraldOk
import ir.blpsoft.pantomdoor.ui.theme.SkyBlue
import ir.blpsoft.pantomdoor.ui.theme.SkyBlueLip
import ir.blpsoft.pantomdoor.ui.theme.SunnyInk
import ir.blpsoft.pantomdoor.ui.theme.SunnyLip
import ir.blpsoft.pantomdoor.ui.theme.SunnyYellow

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
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Theatrical Purple & Gold Game-Show Hero
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(28.dp))
                .background(
                    Brush.verticalGradient(listOf(Color(0xFF3E1C8A), Color(0xFF1D0D4A)))
                )
                .border(2.5.dp, SunnyYellow, RoundedCornerShape(28.dp))
                .padding(20.dp)
        ) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Text("👑  🎭", fontSize = 42.sp)
                Text(
                    text = "پانتوم دور",
                    fontSize = 40.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = SunnyYellow
                )
                Text(
                    text = "مسابقه دورهمی دُور (میز زنده ۲ دقیقه‌ای) و پانتومیم حرفه‌ای\nصندوقچه قفل‌شده ${Categories.toPersianDigits(totalWords)} کلمه فارسی!",
                    style = MaterialTheme.typography.bodyMedium,
                    color = Color(0xFFEDE9FE),
                    textAlign = TextAlign.Center
                )
                ChunkyGameButton(
                    onClick = onOpenDowr,
                    containerColor = SunnyYellow,
                    lipColor = SunnyLip,
                    contentColor = SunnyInk,
                    modifier = Modifier.fillMaxWidth(),
                    height = 56.dp
                ) {
                    Icon(Icons.Default.PlayArrow, contentDescription = null, modifier = Modifier.size(26.dp))
                    Text("شروع بازی دُور!", fontWeight = FontWeight.ExtraBold, fontSize = 19.sp)
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    ChunkyGameButton(
                        onClick = onOpenPantomime,
                        containerColor = CobaltPrimary,
                        lipColor = CobaltLip,
                        modifier = Modifier.weight(1f),
                        height = 48.dp
                    ) {
                        Icon(Icons.Default.TheaterComedy, contentDescription = null, modifier = Modifier.size(19.dp))
                        Text("پانتومیم", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                    }
                    ChunkyGameButton(
                        onClick = onOpenSettings,
                        containerColor = SkyBlue,
                        lipColor = SkyBlueLip,
                        modifier = Modifier.weight(1f),
                        height = 48.dp
                    ) {
                        Icon(Icons.Default.Settings, contentDescription = null, modifier = Modifier.size(19.dp))
                        Text("تنظیمات", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                    }
                }
            }
        }

        // Glowing Mode Cards
        GameCard(
            backgroundColor = Color(0xFF172C7A),
            borderColor = Color(0xFF5BC0FF),
            lipColor = Color(0xFF0D1D59)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(52.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0x335BC0FF))
                        .border(1.5.dp, Color(0xFF5BC0FF), RoundedCornerShape(16.dp)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.Repeat, contentDescription = null, tint = SunnyYellow, modifier = Modifier.size(28.dp))
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text("دُور و دُور پلاس (میز زنده)", fontWeight = FontWeight.ExtraBold, fontSize = 19.sp, color = Color.White)
                    Text(
                        "۴، ۶، ۸ یا ۱۰ نفر (تیم‌های دونفره روبه‌رو) · تایمر ۲ دقیقه‌ای با آهنگ هیجانی · پاس خودکار و جریمه بمب!",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFFDBEAFE)
                    )
                }
            }
            ChunkyGameButton(
                onClick = onOpenDowr,
                containerColor = CoralAccent,
                lipColor = CoralLip,
                modifier = Modifier.fillMaxWidth(),
                height = 48.dp
            ) {
                Text("ورود به میز دُور", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
            }
        }

        GameCard(
            backgroundColor = Color(0xFF42198A),
            borderColor = Color(0xFFC084FC),
            lipColor = Color(0xFF240B52)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(52.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0x33C084FC))
                        .border(1.5.dp, Color(0xFFC084FC), RoundedCornerShape(16.dp)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.TheaterComedy, contentDescription = null, tint = Color(0xFFF5D0FE), modifier = Modifier.size(28.dp))
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text("پانتومیم (ادابازی)", fontWeight = FontWeight.ExtraBold, fontSize = 19.sp, color = Color.White)
                    Text(
                        "۲ تا ۵ تیم با تعداد بازیکن دلخواه (۲ به ۲، ۳ به ۳، ۵ به ۵، سه‌تیمه یا چهارتیمه) · اجرای بی‌صدا!",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFFF3E8FF)
                    )
                }
            }
            ChunkyGameButton(
                onClick = onOpenPantomime,
                containerColor = CobaltPrimary,
                lipColor = CobaltLip,
                modifier = Modifier.fillMaxWidth(),
                height = 48.dp
            ) {
                Text("شروع پانتومیم", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
            }
        }

        // Locked Word Vault Card (zero built-in words exposed!)
        GameCard(
            backgroundColor = Color(0xFF2E165E),
            borderColor = SunnyYellow,
            lipColor = Color(0xFF140730)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(SunnyYellow),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.Lock, contentDescription = null, tint = SunnyInk)
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text("صندوقچه مخفی کلمات", fontWeight = FontWeight.ExtraBold, fontSize = 17.sp, color = SunnyYellow)
                    Text(
                        "کلمات اصلی قفل هستند تا بازی لو نرود؛ کلمه دلخواه خودتان را بسازید!",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFFE9D5FF)
                    )
                }
            }
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(Color(0xAA12072D))
                    .padding(vertical = 10.dp),
                horizontalArrangement = Arrangement.SpaceEvenly
            ) {
                StatCell(Categories.toPersianDigits(totalWords), "کل مخفی", SunnyYellow)
                StatCell(Categories.toPersianDigits(customCount), "کلمات من", Color(0xFF4CF59F))
                StatCell(Categories.toPersianDigits(seenCount), "بازی‌شده", Color(0xFF7DD3FC))
            }
            ChunkyGameButton(
                onClick = onOpenWords,
                containerColor = EmeraldOk,
                lipColor = EmeraldLip,
                modifier = Modifier.fillMaxWidth(),
                height = 48.dp
            ) {
                Icon(Icons.Default.AddCircle, contentDescription = null, modifier = Modifier.size(20.dp))
                Text("افزودن کلمه دلخواه", fontWeight = FontWeight.ExtraBold)
            }
        }

        // Champions History Card
        if (history.isNotEmpty()) {
            GameCard(
                backgroundColor = Color(0xFF281259),
                borderColor = SunnyYellow.copy(alpha = 0.8f),
                lipColor = Color(0xFF10062B)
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
                        Icon(Icons.Default.EmojiEvents, contentDescription = null, tint = SunnyYellow)
                        Text("تالار قهرمانان", fontWeight = FontWeight.ExtraBold, fontSize = 17.sp, color = SunnyYellow)
                    }
                    Text(
                        text = "${Categories.toPersianDigits(history.size)} مسابقه",
                        style = MaterialTheme.typography.labelSmall,
                        color = Color(0xFFD6C8FF)
                    )
                }
                history.take(4).forEachIndexed { idx, rec ->
                    if (idx > 0) HorizontalDivider(color = Color(0x33A78BFA))
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 6.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text("برنده: ${rec.winnerName}", fontWeight = FontWeight.Bold, color = Color.White)
                            Text(
                                text = "${if (rec.mode.startsWith("DOWR")) "دُور" else "پانتومیم"} · ${Categories.toPersianDigits(rec.teams.size)} تیم",
                                style = MaterialTheme.typography.labelSmall,
                                color = Color(0xFFD6C8FF)
                            )
                        }
                        Text(
                            text = "${Categories.toPersianDigits(rec.totalWordsPlayed)} کلمه",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = SunnyYellow
                        )
                    }
                }
            }
        }

        BannerAdSlot(
            adSettings = adSettings,
            placement = "home_bottom",
            onConfigureClick = onOpenSettings
        )
    }
}

@Composable
private fun StatCell(value: String, label: String, color: Color) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(value, fontWeight = FontWeight.ExtraBold, fontSize = 20.sp, color = color)
        Text(label, style = MaterialTheme.typography.labelSmall, color = Color(0xFFD6C8FF))
    }
}
