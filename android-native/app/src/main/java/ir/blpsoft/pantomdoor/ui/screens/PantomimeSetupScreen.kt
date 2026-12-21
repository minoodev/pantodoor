package ir.blpsoft.pantomdoor.ui.screens

import androidx.compose.foundation.BorderStroke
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
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Remove
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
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
import ir.blpsoft.pantomdoor.data.AppSettings
import ir.blpsoft.pantomdoor.data.Categories
import ir.blpsoft.pantomdoor.data.GameConfig
import ir.blpsoft.pantomdoor.data.GameMode
import ir.blpsoft.pantomdoor.data.Team
import ir.blpsoft.pantomdoor.ui.theme.CobaltPrimary

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun PantomimeSetupScreen(
    categoryCounts: Map<String, Int>,
    settings: AppSettings,
    onStartGame: (GameConfig, List<Team>) -> Unit
) {
    val teamNames = remember { mutableStateListOf(Categories.DEFAULT_TEAM_NAMES[0], Categories.DEFAULT_TEAM_NAMES[1]) }
    var rounds by remember { mutableIntStateOf(3) }
    var turnDuration by remember { mutableIntStateOf(90) }
    var speedRound by remember { mutableStateOf(false) }
    var threeCardChoice by remember { mutableStateOf(true) }
    var foulPenalty by remember { mutableIntStateOf(1) }
    var maxSkips by remember { mutableIntStateOf(2) }
    val selectedCats = remember { mutableStateListOf(*Categories.ALL.map { it.id }.toTypedArray()) }
    var errorMsg by remember { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text("تنظیمات پانتومیم (ادابازی)", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.ExtraBold)

        // Teams Card
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("تیم‌ها (${Categories.toPersianDigits(teamNames.size)} از ۵)", fontWeight = FontWeight.Bold)
                    if (teamNames.size < 5) {
                        Button(
                            onClick = {
                                val nextIdx = teamNames.size
                                teamNames.add(Categories.DEFAULT_TEAM_NAMES.getOrElse(nextIdx) { "تیم ${Categories.toPersianDigits(nextIdx + 1)}" })
                            },
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Icon(Icons.Default.Add, contentDescription = null)
                            Text("افزودن تیم")
                        }
                    }
                }

                teamNames.forEachIndexed { idx, name ->
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Box(
                            modifier = Modifier
                                .size(14.dp)
                                .clip(CircleShape)
                                .background(Color(Categories.TEAM_COLORS[idx % Categories.TEAM_COLORS.size]))
                        )
                        OutlinedTextField(
                            value = name,
                            onValueChange = { teamNames[idx] = it },
                            singleLine = true,
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(12.dp)
                        )
                        if (teamNames.size > 2) {
                            IconButton(onClick = { teamNames.removeAt(idx) }) {
                                Icon(Icons.Default.Delete, contentDescription = "حذف تیم")
                            }
                        }
                    }
                }
            }
        }

        // Timer & Rules
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("تعداد راند", fontWeight = FontWeight.SemiBold)
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        IconButton(onClick = { rounds = (rounds - 1).coerceAtLeast(1) }) {
                            Icon(Icons.Default.Remove, contentDescription = "کم کردن")
                        }
                        Text(Categories.toPersianDigits(rounds), fontWeight = FontWeight.Bold)
                        IconButton(onClick = { rounds = (rounds + 1).coerceAtMost(10) }) {
                            Icon(Icons.Default.Add, contentDescription = "اضافه کردن")
                        }
                    }
                }

                Text("زمان هر نوبت: ${Categories.toPersianDigits(turnDuration)} ثانیه", fontWeight = FontWeight.SemiBold)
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
                    Column {
                        Text("دور سرعت", fontWeight = FontWeight.SemiBold)
                        Text("حدس پشت‌سرهم کلمات در زمان یک نوبت", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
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
                    Column {
                        Text("انتخاب از ۳ کارت", fontWeight = FontWeight.SemiBold)
                        Text("انتخاب ساده، متوسط یا سخت قبل از شروع تایمر", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    Switch(checked = threeCardChoice && !speedRound, enabled = !speedRound, onCheckedChange = { threeCardChoice = it })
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
        }

        // Categories
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("دسته‌بندی‌ها (${Categories.toPersianDigits(selectedCats.size)} انتخاب‌شده)", fontWeight = FontWeight.Bold)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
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
                    Text(errorMsg, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                }
            }
        }

        Spacer(modifier = Modifier.height(6.dp))
        Button(
            onClick = {
                if (selectedCats.isEmpty()) {
                    errorMsg = "حداقل یک دسته‌بندی انتخاب کنید."
                    return@Button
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
                    maxSkipsPerTurn = maxSkips,
                    threeCardChoice = threeCardChoice && !speedRound,
                    avoidRepeats = settings.avoidRepeats,
                    soundEnabled = settings.soundEnabled,
                    vibrateEnabled = settings.vibrateEnabled
                )
                onStartGame(config, teams)
            },
            colors = ButtonDefaults.buttonColors(containerColor = CobaltPrimary, contentColor = Color.White),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier
                .fillMaxWidth()
                .height(54.dp)
        ) {
            Icon(Icons.Default.PlayArrow, contentDescription = null)
            Text("شروع مسابقه پانتومیم", fontWeight = FontWeight.Bold)
        }
    }
}
