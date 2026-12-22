package ir.blpsoft.pantomdoor.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.PlatformTextStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.Remove
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.R
import ir.blpsoft.pantomdoor.data.AppSettings
import ir.blpsoft.pantomdoor.data.Categories
import ir.blpsoft.pantomdoor.data.GameConfig
import ir.blpsoft.pantomdoor.data.GameMode
import ir.blpsoft.pantomdoor.data.Team
import ir.blpsoft.pantomdoor.designsystem.buttons.DsGameButton
import ir.blpsoft.pantomdoor.designsystem.buttons.GameButtonVariant
import ir.blpsoft.pantomdoor.designsystem.components.DsCategoryTile
import ir.blpsoft.pantomdoor.designsystem.components.DsJewelFrame
import ir.blpsoft.pantomdoor.designsystem.components.DsSpriteButton
import ir.blpsoft.pantomdoor.designsystem.components.JewelFrameTone
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors

private data class TeamDraft(val name: String, val size: Int)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun PantomimeSetupScreen(
    categoryCounts: Map<String, Int>,
    settings: AppSettings,
    onStartGame: (GameConfig, List<Team>) -> Unit,
    onBack: () -> Unit
) {
    var step by remember { mutableIntStateOf(1) } // 1 = teams, 2 = rules & 3-col glossy icon categories
    val teamsDraft = remember {
        mutableStateListOf(
            TeamDraft(Categories.DEFAULT_TEAM_NAMES[0], 2),
            TeamDraft(Categories.DEFAULT_TEAM_NAMES[1], 2)
        )
    }
    var rounds by remember { mutableIntStateOf(3) }
    var turnDuration by remember { mutableIntStateOf(90) }
    var speedRound by remember { mutableStateOf(false) }
    var threeCardChoice by remember { mutableStateOf(true) }
    var musicEnabled by remember { mutableStateOf(true) }
    var foulPenalty by remember { mutableIntStateOf(1) }
    val selectedCats = remember { mutableStateListOf(*Categories.ALL.map { it.id }.toTypedArray()) }
    var errorMsg by remember { mutableStateOf("") }

    fun applyPreset(teamCount: Int, membersEach: Int) {
        teamsDraft.clear()
        for (i in 0 until teamCount) {
            teamsDraft.add(
                TeamDraft(
                    Categories.DEFAULT_TEAM_NAMES.getOrElse(i) { "تیم ${Categories.toPersianDigits(i + 1)}" },
                    membersEach
                )
            )
        }
    }

    BackHandler {
        if (step == 2) step = 1 else onBack()
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 110.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        if (step == 1) {
            // === STEP 2 OF 3: FLEXIBLE TEAMS ===
            DsJewelFrame(
                modifier = Modifier.fillMaxWidth(),
                tone = JewelFrameTone.PURPLE
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Text(
                        "مرحله ۲ از ۳ · تیم‌های پانتومیم",
                        fontSize = 11.sp,
                        color = GameColors.GoldBright,
                        fontWeight = FontWeight.ExtraBold
                    )
                    Text(
                        "ساخت تیم‌های ادابازی",
                        fontSize = 24.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color.White
                    )
                    Text(
                        "${Categories.toPersianDigits(teamsDraft.size)} تیم · مجموع ${Categories.toPersianDigits(teamsDraft.sumOf { it.size })} نفر",
                        fontSize = 11.5.sp,
                        color = Color(0xFFE9D5FF)
                    )
                }
            }

            DsJewelFrame(
                modifier = Modifier.fillMaxWidth(),
                tone = JewelFrameTone.PURPLE
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text("چیدمان سریع تیم‌ها", fontWeight = FontWeight.ExtraBold, color = GameColors.GoldBright)
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf(
                            Triple("۲ به ۲", 2, 2),
                            Triple("۳ به ۳", 2, 3),
                            Triple("۴ به ۴", 2, 4),
                            Triple("۵ به ۵", 2, 5),
                            Triple("۳ تیم", 3, 2),
                            Triple("۴ تیم", 4, 2)
                        ).forEach { (label, tCount, mEach) ->
                            val selected = teamsDraft.size == tCount && teamsDraft.all { it.size == mEach }
                            DsGameButton(
                                onClick = { applyPreset(tCount, mEach) },
                                variant = if (selected) GameButtonVariant.PRIMARY_GOLD else GameButtonVariant.GLASS,
                                height = 38.dp,
                                lipHeight = 3.dp,
                                cornerRadius = 12.dp
                            ) {
                                Text(label, fontWeight = FontWeight.ExtraBold, fontSize = 11.5.sp)
                            }
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            "تیم‌ها (${Categories.toPersianDigits(teamsDraft.size)} از ۵)",
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White
                        )
                        if (teamsDraft.size < 5) {
                            DsGameButton(
                                onClick = {
                                    val nextIdx = teamsDraft.size
                                    teamsDraft.add(
                                        TeamDraft(
                                            Categories.DEFAULT_TEAM_NAMES.getOrElse(nextIdx) {
                                                "تیم ${Categories.toPersianDigits(nextIdx + 1)}"
                                            },
                                            2
                                        )
                                    )
                                },
                                variant = GameButtonVariant.PRIMARY_GOLD,
                                height = 38.dp,
                                lipHeight = 3.dp,
                                cornerRadius = 12.dp
                            ) {
                                Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                                Text("افزودن تیم", fontWeight = FontWeight.ExtraBold, fontSize = 11.5.sp)
                            }
                        }
                    }

                    val teamFieldColors = OutlinedTextFieldDefaults.colors(
                        focusedTextColor = Color.White,
                        unfocusedTextColor = Color.White,
                        focusedBorderColor = GameColors.GoldBorder,
                        unfocusedBorderColor = Color(0x66C084FC),
                        cursorColor = GameColors.GoldBright,
                        focusedContainerColor = Color(0xFF1F0C47),
                        unfocusedContainerColor = Color(0xFF1A093E)
                    )

                    val draftTones = listOf(JewelFrameTone.BLUE, JewelFrameTone.GREEN, JewelFrameTone.GOLD, JewelFrameTone.PURPLE, JewelFrameTone.RUBY)
                    teamsDraft.forEachIndexed { idx, draft ->
                        val tColor = Color(Categories.TEAM_COLORS[idx % Categories.TEAM_COLORS.size])
                        DsJewelFrame(
                            modifier = Modifier.fillMaxWidth(),
                            tone = draftTones[idx % draftTones.size],
                            contentPadding = PaddingValues(10.dp)
                        ) {
                            Column(
                                modifier = Modifier.fillMaxWidth(),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(16.dp)
                                            .clip(CircleShape)
                                            .background(tColor)
                                            .border(1.5.dp, Color.White.copy(alpha = 0.7f), CircleShape)
                                    )
                                    Box(
                                        modifier = Modifier
                                            .weight(1f)
                                            .height(42.dp)
                                            .clip(RoundedCornerShape(12.dp))
                                            .background(Color(0xFF1A093E))
                                            .border(1.2.dp, Color(0x88FDE68A), RoundedCornerShape(12.dp))
                                            .padding(horizontal = 12.dp),
                                        contentAlignment = Alignment.CenterStart
                                    ) {
                                        BasicTextField(
                                            value = draft.name,
                                            onValueChange = { teamsDraft[idx] = draft.copy(name = it) },
                                            singleLine = true,
                                            cursorBrush = SolidColor(GameColors.GoldBright),
                                            textStyle = TextStyle(
                                                color = Color.White,
                                                fontSize = 14.sp,
                                                fontWeight = FontWeight.ExtraBold,
                                                textAlign = TextAlign.Start,
                                                platformStyle = PlatformTextStyle(includeFontPadding = false)
                                            ),
                                            modifier = Modifier.fillMaxWidth()
                                        )
                                    }
                                    if (teamsDraft.size > 2) {
                                        IconButton(onClick = { teamsDraft.removeAt(idx) }) {
                                            Icon(Icons.Rounded.Delete, contentDescription = "حذف تیم", tint = Color(0xFFFF8FA3))
                                        }
                                    }
                                }
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text("تعداد اعضای این تیم:", style = MaterialTheme.typography.labelMedium, color = Color(0xFFD6C8FF))
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        IconButton(onClick = {
                                            teamsDraft[idx] = draft.copy(size = (draft.size - 1).coerceAtLeast(1))
                                        }) {
                                            Icon(Icons.Rounded.Remove, contentDescription = "کم", tint = Color.White)
                                        }
                                        Text(
                                            "${Categories.toPersianDigits(draft.size)} نفر",
                                            fontWeight = FontWeight.ExtraBold,
                                            color = GameColors.GoldBright
                                        )
                                        IconButton(onClick = {
                                            teamsDraft[idx] = draft.copy(size = (draft.size + 1).coerceAtMost(10))
                                        }) {
                                            Icon(Icons.Rounded.Add, contentDescription = "زیاد", tint = Color.White)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                DsSpriteButton(
                    drawableRes = R.drawable.ui_btn_prev,
                    contentDescription = "قبلی",
                    onClick = onBack,
                    modifier = Modifier.weight(1f),
                    height = 60.dp
                )
                DsSpriteButton(
                    drawableRes = R.drawable.ui_btn_confirm,
                    contentDescription = "تأیید",
                    onClick = { step = 2 },
                    modifier = Modifier.weight(1f),
                    height = 60.dp
                )
            }
        } else {
            // === STEP 3 OF 3: RULES & 3-COL GLOSSY ICON CATEGORIES ===
            DsJewelFrame(
                modifier = Modifier.fillMaxWidth(),
                tone = JewelFrameTone.PURPLE
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Text(
                        "مرحله ۳ از ۳ · قوانین و موضوعات",
                        fontSize = 11.sp,
                        color = GameColors.GoldBright,
                        fontWeight = FontWeight.ExtraBold
                    )
                    Text(
                        "تنظیمات نهایی پانتومیم",
                        fontSize = 24.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color.White
                    )
                }
            }

            DsJewelFrame(
                modifier = Modifier.fillMaxWidth(),
                tone = JewelFrameTone.BLUE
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
                        Text("تعداد راند", fontWeight = FontWeight.Bold, color = Color.White)
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            IconButton(onClick = { rounds = (rounds - 1).coerceAtLeast(1) }) {
                                Icon(Icons.Rounded.Remove, contentDescription = "کم کردن", tint = Color.White)
                            }
                            Text(Categories.toPersianDigits(rounds), fontWeight = FontWeight.ExtraBold, fontSize = 20.sp, color = GameColors.GoldBright)
                            IconButton(onClick = { rounds = (rounds + 1).coerceAtMost(10) }) {
                                Icon(Icons.Rounded.Add, contentDescription = "اضافه کردن", tint = Color.White)
                            }
                        }
                    }

                    Text("زمان هر نوبت: ${Categories.toPersianDigits(turnDuration)} ثانیه", fontWeight = FontWeight.ExtraBold, color = GameColors.GoldBright)
                    Row(horizontalArrangement = Arrangement.spacedBy(5.dp), modifier = Modifier.fillMaxWidth()) {
                        listOf(45, 60, 90, 120, 180).forEach { sec ->
                            DsGameButton(
                                onClick = { turnDuration = sec },
                                variant = if (turnDuration == sec) GameButtonVariant.PRIMARY_GOLD else GameButtonVariant.GLASS,
                                modifier = Modifier.weight(1f),
                                height = 42.dp,
                                contentPadding = PaddingValues(horizontal = 2.dp)
                            ) {
                                Text(
                                    Categories.toPersianDigits(sec),
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 12.sp,
                                    maxLines = 1,
                                    textAlign = TextAlign.Center
                                )
                            }
                        }
                    }

                    DsGameButton(
                        onClick = { speedRound = !speedRound },
                        variant = if (speedRound) GameButtonVariant.PURPLE else GameButtonVariant.GLASS,
                        modifier = Modifier.fillMaxWidth(),
                        height = 44.dp,
                        contentPadding = PaddingValues(horizontal = 14.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text("دور سرعت (حدس پشت‌سرهم)", fontWeight = FontWeight.ExtraBold, fontSize = 12.5.sp, maxLines = 1)
                            Text(if (speedRound) "فعال" else "خاموش", fontWeight = FontWeight.ExtraBold, fontSize = 12.sp, maxLines = 1)
                        }
                    }

                    DsGameButton(
                        onClick = { if (!speedRound) threeCardChoice = !threeCardChoice },
                        variant = if (threeCardChoice && !speedRound) GameButtonVariant.SECONDARY_BLUE else GameButtonVariant.GLASS,
                        enabled = !speedRound,
                        modifier = Modifier.fillMaxWidth(),
                        height = 44.dp,
                        contentPadding = PaddingValues(horizontal = 14.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text("انتخاب کارت و امتیاز (۲ / ۴ / ۶)", fontWeight = FontWeight.ExtraBold, fontSize = 12.5.sp, maxLines = 1)
                            Text(if (threeCardChoice && !speedRound) "فعال" else "خاموش", fontWeight = FontWeight.ExtraBold, fontSize = 12.sp, maxLines = 1)
                        }
                    }

                    DsGameButton(
                        onClick = { musicEnabled = !musicEnabled },
                        variant = if (musicEnabled) GameButtonVariant.SUCCESS else GameButtonVariant.GLASS,
                        modifier = Modifier.fillMaxWidth(),
                        height = 44.dp,
                        contentPadding = PaddingValues(horizontal = 14.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Icon(Icons.Rounded.MusicNote, contentDescription = null, modifier = Modifier.size(16.dp), tint = Color(0xFFFFE047))
                                Text("آهنگ هیجانی", fontWeight = FontWeight.ExtraBold, fontSize = 12.5.sp, maxLines = 1)
                            }
                            Text(if (musicEnabled) "روشن" else "خاموش", fontWeight = FontWeight.ExtraBold, fontSize = 12.sp, maxLines = 1)
                        }
                    }

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf(0, 1, 2).forEach { pen ->
                            DsGameButton(
                                onClick = { foulPenalty = pen },
                                variant = if (foulPenalty == pen) GameButtonVariant.DANGER else GameButtonVariant.GLASS,
                                modifier = Modifier.weight(1f),
                                height = 42.dp,
                                contentPadding = PaddingValues(horizontal = 4.dp)
                            ) {
                                Text(
                                    if (pen == 0) "بدون خطا" else "خطا -${Categories.toPersianDigits(pen)}",
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 11.5.sp,
                                    maxLines = 1,
                                    textAlign = TextAlign.Center
                                )
                            }
                        }
                    }
                }
            }

            // 3-Column Glossy 3D Icon Category Grid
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
                    Text(
                        "دسته‌بندی‌ها (${Categories.toPersianDigits(selectedCats.size)})",
                        fontWeight = FontWeight.ExtraBold,
                        color = GameColors.GoldBright,
                        fontSize = 16.sp
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text(
                            "همه",
                            color = GameColors.GoldBright,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 12.sp,
                            modifier = Modifier.clickable {
                                selectedCats.clear()
                                selectedCats.addAll(Categories.ALL.map { it.id })
                            }
                        )
                        Text(
                            "پاک",
                            color = GameColors.TextSecondary,
                            fontWeight = FontWeight.Bold,
                            fontSize = 12.sp,
                            modifier = Modifier.clickable { selectedCats.clear() }
                        )
                    }
                }
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    Icon(Icons.Rounded.Lock, contentDescription = null, modifier = Modifier.size(13.dp), tint = GameColors.GoldBright)
                    Text(
                        "کلمات داخل هر دسته تا لحظه شروع بازی مخفی هستند",
                        style = MaterialTheme.typography.labelSmall,
                        color = GameColors.TextSecondary
                    )
                }

                Categories.ALL.chunked(3).forEach { rowCats ->
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        rowCats.forEach { cat ->
                            val active = cat.id in selectedCats
                            DsCategoryTile(
                                cat = cat,
                                count = 0,
                                selected = active,
                                onClick = {
                                    if (active) selectedCats.remove(cat.id) else selectedCats.add(cat.id)
                                    errorMsg = ""
                                },
                                modifier = Modifier.weight(1f)
                            )
                        }
                        repeat(3 - rowCats.size) {
                            Spacer(modifier = Modifier.weight(1f))
                        }
                    }
                }
                if (errorMsg.isNotEmpty()) {
                    Text(errorMsg, color = Color(0xFFFF8FA3), fontWeight = FontWeight.Bold)
                }
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                DsSpriteButton(
                    drawableRes = R.drawable.ui_btn_prev,
                    contentDescription = "قبلی",
                    onClick = { step = 1 },
                    modifier = Modifier.weight(1f),
                    height = 60.dp
                )
                DsSpriteButton(
                    drawableRes = R.drawable.ui_btn_start,
                    contentDescription = "شروع پانتومیم",
                    onClick = {
                        if (selectedCats.isEmpty()) {
                            errorMsg = "حداقل یک دسته‌بندی انتخاب کنید."
                            return@DsSpriteButton
                        }
                        val teams = teamsDraft.mapIndexed { idx, draft ->
                            val members = (1..draft.size).map { "بازیکن ${Categories.toPersianDigits(it)}" }
                            Team(
                                id = "p_t_$idx",
                                name = draft.name.trim().ifBlank { "تیم ${Categories.toPersianDigits(idx + 1)}" },
                                colorHex = Categories.TEAM_COLORS[idx % Categories.TEAM_COLORS.size],
                                members = members
                            )
                        }
                        val config = GameConfig(
                            mode = GameMode.PANTOMIME,
                            rounds = rounds,
                            turnDurationSec = turnDuration,
                            selectedCategories = selectedCats.toSet(),
                            speedRound = speedRound,
                            foulPenalty = foulPenalty,
                            maxSkipsPerTurn = 2,
                            threeCardChoice = threeCardChoice && !speedRound,
                            avoidRepeats = settings.avoidRepeats,
                            soundEnabled = settings.soundEnabled,
                            musicEnabled = musicEnabled,
                            vibrateEnabled = settings.vibrateEnabled
                        )
                        onStartGame(config, teams)
                    },
                    modifier = Modifier.weight(1.55f),
                    height = 74.dp
                )
            }
        }
    }
}
