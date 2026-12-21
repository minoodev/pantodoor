package ir.blpsoft.pantomdoor.ui.screens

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
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Remove
import androidx.compose.material.icons.filled.Shuffle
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
import ir.blpsoft.pantomdoor.ui.components.ChunkyGameButton
import ir.blpsoft.pantomdoor.ui.components.GameCard
import ir.blpsoft.pantomdoor.ui.theme.CobaltLip
import ir.blpsoft.pantomdoor.ui.theme.CobaltPrimary
import ir.blpsoft.pantomdoor.ui.theme.CoralAccent
import ir.blpsoft.pantomdoor.ui.theme.CoralLip
import ir.blpsoft.pantomdoor.ui.theme.SunnyInk
import ir.blpsoft.pantomdoor.ui.theme.SunnyLip
import ir.blpsoft.pantomdoor.ui.theme.SunnyYellow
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
    var playerCount by remember { mutableIntStateOf(6) } // Strictly 4, 6, 8, or 10!
    val players = remember {
        mutableStateListOf(*Categories.DEFAULT_PLAYERS.take(10).toTypedArray())
    }
    var rounds by remember { mutableIntStateOf(3) }
    var plusDurationSec by remember { mutableIntStateOf(60) }
    var timePenaltySec by remember { mutableIntStateOf(10) }
    var showForbidden by remember { mutableStateOf(true) }
    val selectedCats = remember {
        mutableStateListOf(*Categories.ALL.filter { it.id != "verbs" }.map { it.id }.toTypedArray())
    }
    var errorMsg by remember { mutableStateOf("") }

    val activePlayers = players.take(playerCount)
    val pairCount = playerCount / 2

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Playful Header Card
        GameCard(
            backgroundColor = CoralAccent,
            borderColor = Color(0xFFFFD0B2),
            lipColor = CoralLip
        ) {
            Text(
                "تیم‌های دونفره (۴، ۶، ۸ یا ۱۰ نفر) · ۸ سال به بالا",
                style = MaterialTheme.typography.labelSmall,
                color = Color(0xFFFFF3B0),
                fontWeight = FontWeight.Bold
            )
            Text(
                "بازی دُور و دُور پلاس",
                fontSize = 26.sp,
                fontWeight = FontWeight.ExtraBold,
                color = Color.White
            )
            Text(
                "صحبت کردن آزاده؛ فقط خودِ کلمه و ریشه‌اش را نگو و سریع گوشی را پاس بده!",
                style = MaterialTheme.typography.bodySmall,
                color = Color.White
            )
        }

        // Sub-modes: Classic vs Dowr Plus
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            ChunkyGameButton(
                onClick = { subMode = DowrSubMode.CLASSIC_TEAMS },
                containerColor = if (subMode == DowrSubMode.CLASSIC_TEAMS) CoralAccent else MaterialTheme.colorScheme.surface,
                lipColor = if (subMode == DowrSubMode.CLASSIC_TEAMS) CoralLip else MaterialTheme.colorScheme.outlineVariant,
                contentColor = if (subMode == DowrSubMode.CLASSIC_TEAMS) Color.White else MaterialTheme.colorScheme.onSurface,
                modifier = Modifier.weight(1f),
                height = 50.dp
            ) {
                Text("دُور کلاسیک", fontWeight = FontWeight.ExtraBold)
            }
            ChunkyGameButton(
                onClick = { subMode = DowrSubMode.DOWR_PLUS },
                containerColor = if (subMode == DowrSubMode.DOWR_PLUS) CobaltPrimary else MaterialTheme.colorScheme.surface,
                lipColor = if (subMode == DowrSubMode.DOWR_PLUS) CobaltLip else MaterialTheme.colorScheme.outlineVariant,
                contentColor = if (subMode == DowrSubMode.DOWR_PLUS) Color.White else MaterialTheme.colorScheme.onSurface,
                modifier = Modifier.weight(1f),
                height = 50.dp
            ) {
                Text("دُور پلاس", fontWeight = FontWeight.ExtraBold)
            }
        }

        GameCard(
            borderColor = if (subMode == DowrSubMode.DOWR_PLUS) Color(0xFFC9BEFF) else Color(0xFFFFD3B8),
            lipColor = if (subMode == DowrSubMode.DOWR_PLUS) CobaltPrimary else CoralAccent
        ) {
            Text(
                text = subMode.titleFa,
                fontWeight = FontWeight.ExtraBold,
                color = if (subMode == DowrSubMode.DOWR_PLUS) CobaltPrimary else CoralAccent
            )
            Text(
                text = subMode.subtitleFa,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }

        // Strict 4 / 6 / 8 / 10 Player Selector + Circular opposite-seat Table Ring
        GameCard(lipColor = CoralAccent.copy(alpha = 0.3f)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("تعداد بازیکنان (${Categories.toPersianDigits(pairCount)} تیم)", fontWeight = FontWeight.ExtraBold)
                ChunkyGameButton(
                    onClick = {
                        val shuffled = activePlayers.shuffled()
                        shuffled.forEachIndexed { idx, s -> players[idx] = s }
                    },
                    containerColor = SunnyYellow,
                    lipColor = SunnyLip,
                    contentColor = SunnyInk,
                    height = 38.dp,
                    lipHeight = 3.dp,
                    cornerRadius = 12.dp
                ) {
                    Icon(Icons.Default.Shuffle, contentDescription = null, modifier = Modifier.size(16.dp))
                    Text("قرعه‌کشی یارها", fontWeight = FontWeight.ExtraBold, fontSize = 12.sp)
                }
            }

            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(4, 6, 8, 10).forEach { count ->
                    val active = playerCount == count
                    ChunkyGameButton(
                        onClick = { playerCount = count },
                        containerColor = if (active) CoralAccent else MaterialTheme.colorScheme.surfaceVariant,
                        lipColor = if (active) CoralLip else MaterialTheme.colorScheme.outlineVariant,
                        contentColor = if (active) Color.White else MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.weight(1f),
                        height = 46.dp,
                        lipHeight = 4.dp,
                        cornerRadius = 14.dp
                    ) {
                        Text("${Categories.toPersianDigits(count)} نفر", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                    }
                }
            }

            // Table Ring Preview (opposite seats share team color!)
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(236.dp),
                contentAlignment = Alignment.Center
            ) {
                Canvas(modifier = Modifier.size(132.dp)) {
                    drawCircle(
                        color = CoralAccent.copy(alpha = 0.45f),
                        style = Stroke(
                            width = 6f,
                            pathEffect = PathEffect.dashPathEffect(floatArrayOf(12f, 10f))
                        )
                    )
                }
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("میز دُور", color = CoralAccent, fontWeight = FontWeight.ExtraBold, fontSize = 18.sp)
                    Text(
                        "${Categories.toPersianDigits(pairCount)} تیم دونفره",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                activePlayers.forEachIndexed { idx, p ->
                    val angle = (idx.toDouble() / playerCount) * 2.0 * PI - PI / 2.0
                    val radiusPx = 225f
                    val ox = (cos(angle) * radiusPx).roundToInt()
                    val oy = (sin(angle) * radiusPx).roundToInt()
                    val teamIdx = idx % pairCount
                    val color = Color(Categories.TEAM_COLORS[teamIdx % Categories.TEAM_COLORS.size])
                    Column(
                        modifier = Modifier.offset { IntOffset(ox, oy) },
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Box(
                            modifier = Modifier
                                .size(36.dp)
                                .clip(CircleShape)
                                .background(color),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(p.take(1).ifBlank { "?" }, color = Color.White, fontWeight = FontWeight.ExtraBold)
                        }
                        Text(
                            text = p.take(7),
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
            }

            // Paired Team Names Inputs
            for (teamIdx in 0 until pairCount) {
                val seatA = teamIdx
                val seatB = teamIdx + pairCount
                val teamColor = Color(Categories.TEAM_COLORS[teamIdx % Categories.TEAM_COLORS.size])
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(MaterialTheme.colorScheme.surfaceVariant)
                        .padding(10.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Text(
                        "تیم ${Categories.toPersianDigits(teamIdx + 1)} (روبه‌روی هم)",
                        color = teamColor,
                        fontWeight = FontWeight.ExtraBold,
                        style = MaterialTheme.typography.labelMedium
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = players[seatA],
                            onValueChange = { players[seatA] = it },
                            singleLine = true,
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(12.dp)
                        )
                        OutlinedTextField(
                            value = players[seatB],
                            onValueChange = { players[seatB] = it },
                            singleLine = true,
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(12.dp)
                        )
                    }
                }
            }
        }

        // Rounds + Timer/Penalty + Categories
        GameCard(lipColor = CoralAccent.copy(alpha = 0.3f)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("تعداد راندها", fontWeight = FontWeight.Bold)
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = { rounds = (rounds - 1).coerceAtLeast(1) }) {
                        Icon(Icons.Default.Remove, contentDescription = "کم کردن")
                    }
                    Text(Categories.toPersianDigits(rounds), fontWeight = FontWeight.ExtraBold, fontSize = 20.sp)
                    IconButton(onClick = { rounds = (rounds + 1).coerceAtMost(8) }) {
                        Icon(Icons.Default.Add, contentDescription = "افزودن")
                    }
                }
            }

            if (subMode == DowrSubMode.DOWR_PLUS) {
                Text("زمان هر تیم (دُور پلاس): ${Categories.toPersianDigits(plusDurationSec)} ثانیه", fontWeight = FontWeight.Bold)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(60, 90, 120).forEach { sec ->
                        FilterChip(
                            selected = plusDurationSec == sec,
                            onClick = { plusDurationSec = sec },
                            label = { Text("${Categories.toPersianDigits(sec)} ثانیه") }
                        )
                    }
                }
            } else {
                Text("جریمه زمانی خطا یا تعویض: +${Categories.toPersianDigits(timePenaltySec)} ثانیه", fontWeight = FontWeight.Bold)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(5, 10, 15).forEach { sec ->
                        FilterChip(
                            selected = timePenaltySec == sec,
                            onClick = { timePenaltySec = sec },
                            label = { Text("+${Categories.toPersianDigits(sec)} ثانیه") }
                        )
                    }
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("نمایش کلمات ممنوعه (تابو)", fontWeight = FontWeight.Bold)
                Switch(checked = showForbidden, onCheckedChange = { showForbidden = it })
            }

            Text("موضوعات (${Categories.toPersianDigits(selectedCats.size)} دسته)", fontWeight = FontWeight.ExtraBold)
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                Icon(Icons.Default.Lock, contentDescription = null, modifier = Modifier.size(14.dp), tint = MaterialTheme.colorScheme.onSurfaceVariant)
                Text(
                    "کلمات تا لحظه بازی مخفی هستند",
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
                        label = { Text("${cat.shortTitle} (${Categories.toPersianDigits(categoryCounts[cat.id] ?: 0)})") }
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
                val clean = activePlayers.mapIndexed { i, n ->
                    n.trim().ifBlank { "بازیکن ${Categories.toPersianDigits(i + 1)}" }
                }
                val teams = (0 until pairCount).map { teamIdx ->
                    val members = listOf(clean[teamIdx], clean[teamIdx + pairCount])
                    Team(
                        id = "d_t_$teamIdx",
                        name = members.joinToString(" و "),
                        colorHex = Categories.TEAM_COLORS[teamIdx % Categories.TEAM_COLORS.size],
                        members = members
                    )
                }
                val config = GameConfig(
                    mode = GameMode.DOWR,
                    dowrSubMode = subMode,
                    rounds = rounds,
                    turnDurationSec = if (subMode == DowrSubMode.DOWR_PLUS) plusDurationSec else 120,
                    selectedCategories = selectedCats.toSet(),
                    speedRound = subMode == DowrSubMode.DOWR_PLUS,
                    foulPenalty = if (subMode == DowrSubMode.CLASSIC_TEAMS) timePenaltySec else 1,
                    maxSkipsPerTurn = if (subMode == DowrSubMode.DOWR_PLUS) 99 else 3,
                    threeCardChoice = false,
                    showForbiddenWords = showForbidden,
                    avoidRepeats = settings.avoidRepeats,
                    soundEnabled = settings.soundEnabled,
                    vibrateEnabled = settings.vibrateEnabled
                )
                onStartGame(config, teams)
            },
            containerColor = if (subMode == DowrSubMode.DOWR_PLUS) CobaltPrimary else CoralAccent,
            lipColor = if (subMode == DowrSubMode.DOWR_PLUS) CobaltLip else CoralLip,
            modifier = Modifier.fillMaxWidth(),
            height = 56.dp
        ) {
            Icon(Icons.Default.PlayArrow, contentDescription = null)
            Text(
                if (subMode == DowrSubMode.DOWR_PLUS) {
                    "شروع دُور پلاس (${Categories.toPersianDigits(pairCount)} تیم)"
                } else {
                    "شروع دُور کلاسیک (${Categories.toPersianDigits(pairCount)} تیم)"
                },
                fontWeight = FontWeight.ExtraBold,
                fontSize = 18.sp
            )
        }
    }
}
