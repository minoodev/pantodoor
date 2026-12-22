package ir.blpsoft.pantomdoor.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.MusicNote
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Shuffle
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.data.AppSettings
import ir.blpsoft.pantomdoor.data.Categories
import ir.blpsoft.pantomdoor.data.DowrSubMode
import ir.blpsoft.pantomdoor.data.GameConfig
import ir.blpsoft.pantomdoor.data.GameMode
import ir.blpsoft.pantomdoor.data.Team
import ir.blpsoft.pantomdoor.designsystem.buttons.DsGameButton
import ir.blpsoft.pantomdoor.designsystem.buttons.GameButtonVariant
import ir.blpsoft.pantomdoor.designsystem.components.DsStageCard
import ir.blpsoft.pantomdoor.designsystem.tables.DsRoundTable
import ir.blpsoft.pantomdoor.designsystem.tables.TableSkin
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun DowrSetupScreen(
    categoryCounts: Map<String, Int>,
    settings: AppSettings,
    onStartGame: (GameConfig, List<Team>) -> Unit
) {
    var subMode by remember { mutableStateOf(DowrSubMode.CLASSIC_TEAMS) }
    var selectedSkin by remember { mutableStateOf(TableSkin.CLASSIC_WOOD) }
    var playerCount by remember { mutableIntStateOf(6) } // Strictly 4, 6, 8, or 10 (2-person opposite-seat teams)
    val players = remember {
        mutableStateListOf(*Categories.DEFAULT_PLAYERS.take(10).toTypedArray())
    }
    var timerDurationSec by remember { mutableIntStateOf(120) } // Default 2:00 minutes!
    var foulPenaltyPts by remember { mutableIntStateOf(10) }
    var bombPenaltyPts by remember { mutableIntStateOf(20) }
    var musicEnabled by remember { mutableStateOf(true) }
    var showForbidden by remember { mutableStateOf(true) }
    val selectedCats = remember {
        mutableStateListOf(*Categories.ALL.filter { it.id != "verbs" }.map { it.id }.toTypedArray())
    }
    var errorMsg by remember { mutableStateOf("") }

    val activePlayers = players.take(playerCount)
    val pairCount = playerCount / 2

    val previewTeams = (0 until pairCount).map { teamIdx ->
        val m = listOf(activePlayers[teamIdx], activePlayers[teamIdx + pairCount])
        Team(
            id = "preview_$teamIdx",
            name = m.joinToString(" و "),
            colorHex = Categories.TEAM_COLORS[teamIdx % Categories.TEAM_COLORS.size],
            members = m
        )
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Header Card
        DsStageCard(
            topColor = Color(0xEE55219E),
            bottomColor = Color(0xF2200B45),
            borderColor = GameColors.GoldBright,
            lipColor = Color(0xFF14052B)
        ) {
            Text(
                "تیم‌های دونفره (۴، ۶، ۸ یا ۱۰ نفر) · روبه‌روی هم",
                style = MaterialTheme.typography.labelSmall,
                color = GameColors.GoldBright,
                fontWeight = FontWeight.Bold
            )
            Text(
                "میز دُور و دُور پلاس",
                fontSize = 26.sp,
                fontWeight = FontWeight.ExtraBold,
                color = Color.White
            )
            Text(
                "امتیازدهی سرعتی: زیر ۱۰ث = +۱۰ و هر ۵ث بعد ۲ امتیاز کم می‌شود (۱۰–۱۵ث: +۸، ۱۵–۲۰ث: +۶...). همراه با آهنگ هیجانی و جریمه بمب سر ۰:۰۰!",
                style = MaterialTheme.typography.bodySmall,
                color = Color(0xFFEDE9FE)
            )
        }

        // Sub-modes
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            DsGameButton(
                onClick = { subMode = DowrSubMode.CLASSIC_TEAMS },
                variant = if (subMode == DowrSubMode.CLASSIC_TEAMS) GameButtonVariant.PRIMARY_GOLD else GameButtonVariant.GLASS,
                modifier = Modifier.weight(1f),
                height = 50.dp
            ) {
                Text("دُور کلاسیک (میز)", fontWeight = FontWeight.ExtraBold)
            }
            DsGameButton(
                onClick = { subMode = DowrSubMode.DOWR_PLUS },
                variant = if (subMode == DowrSubMode.DOWR_PLUS) GameButtonVariant.PURPLE else GameButtonVariant.GLASS,
                modifier = Modifier.weight(1f),
                height = 50.dp
            ) {
                Text("دُور پلاس (سرعت)", fontWeight = FontWeight.ExtraBold)
            }
        }

        // Strict 4 / 6 / 8 / 10 Player Selector + Live 4-Skin Round Table Preview
        DsStageCard(borderColor = GameColors.NeonPurple) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    "تعداد بازیکنان (${Categories.toPersianDigits(pairCount)} تیم دونفره)",
                    fontWeight = FontWeight.ExtraBold,
                    color = Color.White
                )
                DsGameButton(
                    onClick = {
                        val shuffled = activePlayers.shuffled()
                        shuffled.forEachIndexed { idx, s -> players[idx] = s }
                    },
                    variant = GameButtonVariant.PRIMARY_GOLD,
                    height = 38.dp,
                    lipHeight = 3.dp,
                    cornerRadius = 12.dp
                ) {
                    Icon(Icons.Default.Shuffle, contentDescription = null, modifier = Modifier.size(16.dp))
                    Text("قرعه‌کشی یارها", fontWeight = FontWeight.ExtraBold, fontSize = 11.sp)
                }
            }

            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(4, 6, 8, 10).forEach { count ->
                    val active = playerCount == count
                    DsGameButton(
                        onClick = { playerCount = count },
                        variant = if (active) GameButtonVariant.WARNING else GameButtonVariant.GLASS,
                        modifier = Modifier.weight(1f),
                        height = 46.dp,
                        lipHeight = 4.dp,
                        cornerRadius = 14.dp
                    ) {
                        Text("${Categories.toPersianDigits(count)} نفر", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                    }
                }
            }

            // Live 4-Skin Round Table Preview!
            DsRoundTable(
                teams = previewTeams,
                skin = selectedSkin,
                activeSeatIndex = 0,
                centerTitle = "میز دُور",
                centerSubtitle = "${Categories.toPersianDigits(pairCount)} تیم روبه‌رو",
                tableHeight = 296.dp
            )

            // 4 Switchable Table Skin Selector
            Text(
                "انتخاب طرح میز بازی:",
                style = MaterialTheme.typography.labelMedium,
                color = GameColors.GoldBright
            )
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                TableSkin.entries.forEach { skin ->
                    val active = selectedSkin == skin
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(14.dp))
                            .background(if (active) Color(0xFF3E1C8A) else Color(0xFF140B28))
                            .border(
                                width = if (active) 2.dp else 1.dp,
                                color = if (active) GameColors.GoldBright else Color(0x44B45CFF),
                                shape = RoundedCornerShape(14.dp)
                            )
                            .clickable { selectedSkin = skin }
                            .padding(vertical = 8.dp, horizontal = 4.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(24.dp)
                                .clip(RoundedCornerShape(999.dp))
                                .background(Brush.radialGradient(listOf(skin.feltTop, skin.feltBottom)))
                                .border(2.5.dp, skin.rimMid, RoundedCornerShape(999.dp))
                        )
                        Text(
                            text = skin.titleFa,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = if (active) GameColors.GoldBright else Color.White,
                            textAlign = TextAlign.Center,
                            maxLines = 1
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
                        .background(Color(0xFF140836))
                        .border(1.dp, teamColor.copy(alpha = 0.55f), RoundedCornerShape(16.dp))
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

        // Timer, Penalties & Music
        DsStageCard(borderColor = GameColors.ElectricBlue, lipColor = Color(0xFF091438)) {
            Text(
                "مدت زمان مسابقه: ${Categories.toPersianDigits(timerDurationSec)} ثانیه",
                fontWeight = FontWeight.ExtraBold,
                color = GameColors.GoldBright
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                listOf(60, 90, 120, 150).forEach { sec ->
                    FilterChip(
                        selected = timerDurationSec == sec,
                        onClick = { timerDurationSec = sec },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = GameColors.GoldBright,
                            selectedLabelColor = GameColors.GoldInk
                        ),
                        label = {
                            Text(
                                if (sec == 120) "۲ دقیقه" else "${Categories.toPersianDigits(sec)}ث",
                                fontWeight = FontWeight.Bold
                            )
                        }
                    )
                }
            }

            Text(
                "جریمه هر خطا / تابو: -${Categories.toPersianDigits(foulPenaltyPts)} امتیاز",
                fontWeight = FontWeight.Bold,
                color = Color(0xFFFFB4C0)
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(5, 10, 15).forEach { pen ->
                    FilterChip(
                        selected = foulPenaltyPts == pen,
                        onClick = { foulPenaltyPts = pen },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = GameColors.Danger,
                            selectedLabelColor = Color.White
                        ),
                        label = { Text("-${Categories.toPersianDigits(pen)}") }
                    )
                }
            }

            if (subMode == DowrSubMode.CLASSIC_TEAMS) {
                Text(
                    "جریمه بمب پایان تایمر (سر ۰:۰۰): -${Categories.toPersianDigits(bombPenaltyPts)} امتیاز",
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFFFF8FA3)
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(10, 20, 30).forEach { pen ->
                        FilterChip(
                            selected = bombPenaltyPts == pen,
                            onClick = { bombPenaltyPts = pen },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = GameColors.Danger,
                                selectedLabelColor = Color.White
                            ),
                            label = { Text("💣 -${Categories.toPersianDigits(pen)}") }
                        )
                    }
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Icon(Icons.Default.MusicNote, contentDescription = null, tint = GameColors.GoldBright)
                    Text("آهنگ هیجانی پلکانی تا ۰:۰۰", fontWeight = FontWeight.Bold, color = Color.White)
                }
                Switch(checked = musicEnabled, onCheckedChange = { musicEnabled = it })
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("نمایش کلمات ممنوعه (تابو)", fontWeight = FontWeight.Bold, color = Color.White)
                Switch(checked = showForbidden, onCheckedChange = { showForbidden = it })
            }
        }

        // Categories (Locked counts ONLY)
        DsStageCard(borderColor = GameColors.PrimaryPurple) {
            Text("موضوعات (${Categories.toPersianDigits(selectedCats.size)} دسته)", fontWeight = FontWeight.ExtraBold, color = Color.White)
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                Icon(Icons.Default.Lock, contentDescription = null, modifier = Modifier.size(14.dp), tint = GameColors.GoldBright)
                Text(
                    "کلمات تا لحظه بازی کاملاً مخفی هستند",
                    style = MaterialTheme.typography.labelSmall,
                    color = GameColors.TextSecondary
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
                        label = { Text("${cat.shortTitle} (${Categories.toPersianDigits(categoryCounts[cat.id] ?: 0)})") }
                    )
                }
            }
            if (errorMsg.isNotEmpty()) {
                Text(errorMsg, color = Color(0xFFFF8FA3), fontWeight = FontWeight.Bold)
            }
        }

        Spacer(modifier = Modifier.height(4.dp))
        DsGameButton(
            onClick = {
                if (selectedCats.isEmpty()) {
                    errorMsg = "حداقل یک دسته‌بندی انتخاب کنید."
                    return@DsGameButton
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
                    rounds = 1,
                    turnDurationSec = timerDurationSec,
                    selectedCategories = selectedCats.toSet(),
                    speedRound = subMode == DowrSubMode.DOWR_PLUS,
                    foulPenalty = foulPenaltyPts,
                    endTimerPenalty = bombPenaltyPts,
                    correctPoints = 10,
                    maxSkipsPerTurn = 99,
                    threeCardChoice = false,
                    showForbiddenWords = showForbidden,
                    avoidRepeats = settings.avoidRepeats,
                    soundEnabled = settings.soundEnabled,
                    musicEnabled = musicEnabled,
                    vibrateEnabled = settings.vibrateEnabled,
                    tableSkin = selectedSkin.name
                )
                onStartGame(config, teams)
            },
            variant = GameButtonVariant.SUCCESS,
            modifier = Modifier.fillMaxWidth(),
            height = 58.dp
        ) {
            Icon(Icons.Default.PlayArrow, contentDescription = null)
            Text(
                if (subMode == DowrSubMode.DOWR_PLUS) {
                    "شروع دُور پلاس (${Categories.toPersianDigits(pairCount)} تیم)"
                } else {
                    "شروع میز دُور (${Categories.toPersianDigits(pairCount)} تیم)"
                },
                fontWeight = FontWeight.ExtraBold,
                fontSize = 18.sp
            )
        }
    }
}
