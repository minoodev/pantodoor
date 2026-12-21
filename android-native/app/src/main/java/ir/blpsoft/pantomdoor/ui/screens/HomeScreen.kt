package ir.blpsoft.pantomdoor.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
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
import ir.blpsoft.pantomdoor.data.WordEntry
import ir.blpsoft.pantomdoor.ui.theme.CobaltPrimary
import ir.blpsoft.pantomdoor.ui.theme.CoralAccent

@Composable
fun HomeScreen(
    totalWords: Int,
    seenCount: Int,
    dailyWord: WordEntry,
    history: List<GameHistoryRecord>,
    adSettings: AdSettings,
    onOpenPantomime: () -> Unit,
    onOpenDowr: () -> Unit,
    onOpenWords: () -> Unit,
    onOpenSettings: () -> Unit
) {
    var revealDaily by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Hero Card
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(24.dp))
                .background(Color(0xFF111936))
        ) {
            Image(
                painter = painterResource(R.drawable.hero_banner),
                contentDescription = "پانتوم دور",
                contentScale = ContentScale.Crop,
                modifier = Modifier
                    .matchParentSize()
            )
            Box(
                modifier = Modifier
                    .matchParentSize()
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(Color(0xBB111936), Color(0xEE111936))
                        )
                    )
            )
            Column(
                modifier = Modifier.padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text(
                    text = "رایگان · کاملاً آفلاین · ویژه دورهمی",
                    style = MaterialTheme.typography.labelMedium,
                    color = Color(0xFFC7D2FE)
                )
                Text(
                    text = "پانتوم دور",
                    fontSize = 34.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = Color.White
                )
                Text(
                    text = "هر دو بازی پانتومیم (ادابازی) و دُور کلامی تا ۱۰ نفر با بیش از ${Categories.toPersianDigits(totalWords)} کلمه و ضرب‌المثل فارسی.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = Color(0xFFE2E8F0)
                )
                Spacer(modifier = Modifier.height(4.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Button(
                        onClick = onOpenPantomime,
                        colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = CobaltPrimary),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                    ) {
                        Text("شروع پانتومیم", fontWeight = FontWeight.Bold)
                    }
                    Button(
                        onClick = onOpenDowr,
                        colors = ButtonDefaults.buttonColors(containerColor = CoralAccent, contentColor = Color.White),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                    ) {
                        Text("شروع دُور", fontWeight = FontWeight.Bold)
                    }
                }
                Text(
                    text = "${Categories.toPersianDigits(totalWords)} کلمه · ۱۸ دسته‌بندی · ${Categories.toPersianDigits(seenCount)} دیده‌شده",
                    style = MaterialTheme.typography.labelSmall,
                    color = Color(0xFFCBD5E1)
                )
            }
        }

        // Mode Cards
        Text(
            text = "انتخاب حالت بازی",
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold
        )

        ModeBannerCard(
            imageRes = R.drawable.mode_pantomime,
            title = "پانتومیم (ادابازی)",
            subtitle = "۲ تا ۵ تیم · اجرای بی‌صدا · کارت سه‌تایی · دور سرعت · خطا و جدول امتیازات",
            ctaLabel = "ورود به پانتومیم",
            ctaColor = CobaltPrimary,
            onClick = onOpenPantomime
        )

        ModeBannerCard(
            imageRes = R.drawable.mode_dowr,
            title = "دُور کلامی تا ۱۰ نفر",
            subtitle = "توضیح بدون پانتومیم · تیم‌های دونفره و چرخش دایره‌ای · کلمات ممنوعه و بمب زمانی",
            ctaLabel = "ورود به دُور",
            ctaColor = CoralAccent,
            onClick = onOpenDowr
        )

        // Daily Word Challenge
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(18.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text("کلمه امروز", fontWeight = FontWeight.Bold, style = MaterialTheme.typography.titleSmall)
                    Text(
                        text = "${Categories.MAP[dailyWord.category]?.shortTitle ?: "عمومی"} · ${Categories.difficultyLabel(dailyWord.difficulty)}",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(MaterialTheme.colorScheme.surfaceVariant)
                        .padding(vertical = 22.dp, horizontal = 12.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = if (revealDaily) dailyWord.text else "کلمه پنهان است — فقط خودت ببین!",
                        style = if (revealDaily) MaterialTheme.typography.headlineSmall else MaterialTheme.typography.bodyMedium,
                        fontWeight = if (revealDaily) FontWeight.ExtraBold else FontWeight.Medium,
                        textAlign = TextAlign.Center
                    )
                }
                OutlinedButton(
                    onClick = { revealDaily = !revealDaily },
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(44.dp)
                ) {
                    Text(if (revealDaily) "پنهان کردن کلمه" else "نمایش کلمه امروز")
                }
            }
        }

        // Recent History
        if (history.isNotEmpty()) {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("آخرین مسابقات", fontWeight = FontWeight.Bold)
                        Text(
                            text = "${Categories.toPersianDigits(history.size)} بازی",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    history.take(4).forEachIndexed { idx, rec ->
                        if (idx > 0) HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text("برنده: ${rec.winnerName}", fontWeight = FontWeight.SemiBold)
                                Text(
                                    text = "${if (rec.mode == "DOWR") "دُور کلامی" else "پانتومیم"} · ${Categories.toPersianDigits(rec.teams.size)} تیم",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Text(
                                text = "${Categories.toPersianDigits(rec.totalWordsPlayed)} کلمه",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }
        }

        OutlinedButton(
            onClick = onOpenWords,
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier
                .fillMaxWidth()
                .height(46.dp)
        ) {
            Text("مشاهده و جستجوی ${Categories.toPersianDigits(totalWords)} کلمه")
        }

        BannerAdSlot(
            adSettings = adSettings,
            placement = "home_bottom",
            onConfigureClick = onOpenSettings
        )
    }
}

@Composable
private fun ModeBannerCard(
    imageRes: Int,
    title: String,
    subtitle: String,
    ctaLabel: String,
    ctaColor: Color,
    onClick: () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
    ) {
        Column {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .aspectRatio(16f / 9f)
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
                            Brush.verticalGradient(listOf(Color.Transparent, Color(0xCC000000)))
                        )
                )
                Text(
                    text = title,
                    color = Color.White,
                    fontSize = 24.sp,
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
                Button(
                    onClick = onClick,
                    colors = ButtonDefaults.buttonColors(containerColor = ctaColor, contentColor = Color.White),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(48.dp)
                ) {
                    Text(ctaLabel, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}
