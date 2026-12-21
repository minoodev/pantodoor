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
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Remove
import androidx.compose.material3.FilterChip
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
import ir.blpsoft.pantomdoor.ui.theme.SunnyInk
import ir.blpsoft.pantomdoor.ui.theme.SunnyLip
import ir.blpsoft.pantomdoor.ui.theme.SunnyYellow

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun PantomimeSetupScreen(
    categoryCounts: Map<String, Int>,
    settings: AppSettings,
    onStartGame: (GameConfig, List<Team>) -> Unit
) {
    val teamNames = remember {
        mutableStateListOf(Categories.DEFAULT_TEAM_NAMES[0], Categories.DEFAULT_TEAM_NAMES[1])
    }
    var rounds by remember { mutableIntStateOf(3) }
    var turnDuration by remember { mutableIntStateOf(90) }
    var speedRound by remember { mutableStateOf(false) }
    var threeCardChoice by remember { mutableStateOf(true) }
    var foulPenalty by remember { mutableIntStateOf(1) }
    val selectedCats = remember { mutableStateListOf(*Categories.ALL.map { it.id }.toTypedArray()) }
    var errorMsg by remember { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Header banner
        GameCard(
            backgroundColor = CobaltPrimary,
            borderColor = Color(0xFFB5A4FF),
            lipColor = CobaltLip
        ) {
            Text(
                "حالت ادابازی · ۲ تا ۵ تیم · بدون صحبت",
                style = MaterialTheme.typography.labelSmall,
                color = Color(0xFFFFF3B0),
                fontWeight = FontWeight.Bold
            )
            Text(
                "تنظیمات پانتومیم",
                fontSize = 26.sp,
                fontWeight = FontWeight.ExtraBold,
                color = Color.White
            )
        }

        // Teams Card
        GameCard(lipColor = CobaltPrimary.copy(alpha = 0.3f)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("تیم‌ها (${Categories.toPersianDigits(teamNames.size)} از ۵)", fontWeight = FontWeight.ExtraBold)
                if (teamNames.size < 5) {
                    ChunkyGameButton(
                        onClick = {
                            val nextIdx = teamNames.size
                            teamNames.add(
                                Categories.DEFAULT_TEAM_NAMES.getOrElse(nextIdx) {
                                    "تیم ${Categories.toPersianDigits(nextIdx + 1)}"
                                }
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

            teamNames.forEachIndexed { idx, name ->
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(16.dp)
                            .clip(CircleShape)
                            .background(Color(Categories.TEAM_COLORS[idx % Categories.TEAM_COLORS.size]))
                    )
                    OutlinedTextField(
                        value = name,
                        onValueChange = { teamNames[idx] = it },
                        singleLine = true,
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(14.dp)
                    )
                    if (teamNames.size > 2) {
                        IconButton(onClick = { teamNames.removeAt(idx) }) {
                            Icon(Icons.Default.Delete, contentDescription = "حذف تیم")
                        }
                    }
                }
            }
        }

        // Timer & Rules
        GameCard(lipColor = CobaltPrimary.copy(alpha = 0.3f)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("تعداد راند", fontWeight = FontWeight.Bold)
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = { rounds = (rounds - 1).coerceAtLeast(1) }) {
                        Icon(Icons.Default.Remove, contentDescription = "کم کردن")
                    }
                    Text(Categories.toPersianDigits(rounds), fontWeight = FontWeight.ExtraBold, fontSize = 20.sp)
                    IconButton(onClick = { rounds = (rounds + 1).coerceAtMost(10) }) {
                        Icon(Icons.Default.Add, contentDescription = "اضافه کردن")
                    }
                }
            }

            Text("زمان هر نوبت: ${Categories.toPersianDigits(turnDuration)} ثانیه", fontWeight = FontWeight.Bold)
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                listOf(45, 60, 90, 120, 180).forEach { sec ->
                    FilterChip(
                        selected = turnDuration == sec,
                        onClick = { turnDuration = sec },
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
                    Text("دور سرعت", fontWeight = FontWeight.Bold)
                    Text(
                        "حدس پشت‌سرهم کلمات در یک نوبت",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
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
                    Text("انتخاب از ۳ کارت", fontWeight = FontWeight.Bold)
                    Text(
                        "انتخاب ساده، متوسط یا سخت قبل از شروع تایمر",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                Switch(
                    checked = threeCardChoice && !speedRound,
                    enabled = !speedRound,
                    onCheckedChange = { threeCardChoice = it }
                )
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
        GameCard(lipColor = CobaltPrimary.copy(alpha = 0.3f)) {
            Text("دسته‌بندی‌ها (${Categories.toPersianDigits(selectedCats.size)} انتخاب‌شده)", fontWeight = FontWeight.ExtraBold)
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                Icon(Icons.Default.Lock, contentDescription = null, modifier = Modifier.size(14.dp), tint = MaterialTheme.colorScheme.onSurfaceVariant)
                Text(
                    "کلمات داخل هر دسته تا لحظه شروع بازی مخفی هستند",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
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
                        label = {
                            Text("${cat.shortTitle} (${Categories.toPersianDigits(categoryCounts[cat.id] ?: 0)})")
                        }
                    )
                }
            }
            if (errorMsg.isNotEmpty()) {
                Text(errorMsg, color = MaterialTheme.colorScheme.error, fontWeight = FontWeight.Bold)
            }
        }

        Spacer(modifier = Modifier.height(4.dp))
        ChunkyGameButton(
            onClick = {
                if (selectedCats.isEmpty()) {
                    errorMsg = "حداقل یک دسته‌بندی انتخاب کنید."
                    return@ChunkyGameButton
                }
                val teams = teamNames.mapIndexed { idx, nm ->
                    Team(
                        id = "p_t_$idx",
                        name = nm.trim().ifBlank { "تیم ${Categories.toPersianDigits(idx + 1)}" },
                        colorHex = Categories.TEAM_COLORS[idx % Categories.TEAM_COLORS.size]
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
                    vibrateEnabled = settings.vibrateEnabled
                )
                onStartGame(config, teams)
            },
            containerColor = CobaltPrimary,
            lipColor = CobaltLip,
            modifier = Modifier.fillMaxWidth(),
            height = 56.dp
        ) {
            Icon(Icons.Default.PlayArrow, contentDescription = null)
            Text("شروع مسابقه پانتومیم", fontWeight = FontWeight.ExtraBold, fontSize = 18.sp)
        }
    }
}
