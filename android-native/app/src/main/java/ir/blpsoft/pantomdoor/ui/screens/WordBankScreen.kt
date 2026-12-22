package ir.blpsoft.pantomdoor.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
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
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.data.Categories
import ir.blpsoft.pantomdoor.data.WordRepository
import ir.blpsoft.pantomdoor.designsystem.buttons.DsGameButton
import ir.blpsoft.pantomdoor.designsystem.buttons.GameButtonVariant
import ir.blpsoft.pantomdoor.designsystem.components.DsJewelFrame
import ir.blpsoft.pantomdoor.designsystem.components.JewelFrameTone
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors
import ir.blpsoft.pantomdoor.ui.theme.CrimsonFoul
import ir.blpsoft.pantomdoor.ui.theme.SunnyInk
import ir.blpsoft.pantomdoor.ui.theme.SunnyYellow

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun WordBankScreen(wordRepo: WordRepository) {
    var refresh by remember { mutableIntStateOf(0) }
    var newWord by remember { mutableStateOf("") }
    var newCategory by remember { mutableStateOf("general") }
    var newDiff by remember { mutableIntStateOf(1) }
    var newForbidden by remember { mutableStateOf("") }
    var showCustomList by remember { mutableStateOf(false) }

    val totalCount = remember(refresh) { wordRepo.getAllWords().size }
    val customWords = remember(refresh) { wordRepo.getCustomWords() }
    val counts = remember(refresh) { wordRepo.getCategoryCounts() }
    val seenCount = remember(refresh) { wordRepo.getSeenIds().size }

    val fieldColors = OutlinedTextFieldDefaults.colors(
        focusedTextColor = Color.White,
        unfocusedTextColor = Color.White,
        focusedLabelColor = GameColors.GoldBright,
        unfocusedLabelColor = Color(0xFFD6C8FF),
        focusedBorderColor = GameColors.GoldBorder,
        unfocusedBorderColor = Color(0x66C084FC),
        cursorColor = GameColors.GoldBright,
        focusedContainerColor = Color(0xFF1F0C47),
        unfocusedContainerColor = Color(0xFF1A093E)
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 110.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Locked Vault Banner (zero built-in words exposed!)
        DsJewelFrame(
            modifier = Modifier.fillMaxWidth(),
            tone = JewelFrameTone.GOLD
        ) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(52.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .background(SunnyYellow),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(Icons.Default.Lock, contentDescription = null, tint = SunnyInk, modifier = Modifier.size(28.dp))
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text("استودیوی افزودن کلمه", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = SunnyYellow)
                        Text(
                            "کلمات اصلی برای حفظ هیجان بازی کاملاً قفل و مخفی هستند. اینجا کلمات اختصاصی خودتان را بسازید!",
                            style = MaterialTheme.typography.bodySmall,
                            color = Color(0xFFEDE9FE)
                        )
                    }
                }
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color(0xAA12072D))
                        .border(1.2.dp, GameColors.GoldBorder.copy(alpha = 0.5f), RoundedCornerShape(14.dp))
                        .padding(vertical = 10.dp),
                    horizontalArrangement = Arrangement.SpaceEvenly
                ) {
                    VaultStat(Categories.toPersianDigits(totalCount), "کل مخفی", SunnyYellow)
                    VaultStat(Categories.toPersianDigits(customWords.size), "کلمات من", Color(0xFF4CF59F))
                    VaultStat(Categories.toPersianDigits(seenCount), "بازی‌شده", Color(0xFF7DD3FC))
                }
            }
        }

        // Custom Word Studio Form + Live Preview
        DsJewelFrame(
            modifier = Modifier.fillMaxWidth(),
            tone = JewelFrameTone.PURPLE
        ) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Text("ساخت کارت کلمه جدید", fontWeight = FontWeight.ExtraBold, fontSize = 18.sp, color = Color.White)
                OutlinedTextField(
                    value = newWord,
                    onValueChange = { newWord = it },
                    label = { Text("متن کلمه یا عبارت") },
                    placeholder = { Text("مثلاً: قورمه‌سبزی با ته‌دیگ") },
                    singleLine = true,
                    colors = fieldColors,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp)
                )
                Text("دسته‌بندی", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = Color(0xFFD6C8FF))
                FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Categories.ALL.forEach { cat ->
                        DsGameButton(
                            onClick = { newCategory = cat.id },
                            variant = if (newCategory == cat.id) GameButtonVariant.PRIMARY_GOLD else GameButtonVariant.GLASS,
                            height = 36.dp,
                            lipHeight = 2.dp,
                            cornerRadius = 11.dp
                        ) {
                            Text(cat.shortTitle, fontSize = 11.5.sp, fontWeight = FontWeight.ExtraBold)
                        }
                    }
                }
                Text("سطح دشواری", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = Color(0xFFD6C8FF))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(1, 2, 3).forEach { d ->
                        DsGameButton(
                            onClick = { newDiff = d },
                            variant = if (newDiff == d) GameButtonVariant.PRIMARY_GOLD else GameButtonVariant.GLASS,
                            modifier = Modifier.weight(1f),
                            height = 40.dp,
                            lipHeight = 3.dp,
                            cornerRadius = 12.dp
                        ) {
                            Text(Categories.difficultyLabel(d), fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                        }
                    }
                }
                OutlinedTextField(
                    value = newForbidden,
                    onValueChange = { newForbidden = it },
                    label = { Text("کلمات ممنوعه دُور (اختیاری، با ویرگول)") },
                    placeholder = { Text("مثلاً: برنج، سبزی، لوبیا") },
                    singleLine = true,
                    colors = fieldColors,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp)
                )
                if (newWord.isNotBlank()) {
                    DsJewelFrame(
                        modifier = Modifier.fillMaxWidth(),
                        tone = JewelFrameTone.GOLD
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Text(
                                Categories.MAP[newCategory]?.shortTitle ?: "عمومی",
                                style = MaterialTheme.typography.labelSmall,
                                color = Color(0xFF7DD3FC),
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                newWord.trim(),
                                fontSize = 22.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = SunnyYellow,
                                textAlign = TextAlign.Center
                            )
                        }
                    }
                }
                DsGameButton(
                    onClick = {
                        val cleaned = newWord.trim()
                        if (cleaned.isNotEmpty()) {
                            val forb = newForbidden.split("،", ",").map { it.trim() }.filter { it.isNotEmpty() }
                            wordRepo.addCustomWord(cleaned, newCategory, newDiff, forb)
                            newWord = ""
                            newForbidden = ""
                            refresh++
                        }
                    },
                    enabled = newWord.isNotBlank(),
                    variant = GameButtonVariant.SUCCESS,
                    modifier = Modifier.fillMaxWidth(),
                    height = 54.dp
                ) {
                    Icon(Icons.Default.AddCircle, contentDescription = null)
                    Text("افزودن به صندوقچه بازی", fontWeight = FontWeight.ExtraBold)
                }
            }
        }

        if (seenCount > 0) {
            DsGameButton(
                onClick = {
                    wordRepo.resetSeen()
                    refresh++
                },
                variant = GameButtonVariant.SECONDARY_BLUE,
                modifier = Modifier.fillMaxWidth(),
                height = 48.dp
            ) {
                Icon(Icons.Default.Refresh, contentDescription = null)
                Text("بازنشانی ${Categories.toPersianDigits(seenCount)} کلمه بازی‌شده", fontWeight = FontWeight.ExtraBold)
            }
        }

        // User's custom words ONLY (hidden by default before passing phone!)
        DsJewelFrame(
            modifier = Modifier.fillMaxWidth(),
            tone = JewelFrameTone.PURPLE
        ) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("کلمات دلخواه من (${Categories.toPersianDigits(customWords.size)})", fontWeight = FontWeight.ExtraBold, color = Color.White)
                    if (customWords.isNotEmpty()) {
                        IconButton(onClick = { showCustomList = !showCustomList }) {
                            Icon(
                                if (showCustomList) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                                contentDescription = "نمایش یا مخفی",
                                tint = SunnyYellow
                            )
                        }
                    }
                }
                if (customWords.isEmpty()) {
                    Text(
                        "هنوز کلمه اختصاصی اضافه نکرده‌اید.",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFFD6C8FF)
                    )
                } else if (!showCustomList) {
                    Text(
                        "برای جلوگیری از لو رفتن کلمات موقع پاس گوشی، ${Categories.toPersianDigits(customWords.size)} کلمه شما مخفی است.",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFFD6C8FF)
                    )
                } else {
                    customWords.forEachIndexed { idx, w ->
                        if (idx > 0) HorizontalDivider(color = Color(0x33A78BFA))
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 6.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(w.text, fontWeight = FontWeight.Bold, color = Color.White)
                                Text(
                                    "${Categories.MAP[w.category]?.shortTitle ?: "عمومی"} · ${Categories.difficultyLabel(w.difficulty)}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = Color(0xFFD6C8FF)
                                )
                            }
                            IconButton(onClick = {
                                wordRepo.deleteCustomWord(w.id)
                                refresh++
                            }) {
                                Icon(Icons.Default.Delete, contentDescription = "حذف", tint = CrimsonFoul)
                            }
                        }
                    }
                }
            }
        }

        // Locked Category Counts Grid (Zero built-in words shown!)
        DsJewelFrame(
            modifier = Modifier.fillMaxWidth(),
            tone = JewelFrameTone.BLUE
        ) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text("موجودی قفل‌شده دسته‌بندی‌ها", fontWeight = FontWeight.ExtraBold, color = SunnyYellow)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Categories.ALL.forEach { cat ->
                        Row(
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .background(Color(0xAA0D1A4F))
                                .border(1.dp, GameColors.GoldBorder.copy(alpha = 0.45f), RoundedCornerShape(12.dp))
                                .padding(horizontal = 10.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Icon(Icons.Default.Lock, contentDescription = null, modifier = Modifier.size(13.dp), tint = SunnyYellow)
                            Text(
                                "${cat.shortTitle}: ${Categories.toPersianDigits(counts[cat.id] ?: 0)}",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = Color.White
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun VaultStat(value: String, label: String, color: Color) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(value, fontWeight = FontWeight.ExtraBold, fontSize = 20.sp, color = color)
        Text(label, style = MaterialTheme.typography.labelSmall, color = Color(0xFFD6C8FF))
    }
}
