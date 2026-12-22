package ir.blpsoft.pantomdoor.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.MusicNote
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Remove
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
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
import ir.blpsoft.pantomdoor.data.AppSettings
import ir.blpsoft.pantomdoor.data.Categories
import ir.blpsoft.pantomdoor.data.GameConfig
import ir.blpsoft.pantomdoor.data.GameMode
import ir.blpsoft.pantomdoor.data.Team
import ir.blpsoft.pantomdoor.ui.components.ChunkyGameButton
import ir.blpsoft.pantomdoor.ui.components.GameCard
import ir.blpsoft.pantomdoor.ui.theme.CobaltLip
import ir.blpsoft.pantomdoor.ui.theme.CobaltPrimary
import ir.blpsoft.pantomdoor.ui.theme.EmeraldLip
import ir.blpsoft.pantomdoor.ui.theme.EmeraldOk
import ir.blpsoft.pantomdoor.ui.theme.SunnyInk
import ir.blpsoft.pantomdoor.ui.theme.SunnyLip
import ir.blpsoft.pantomdoor.ui.theme.SunnyYellow

private data class TeamDraft(val name: String, val size: Int)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun PantomimeSetupScreen(
    categoryCounts: Map<String, Int>,
    settings: AppSettings,
    onStartGame: (GameConfig, List<Team>) -> Unit
) {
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

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Header banner
        GameCard(
            backgroundColor = Color(0xFF4C1D95),
            borderColor = Color(0xFFC084FC),
            lipColor = Color(0xFF210847)
        ) {
            Text(
                "حالت ادابازی · ۲ تا ۵ تیم انعطاف‌پذیر · بدون صحبت",
                style = MaterialTheme.typography.labelSmall,
                color = SunnyYellow,
                fontWeight = FontWeight.Bold
            )
            Text(
                "تنظیمات پانتومیم",
                fontSize = 26.sp,
                fontWeight = FontWeight.ExtraBold,
                color = Color.White
            )
        }

        // Quick Team Presets (2v2, 3v3, 4v4, 5v5, 3 teams, 4 teams)
        GameCard(borderColor = Color(0xFF9F7AEA), lipColor = Color(0xFF10062B)) {
            Text("چیدمان سریع تیم‌ها", fontWeight = FontWeight.ExtraBold, color = SunnyYellow)
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                listOf(
                    Triple("۲ به ۲", 2, 2),
                    Triple("۳ به ۳", 2, 3),
                    Triple("۴ به ۴", 2, 4),
                    Triple("۵ به ۵", 2, 5),
                    Triple("۳ تیم ۲ نفره", 3, 2),
                    Triple("۴ تیم ۲ نفره", 4, 2)
                ).forEach { (label, tCount, mEach) ->
                    val selected = teamsDraft.size == tCount && teamsDraft.all { it.size == mEach }
                    FilterChip(
                        selected = selected,
                        onClick = { applyPreset(tCount, mEach) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = SunnyYellow,
                            selectedLabelColor = SunnyInk
                        ),
                        label = { Text(label, fontWeight = FontWeight.Bold) }
                    )
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    "تیم‌ها (${Categories.toPersianDigits(teamsDraft.size)} از ۵ · مجموع ${Categories.toPersianDigits(teamsDraft.sumOf { it.size })} نفر)",
                    fontWeight = FontWeight.ExtraBold,
                    color = Color.White
                )
                if (teamsDraft.size < 5) {
                    ChunkyGameButton(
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
                        containerColor = SunnyYellow,
                        lipColor = SunnyLip,
                        contentColor = SunnyInk,
                        height = 38.dp,
                        lipHeight = 3.dp,
                        cornerRadius = 12.dp
                    ) {
                        Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                        Text("افزودن تیم", fontWeight = FontWeight.ExtraBold, fontSize = 12.sp)
                    }
                }
            }

            teamsDraft.forEachIndexed { idx, draft ->
                val tColor = Color(Categories.TEAM_COLORS[idx % Categories.TEAM_COLORS.size])
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0xFF140836))
                        .padding(10.dp),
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
                        )
                        OutlinedTextField(
                            value = draft.name,
                            onValueChange = { teamsDraft[idx] = draft.copy(name = it) },
                            singleLine = true,
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(12.dp)
                        )
                        if (teamsDraft.size > 2) {
                            IconButton(onClick = { teamsDraft.removeAt(idx) }) {
                                Icon(Icons.Default.Delete, contentDescription = "حذف تیم", tint = Color(0xFFFF8FA3))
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
                                Icon(Icons.Default.Remove, contentDescription = "کم", tint = Color.White)
                            }
                            Text(
                                "${Categories.toPersianDigits(draft.size)} نفر",
                                fontWeight = FontWeight.ExtraBold,
                                color = SunnyYellow
                            )
                            IconButton(onClick = {
                                teamsDraft[idx] = draft.copy(size = (draft.size + 1).coerceAtMost(10))
                            }) {
                                Icon(Icons.Default.Add, contentDescription = "زیاد", tint = Color.White)
                            }
                        }
                    }
                }
            }
        }

        // Timer & Rules
        GameCard(borderColor = Color(0xFF5BC0FF), lipColor = Color(0xFF0B194D)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("تعداد راند", fontWeight = FontWeight.Bold, color = Color.White)
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = { rounds = (rounds - 1).coerceAtLeast(1) }) {
                        Icon(Icons.Default.Remove, contentDescription = "کم کردن", tint = Color.White)
                    }
                    Text(Categories.toPersianDigits(rounds), fontWeight = FontWeight.ExtraBold, fontSize = 20.sp, color = SunnyYellow)
                    IconButton(onClick = { rounds = (rounds + 1).coerceAtMost(10) }) {
                        Icon(Icons.Default.Add, contentDescription = "اضافه کردن", tint = Color.White)
                    }
                }
            }

            Text("زمان هر نوبت: ${Categories.toPersianDigits(turnDuration)} ثانیه", fontWeight = FontWeight.Bold, color = Color.White)
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                listOf(45, 60, 90, 120, 180).forEach { sec ->
                    FilterChip(
                        selected = turnDuration == sec,
                        onClick = { turnDuration = sec },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = SunnyYellow,
                            selectedLabelColor = SunnyInk
                        ),
                        label = { Text(Categories.toPersianDigits(sec)) }
                    )
                }
            }

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { speedRound = !speedRound },
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("دور سرعت", fontWeight = FontWeight.Bold, color = Color.White)
                    Text(
                        "حدس پشت‌سرهم کلمات در یک نوبت",
                        style = MaterialTheme.typography.labelSmall,
                        color = Color(0xFFD6C8FF)
                    )
                }
                Switch(checked = speedRound, onCheckedChange = { speedRound = it })
            }

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { if (!speedRound) threeCardChoice = !threeCardChoice },
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("انتخاب از ۳ کارت", fontWeight = FontWeight.Bold, color = Color.White)
                    Text(
                        "انتخاب ساده، متوسط یا سخت قبل از شروع تایمر",
                        style = MaterialTheme.typography.labelSmall,
                        color = Color(0xFFD6C8FF)
                    )
                }
                Switch(
                    checked = threeCardChoice && !speedRound,
                    enabled = !speedRound,
                    onCheckedChange = { threeCardChoice = it }
                )
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Icon(Icons.Default.MusicNote, contentDescription = null, tint = SunnyYellow)
                    Text("آهنگ هیجانی در حین تایمر", fontWeight = FontWeight.Bold, color = Color.White)
                }
                Switch(checked = musicEnabled, onCheckedChange = { musicEnabled = it })
            }

            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(0, 1, 2).forEach { pen ->
                    FilterChip(
                        selected = foulPenalty == pen,
                        onClick = { foulPenalty = pen },
                        label = { Text(if (pen == 0) "بدون خطا" else "خطا -${Categories.toPersianDigits(pen)}") }
                    )
                }
            }
        }

        // Categories (locked counts only)
        GameCard(borderColor = Color(0xFF7C5CFF), lipColor = Color(0xFF10062B)) {
            Text("دسته‌بندی‌ها (${Categories.toPersianDigits(selectedCats.size)} انتخاب‌شده)", fontWeight = FontWeight.ExtraBold, color = Color.White)
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                Icon(Icons.Default.Lock, contentDescription = null, modifier = Modifier.size(14.dp), tint = SunnyYellow)
                Text(
                    "کلمات داخل هر دسته تا لحظه شروع بازی مخفی هستند",
                    style = MaterialTheme.typography.labelSmall,
                    color = Color(0xFFD6C8FF)
                )
            }
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Categories.ALL.forEach { cat ->
                    val active = cat.id in selectedCats
                    FilterChip(
                        selected = active,
                        onClick = {
                            if (active) selectedCats.remove(cat.id) else selectedCats.add(cat.id)
                            errorMsg = ""
                        },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = Color(cat.accentHex),
                            selectedLabelColor = Color.White
                        ),
                        label = {
                            Text("${cat.shortTitle} (${Categories.toPersianDigits(categoryCounts[cat.id] ?: 0)})")
                        }
                    )
                }
            }
            if (errorMsg.isNotEmpty()) {
                Text(errorMsg, color = Color(0xFFFF8FA3), fontWeight = FontWeight.Bold)
            }
        }

        Spacer(modifier = Modifier.height(4.dp))
        ChunkyGameButton(
            onClick = {
                if (selectedCats.isEmpty()) {
                    errorMsg = "حداقل یک دسته‌بندی انتخاب کنید."
                    return@ChunkyGameButton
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
            containerColor = EmeraldOk,
            lipColor = EmeraldLip,
            modifier = Modifier.fillMaxWidth(),
            height = 58.dp
        ) {
            Icon(Icons.Default.PlayArrow, contentDescription = null)
            Text("شروع مسابقه پانتومیم", fontWeight = FontWeight.ExtraBold, fontSize = 18.sp)
        }
    }
}
