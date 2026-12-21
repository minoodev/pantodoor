package ir.blpsoft.pantomdoor.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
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
import androidx.compose.foundation.layout.offset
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
import androidx.compose.material.icons.filled.Shuffle
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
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
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.data.AppSettings
import ir.blpsoft.pantomdoor.data.Categories
import ir.blpsoft.pantomdoor.data.DowrSubMode
import ir.blpsoft.pantomdoor.data.GameConfig
import ir.blpsoft.pantomdoor.data.GameMode
import ir.blpsoft.pantomdoor.data.Team
import ir.blpsoft.pantomdoor.ui.theme.CoralAccent
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun DowrSetupScreen(
    categoryCounts: Map<String, Int>,
    settings: AppSettings,
    onStartGame: (GameConfig, List<Team>) -> Unit
) {
    var subMode by remember { mutableStateOf(DowrSubMode.CLASSIC_TEAMS) }
    val players = remember { mutableStateListOf(*Categories.DEFAULT_PLAYERS.take(6).toTypedArray()) }
    var newPlayer by remember { mutableStateOf("") }
    var rounds by remember { mutableIntStateOf(3) }
    var showForbidden by remember { mutableStateOf(true) }
    val selectedCats = remember {
        mutableStateListOf(*Categories.ALL.filter { it.id != "verbs" }.map { it.id }.toTypedArray())
    }
    var errorMsg by remember { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text("تنظیمات دُور (تا ۱۰ نفر)", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.ExtraBold)

        // Sub-modes
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            DowrSubMode.entries.forEach { mode ->
                FilterChip(
                    selected = subMode == mode,
                    onClick = { subMode = mode },
                    label = { Text(mode.titleFa.substringBefore(" (")) },
                    modifier = Modifier.weight(1f)
                )
            }
        }

        // Table Ring Preview
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text("چیدمان میز بازی (${Categories.toPersianDigits(players.size)} نفر)", fontWeight = FontWeight.Bold)
                Box(
                    modifier = Modifier.size(230.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Canvas(modifier = Modifier.size(132.dp)) {
                        drawCircle(
                            color = CoralAccent.copy(alpha = 0.45f),
                            style = Stroke(width = 4f, pathEffect = PathEffect.dashPathEffect(floatArrayOf(12f, 10f)))
                        )
                    }
                    Text(
                        text = "میز دُور",
                        color = CoralAccent,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 18.sp
                    )
                    players.forEachIndexed { idx, p ->
                        val angle = (idx.toDouble() / players.size.coerceAtLeast(1)) * 2.0 * PI - PI / 2.0
                        val radiusPx = 225f
                        val ox = (cos(angle) * radiusPx).roundToInt()
                        val oy = (sin(angle) * radiusPx).roundToInt()
                        val color = if (subMode == DowrSubMode.CLASSIC_TEAMS) {
                            Color(Categories.TEAM_COLORS[(idx / 2) % Categories.TEAM_COLORS.size])
                        } else {
                            Color(Categories.TEAM_COLORS[idx % Categories.TEAM_COLORS.size])
                        }
                        Column(
                            modifier = Modifier.offset { IntOffset(ox, oy) },
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(34.dp)
                                    .clip(CircleShape)
                                    .background(color),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(p.take(1).ifBlank { "?" }, color = Color.White, fontWeight = FontWeight.Bold)
                            }
                            Text(
                                text = p.take(7),
                                style = MaterialTheme.typography.labelSmall,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }
                }
            }
        }

        // Players List (2..10)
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
                    Text("بازیکنان (${Categories.toPersianDigits(players.size)} از ۱۰)", fontWeight = FontWeight.Bold)
                    OutlinedButton(
                        onClick = { players.shuffle() },
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Icon(Icons.Default.Shuffle, contentDescription = null)
                        Text("قرعه‌کشی")
                    }
                }
                players.forEachIndexed { idx, p ->
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(Categories.toPersianDigits(idx + 1), fontWeight = FontWeight.Bold)
                        OutlinedTextField(
                            value = p,
                            onValueChange = { players[idx] = it },
                            singleLine = true,
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(12.dp)
                        )
                        if (players.size > 2) {
                            IconButton(onClick = { players.removeAt(idx) }) {
                                Icon(Icons.Default.Delete, contentDescription = "حذف")
                            }
                        }
                    }
                }
                if (players.size < 10) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = newPlayer,
                            onValueChange = { newPlayer = it },
                            placeholder = { Text("نام بازیکن جدید...") },
                            singleLine = true,
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(12.dp)
                        )
                        Button(
                            onClick = {
                                if (newPlayer.isNotBlank()) {
                                    players.add(newPlayer.trim())
                                    newPlayer = ""
                                }
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = CoralAccent),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.height(52.dp)
                        ) {
                            Icon(Icons.Default.Add, contentDescription = "افزودن")
                        }
                    }
                }
            }
        }

        // Options & Categories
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
                    Text("نمایش کلمات ممنوعه (تابو)", fontWeight = FontWeight.SemiBold)
                    Switch(checked = showForbidden, onCheckedChange = { showForbidden = it })
                }
                Text("موضوعات (${Categories.toPersianDigits(selectedCats.size)} دسته)", fontWeight = FontWeight.Bold)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Categories.ALL.forEach { cat ->
                        val active = cat.id in selectedCats
                        FilterChip(
                            selected = active,
                            onClick = {
                                if (active) selectedCats.remove(cat.id) else selectedCats.add(cat.id)
                                errorMsg = ""
                            },
                            label = { Text("${cat.shortTitle} (${Categories.toPersianDigits(categoryCounts[cat.id] ?: 0)})") }
                        )
                    }
                }
                if (errorMsg.isNotEmpty()) {
                    Text(errorMsg, color = MaterialTheme.colorScheme.error)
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
                val clean = players.mapIndexed { i, n -> n.trim().ifBlank { "بازیکن ${Categories.toPersianDigits(i + 1)}" } }
                val teams = if (subMode == DowrSubMode.CLASSIC_TEAMS) {
                    val groups = mutableListOf<MutableList<String>>()
                    for (i in clean.indices step 2) {
                        if (i + 1 < clean.size) groups.add(mutableListOf(clean[i], clean[i + 1]))
                        else if (groups.isNotEmpty()) groups.last().add(clean[i])
                        else groups.add(mutableListOf(clean[i]))
                    }
                    groups.mapIndexed { idx, members ->
                        Team("d_t_$idx", members.joinToString(" و "), Categories.TEAM_COLORS[idx % Categories.TEAM_COLORS.size], members)
                    }
                } else {
                    clean.mapIndexed { idx, p ->
                        Team("d_p_$idx", p, Categories.TEAM_COLORS[idx % Categories.TEAM_COLORS.size], listOf(p))
                    }
                }
                val config = GameConfig(
                    mode = GameMode.DOWR,
                    dowrSubMode = subMode,
                    rounds = rounds,
                    turnDurationSec = if (subMode == DowrSubMode.BOMB_RUSH) 60 else 90,
                    selectedCategories = selectedCats.toSet(),
                    speedRound = true,
                    foulPenalty = 1,
                    maxSkipsPerTurn = 3,
                    threeCardChoice = false,
                    showForbiddenWords = showForbidden,
                    avoidRepeats = settings.avoidRepeats,
                    soundEnabled = settings.soundEnabled,
                    vibrateEnabled = settings.vibrateEnabled
                )
                onStartGame(config, teams)
            },
            colors = ButtonDefaults.buttonColors(containerColor = CoralAccent, contentColor = Color.White),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier
                .fillMaxWidth()
                .height(54.dp)
        ) {
            Icon(Icons.Default.PlayArrow, contentDescription = null)
            Text("شروع بازی دُور (${Categories.toPersianDigits(players.size)} نفر)", fontWeight = FontWeight.Bold)
        }
    }
}
