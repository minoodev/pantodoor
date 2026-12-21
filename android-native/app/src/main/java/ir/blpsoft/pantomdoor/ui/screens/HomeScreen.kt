package ir.blpsoft.pantomdoor.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AddCircle
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Repeat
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.R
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
        // Playful Illustrated Hero Banner
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(28.dp))
                .background(SkyBlueLip)
                .padding(bottom = 6.dp)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(28.dp))
                    .background(
                        Brush.verticalGradient(listOf(Color(0xFF289AFF), SkyBlue))
                    )
            ) {
                Column {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .aspectRatio(16f / 9f)
                    ) {
                        Image(
                            painter = painterResource(R.drawable.hero_banner),
                            contentDescription = "پانتوم دور",
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize()
                        )
                        Box(
                            modifier = Modifier
                                .matchParentSize()
                                .background(
                                    Brush.verticalGradient(
                                        listOf(Color.Transparent, Color(0xBB0C4A94))
                                    )
                                )
                        )
                        Column(
                            modifier = Modifier
                                .align(Alignment.BottomStart)
                                .padding(16.dp)
                        ) {
                            Text(
                                text = "رایگان · آفلاین · مخصوص دورهمی",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFFFFF3B0)
                            )
                            Text(
                                text = "پانتوم دور",
                                fontSize = 36.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = Color.White
                            )
                        }
                    }

                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Text(
                            text = "پانتومیم (ادابازی) + دُور کلاسیک و دُور پلاس تا ۱۰ نفر با صندوقچه قفل‌شده ${Categories.toPersianDigits(totalWords)} کلمه فارسی!",
                            style = MaterialTheme.typography.bodyMedium,
                            fontWeight = FontWeight.Medium,
                            color = Color.White
                        )
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            ChunkyGameButton(
                                onClick = onOpenPantomime,
                                containerColor = SunnyYellow,
                                lipColor = SunnyLip,
                                contentColor = SunnyInk,
                                modifier = Modifier.weight(1f),
                                height = 48.dp
                            ) {
                                Icon(Icons.Default.TheaterComedy, contentDescription = null, modifier = Modifier.size(20.dp))
                                Text("پانتومیم", fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                            }
                            ChunkyGameButton(
                                onClick = onOpenDowr,
                                containerColor = CoralAccent,
                                lipColor = CoralLip,
                                modifier = Modifier.weight(1f),
                                height = 48.dp
                            ) {
                                Icon(Icons.Default.Repeat, contentDescription = null, modifier = Modifier.size(20.dp))
                                Text("شروع دُور", fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                            }
                        }
                    }
                }
            }
        }

        // Playful Mode Cards
        ModeBannerCard(
            imageRes = R.drawable.mode_pantomime,
            title = "پانتومیم (ادابازی)",
            subtitle = "۲ تا ۵ تیم · اجرای بی‌صدا · انتخاب از ۳ کارت (ساده، متوسط، سخت) · دور سرعت",
            ctaLabel = "بازی پانتومیم",
            ctaColor = CobaltPrimary,
            lipColor = CobaltLip,
            borderColor = Color(0xFFC9D8FF),
            onClick = onOpenPantomime
        )

        ModeBannerCard(
            imageRes = R.drawable.mode_dowr,
            title = "دُور و دُور پلاس",
            subtitle = "۴، ۶، ۸ یا ۱۰ نفر (تیم‌های دونفره) · دُور کلاسیک (کمترین زمان) و دُور پلاس (۶۰ ثانیه سرعت)",
            ctaLabel = "بازی دُور",
            ctaColor = CoralAccent,
            lipColor = CoralLip,
            borderColor = Color(0xFFFFD3B8),
            onClick = onOpenDowr
        )

        // Locked Word Vault Card (zero built-in words exposed!)
        GameCard(
            borderColor = Color(0xFFADEACD),
            lipColor = EmeraldOk
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0xFFE3FCF0)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.Lock, contentDescription = null, tint = EmeraldOk)
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text("صندوقچه مخفی کلمات", fontWeight = FontWeight.ExtraBold, fontSize = 17.sp)
                    Text(
                        "کلمات اصلی قفل هستند تا بازی لو نرود؛ کلمه دلخواه خودتان را اضافه کنید!",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(MaterialTheme.colorScheme.surfaceVariant)
                    .padding(vertical = 10.dp),
                horizontalArrangement = Arrangement.SpaceEvenly
            ) {
                StatCell(Categories.toPersianDigits(totalWords), "کل مخفی", EmeraldOk)
                StatCell(Categories.toPersianDigits(customCount), "کلمات من", SkyBlue)
                StatCell(Categories.toPersianDigits(seenCount), "بازی‌شده", CoralAccent)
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
                borderColor = Color(0xFFFFE399),
                lipColor = SunnyYellow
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
                        Icon(Icons.Default.EmojiEvents, contentDescription = null, tint = SunnyLip)
                        Text("تالار قهرمانان", fontWeight = FontWeight.ExtraBold, fontSize = 17.sp)
                    }
                    Text(
                        text = "${Categories.toPersianDigits(history.size)} مسابقه",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                history.take(4).forEachIndexed { idx, rec ->
                    if (idx > 0) HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 6.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text("برنده: ${rec.winnerName}", fontWeight = FontWeight.Bold)
                            Text(
                                text = "${if (rec.mode.startsWith("DOWR")) "دُور" else "پانتومیم"} · ${Categories.toPersianDigits(rec.teams.size)} تیم",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Text(
                            text = "${Categories.toPersianDigits(rec.totalWordsPlayed)} کلمه",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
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
        Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun ModeBannerCard(
    imageRes: Int,
    title: String,
    subtitle: String,
    ctaLabel: String,
    ctaColor: Color,
    lipColor: Color,
    borderColor: Color,
    onClick: () -> Unit
) {
    GameCard(
        borderColor = borderColor,
        lipColor = ctaColor,
        contentPadding = PaddingValues(0.dp)
    ) {
        Column {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .aspectRatio(4f / 3f)
                    .clip(RoundedCornerShape(topStart = 22.dp, topEnd = 22.dp))
            ) {
                Image(
                    painter = painterResource(imageRes),
                    contentDescription = title,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize()
                )
                Box(
                    modifier = Modifier
                        .matchParentSize()
                        .background(
                            Brush.verticalGradient(listOf(Color.Transparent, Color(0xCC0D1838)))
                        )
                )
                Text(
                    text = title,
                    color = Color.White,
                    fontSize = 25.sp,
                    fontWeight = FontWeight.ExtraBold,
                    modifier = Modifier
                        .align(Alignment.BottomStart)
                        .padding(16.dp)
                )
            }
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                ChunkyGameButton(
                    onClick = onClick,
                    containerColor = ctaColor,
                    lipColor = lipColor,
                    modifier = Modifier.fillMaxWidth(),
                    height = 48.dp
                ) {
                    Text(ctaLabel, fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
                }
            }
        }
    }
}
