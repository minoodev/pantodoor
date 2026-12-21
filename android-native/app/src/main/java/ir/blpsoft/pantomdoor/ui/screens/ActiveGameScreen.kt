package ir.blpsoft.pantomdoor.ui.screens

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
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
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.SkipNext
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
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
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.core.BannerAdSlot
import ir.blpsoft.pantomdoor.core.SoundEffects
import ir.blpsoft.pantomdoor.data.AdSettings
import ir.blpsoft.pantomdoor.data.Categories
import ir.blpsoft.pantomdoor.data.GameConfig
import ir.blpsoft.pantomdoor.data.GameHistoryRecord
import ir.blpsoft.pantomdoor.data.GameMode
import ir.blpsoft.pantomdoor.data.RoundLog
import ir.blpsoft.pantomdoor.data.RoundResult
import ir.blpsoft.pantomdoor.data.Team
import ir.blpsoft.pantomdoor.data.TeamSnapshot
import ir.blpsoft.pantomdoor.data.WordEntry
import ir.blpsoft.pantomdoor.data.WordRepository
import ir.blpsoft.pantomdoor.ui.components.CircularTimer
import ir.blpsoft.pantomdoor.ui.theme.CobaltPrimary
import ir.blpsoft.pantomdoor.ui.theme.CoralAccent
import ir.blpsoft.pantomdoor.ui.theme.CrimsonFoul
import ir.blpsoft.pantomdoor.ui.theme.EmeraldOk
import kotlinx.coroutines.delay

private enum class GamePhase {
    TURN_READY, CARD_CHOICE, PLAYING, PAUSED, TURN_SUMMARY, GAME_OVER
}

@Composable
fun ActiveGameScreen(
    config: GameConfig,
    initialTeams: List<Team>,
    wordRepo: WordRepository,
    sound: SoundEffects,
    adSettings: AdSettings,
    onExit: () -> Unit,
    onSaveHistory: (GameHistoryRecord) -> Unit,
    onOpenAdSettings: () -> Unit
) {
    val teams = remember { mutableStateListOf(*initialTeams.toTypedArray()) }
    var phase by remember { mutableStateOf(GamePhase.TURN_READY) }
    var currentRound by remember { mutableIntStateOf(1) }
    var currentTeamIdx by remember { mutableIntStateOf(0) }
    var remainingSec by remember { mutableIntStateOf(config.turnDurationSec) }
    var skipsUsed by remember { mutableIntStateOf(0) }
    var choiceCards by remember { mutableStateOf<List<WordEntry>>(emptyList()) }
    var activeWord by remember { mutableStateOf<WordEntry?>(null) }
    var cardFlipCounter by remember { mutableIntStateOf(0) }
    val turnLogs = remember { mutableStateListOf<RoundLog>() }
    val allLogs = remember { mutableStateListOf<RoundLog>() }
    val usedIds = remember { mutableSetOf<String>() }
    var historySaved by remember { mutableStateOf(false) }
    var showExitDialog by remember { mutableStateOf(false) }

    val activeTeam = teams[currentTeamIdx]
    val accent = if (config.mode == GameMode.DOWR) CoralAccent else CobaltPrimary
    val rankedTeams = teams.sortedWith(
        compareByDescending<Team> { it.score }
            .thenByDescending { it.correctCount }
            .thenBy { it.totalTimeUsedSec }
    )

    // 3D perspective card flip animation using Compose graphicsLayer
    val density = LocalDensity.current.density
    val cardScale by animateFloatAsState(
        targetValue = if (cardFlipCounter % 2 == 0) 1f else 0.99f,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
        label = "card_scale"
    )
    val cardTiltY by animateFloatAsState(
        targetValue = if (phase == GamePhase.PLAYING) 0f else 12f,
        animationSpec = spring(dampingRatio = 0.65f, stiffness = Spring.StiffnessLow),
        label = "card_tilt_y"
    )

    // Timer tick loop
    LaunchedEffect(phase, remainingSec) {
        if (phase != GamePhase.PLAYING) return@LaunchedEffect
        if (remainingSec <= 0) {
            sound.playTimeUp()
            teams[currentTeamIdx] = activeTeam.copy(
                totalTimeUsedSec = activeTeam.totalTimeUsedSec + config.turnDurationSec,
                roundsPlayed = activeTeam.roundsPlayed + 1
            )
            phase = GamePhase.TURN_SUMMARY
            return@LaunchedEffect
        }
        delay(1000L)
        if (remainingSec <= 11) sound.playTick(remainingSec <= 6)
        remainingSec -= 1
    }

    LaunchedEffect(phase) {
        if (phase == GamePhase.GAME_OVER && !historySaved) {
            historySaved = true
            sound.playVictory()
            onSaveHistory(
                GameHistoryRecord(
                    id = "m_${System.currentTimeMillis()}",
                    timestampMs = System.currentTimeMillis(),
                    mode = config.mode.name,
                    winnerName = rankedTeams.firstOrNull()?.name.orEmpty(),
                    teams = rankedTeams.map {
                        TeamSnapshot(it.name, it.colorHex, it.score, it.correctCount, it.totalTimeUsedSec)
                    },
                    totalWordsPlayed = allLogs.size
                )
            )
        }
    }

    fun nextWord(): WordEntry {
        val w = wordRepo.drawRandomWord(
            categories = config.selectedCategories,
            difficulties = config.difficulties,
            avoidRepeats = config.avoidRepeats,
            excludeIds = usedIds
        )
        usedIds.add(w.id)
        if (config.avoidRepeats) wordRepo.markSeen(w.id)
        cardFlipCounter += 1
        return w
    }

    fun handleResult(result: RoundResult) {
        val word = activeWord ?: return
        when (result) {
            RoundResult.SKIP -> {
                if (skipsUsed >= config.maxSkipsPerTurn) return
                sound.playSkip()
                skipsUsed += 1
                val log = RoundLog("l_${System.currentTimeMillis()}", currentRound, activeTeam.id, activeTeam.name, word = word.text, category = word.category, difficulty = word.difficulty, result = RoundResult.SKIP, pointsDelta = 0, timeUsedSec = 0)
                turnLogs.add(log); allLogs.add(log)
                activeWord = nextWord()
            }
            RoundResult.FOUL -> {
                sound.playFoul()
                val pts = -config.foulPenalty
                val log = RoundLog("l_${System.currentTimeMillis()}", currentRound, activeTeam.id, activeTeam.name, word = word.text, category = word.category, difficulty = word.difficulty, result = RoundResult.FOUL, pointsDelta = pts, timeUsedSec = 0)
                turnLogs.add(log); allLogs.add(log)
                teams[currentTeamIdx] = activeTeam.copy(score = activeTeam.score + pts, foulCount = activeTeam.foulCount + 1)
                if (config.speedRound) {
                    activeWord = nextWord()
                } else {
                    phase = GamePhase.TURN_SUMMARY
                }
            }
            RoundResult.CORRECT -> {
                sound.playCorrect()
                val base = if (config.mode == GameMode.DOWR) 1 else Categories.difficultyPoints(word.difficulty)
                val log = RoundLog("l_${System.currentTimeMillis()}", currentRound, activeTeam.id, activeTeam.name, word = word.text, category = word.category, difficulty = word.difficulty, result = RoundResult.CORRECT, pointsDelta = base, timeUsedSec = 0)
                turnLogs.add(log); allLogs.add(log)
                if (config.speedRound) {
                    teams[currentTeamIdx] = activeTeam.copy(score = activeTeam.score + base, correctCount = activeTeam.correctCount + 1)
                    activeWord = nextWord()
                } else {
                    val elapsed = (config.turnDurationSec - remainingSec).coerceAtLeast(1)
                    teams[currentTeamIdx] = activeTeam.copy(
                        score = activeTeam.score + base,
                        correctCount = activeTeam.correctCount + 1,
                        totalTimeUsedSec = activeTeam.totalTimeUsedSec + elapsed,
                        roundsPlayed = activeTeam.roundsPlayed + 1
                    )
                    phase = GamePhase.TURN_SUMMARY
                }
            }
            RoundResult.TIMEOUT -> Unit
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .padding(16.dp),
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        // Top HUD
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = { if (phase == GamePhase.GAME_OVER) onExit() else showExitDialog = true }) {
                Icon(Icons.Default.Close, contentDescription = "خروج")
            }
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    text = if (config.mode == GameMode.DOWR) "مسابقه دُور کلامی" else "مسابقه پانتومیم",
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = "دور ${Categories.toPersianDigits(currentRound)} از ${Categories.toPersianDigits(config.rounds)} · ${activeTeam.name}",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            if (phase == GamePhase.PLAYING || phase == GamePhase.PAUSED) {
                IconButton(onClick = { phase = if (phase == GamePhase.PLAYING) GamePhase.PAUSED else GamePhase.PLAYING }) {
                    Icon(if (phase == GamePhase.PAUSED) Icons.Default.PlayArrow else Icons.Default.Pause, contentDescription = "توقف")
                }
            } else {
                Spacer(modifier = Modifier.size(48.dp))
            }
        }

        when (phase) {
            GamePhase.TURN_READY -> {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(18.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(82.dp)
                            .clip(RoundedCornerShape(24.dp))
                            .background(Color(activeTeam.colorHex)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(Categories.toPersianDigits(currentTeamIdx + 1), color = Color.White, fontSize = 36.sp, fontWeight = FontWeight.ExtraBold)
                    }
                    Text("نوبت تیم ${activeTeam.name}", fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, textAlign = TextAlign.Center)
                    Text(
                        text = if (config.mode == GameMode.DOWR) {
                            "فقط با صحبت کردن توضیح بده — پانتومیم ممنوع!"
                        } else {
                            "فقط با حرکات بدن و بدون صحبت کردن اجرا کن!"
                        },
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        textAlign = TextAlign.Center
                    )
                    Button(
                        onClick = {
                            turnLogs.clear()
                            skipsUsed = 0
                            remainingSec = config.turnDurationSec
                            if (config.threeCardChoice && !config.speedRound) {
                                choiceCards = wordRepo.drawThreeCards(config.selectedCategories, config.avoidRepeats, usedIds)
                                phase = GamePhase.CARD_CHOICE
                            } else {
                                activeWord = nextWord()
                                phase = GamePhase.PLAYING
                            }
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = accent, contentColor = Color.White),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(54.dp)
                    ) {
                        Icon(Icons.Default.PlayArrow, contentDescription = null)
                        Text(if (config.threeCardChoice && !config.speedRound) "نمایش ۳ کارت انتخابی" else "شروع زمان!", fontWeight = FontWeight.Bold)
                    }
                }
            }

            GamePhase.CARD_CHOICE -> {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("یک کارت انتخاب کنید", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.ExtraBold)
                    choiceCards.forEach { card ->
                        Surface(
                            onClick = {
                                usedIds.add(card.id)
                                if (config.avoidRepeats) wordRepo.markSeen(card.id)
                                activeWord = card
                                remainingSec = config.turnDurationSec
                                phase = GamePhase.PLAYING
                            },
                            shape = RoundedCornerShape(18.dp),
                            color = MaterialTheme.colorScheme.surface,
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(18.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column {
                                    Text(Categories.MAP[card.category]?.title ?: "عمومی", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    Text(Categories.difficultyLabel(card.difficulty), fontSize = 20.sp, fontWeight = FontWeight.Bold)
                                }
                                Text("${Categories.toPersianDigits(Categories.difficultyPoints(card.difficulty))} امتیاز", fontWeight = FontWeight.ExtraBold, color = accent)
                            }
                        }
                    }
                }
            }

            GamePhase.PLAYING -> {
                Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(18.dp)) {
                    CircularTimer(remainingSec = remainingSec, totalSec = config.turnDurationSec, accentColor = accent)

                    // 3D-feel elevated Word Card
                    Surface(
                        shape = RoundedCornerShape(26.dp),
                        color = MaterialTheme.colorScheme.surface,
                        shadowElevation = 6.dp,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        modifier = Modifier
                            .fillMaxWidth()
                            .graphicsLayer {
                                rotationY = cardTiltY
                                scaleX = cardScale
                                scaleY = cardScale
                                cameraDistance = 14f * density
                            }
                    ) {
                        Column(
                            modifier = Modifier.padding(horizontal = 24.dp, vertical = 42.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(14.dp)
                        ) {
                            val w = activeWord
                            if (w != null) {
                                Text(
                                    text = "${Categories.MAP[w.category]?.title ?: "عمومی"} · ${Categories.difficultyLabel(w.difficulty)}",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = accent
                                )
                                Text(
                                    text = w.text,
                                    fontSize = 30.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    textAlign = TextAlign.Center,
                                    lineHeight = 40.sp
                                )
                                if (config.mode == GameMode.DOWR && config.showForbiddenWords && w.forbidden.isNotEmpty()) {
                                    Text(
                                        text = "کلمات ممنوعه: ${w.forbidden.joinToString(" · ")}",
                                        style = MaterialTheme.typography.labelMedium,
                                        color = CrimsonFoul,
                                        textAlign = TextAlign.Center
                                    )
                                }
                            }
                        }
                    }

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Button(
                            onClick = { handleResult(RoundResult.CORRECT) },
                            colors = ButtonDefaults.buttonColors(containerColor = EmeraldOk, contentColor = Color.White),
                            shape = RoundedCornerShape(16.dp),
                            modifier = Modifier
                                .weight(1f)
                                .height(64.dp)
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Icon(Icons.Default.Check, contentDescription = null)
                                Text("صحیح", fontWeight = FontWeight.Bold)
                            }
                        }
                        Button(
                            onClick = { handleResult(RoundResult.SKIP) },
                            enabled = skipsUsed < config.maxSkipsPerTurn,
                            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.surfaceVariant, contentColor = MaterialTheme.colorScheme.onSurface),
                            shape = RoundedCornerShape(16.dp),
                            modifier = Modifier
                                .weight(1f)
                                .height(64.dp)
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Icon(Icons.Default.SkipNext, contentDescription = null)
                                Text("رد (${Categories.toPersianDigits((config.maxSkipsPerTurn - skipsUsed).coerceAtLeast(0))})", fontWeight = FontWeight.Bold)
                            }
                        }
                        Button(
                            onClick = { handleResult(RoundResult.FOUL) },
                            colors = ButtonDefaults.buttonColors(containerColor = CrimsonFoul, contentColor = Color.White),
                            shape = RoundedCornerShape(16.dp),
                            modifier = Modifier
                                .weight(1f)
                                .height(64.dp)
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Icon(Icons.Default.Warning, contentDescription = null)
                                Text("خطا", fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }

            GamePhase.PAUSED -> {
                Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    Text("بازی متوقف است", fontSize = 28.sp, fontWeight = FontWeight.ExtraBold)
                    Button(
                        onClick = { phase = GamePhase.PLAYING },
                        colors = ButtonDefaults.buttonColors(containerColor = accent),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(54.dp)
                    ) {
                        Text("ادامه بازی", fontWeight = FontWeight.Bold)
                    }
                }
            }

            GamePhase.TURN_SUMMARY -> {
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text("پایان نوبت ${activeTeam.name}", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.ExtraBold)
                    Text("امتیاز فعلی: ${Categories.toPersianDigits(activeTeam.score)}", fontWeight = FontWeight.Bold, color = accent)
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            turnLogs.forEachIndexed { i, log ->
                                if (i > 0) HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 8.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text(log.word, fontWeight = FontWeight.SemiBold)
                                    Text(
                                        text = if (log.pointsDelta > 0) "+${Categories.toPersianDigits(log.pointsDelta)}" else Categories.toPersianDigits(log.pointsDelta),
                                        color = if (log.pointsDelta > 0) EmeraldOk else if (log.pointsDelta < 0) CrimsonFoul else MaterialTheme.colorScheme.onSurfaceVariant,
                                        fontWeight = FontWeight.Bold
                                    )
                                }
                            }
                        }
                    }
                    BannerAdSlot(adSettings, "turn_summary", onConfigureClick = onOpenAdSettings)
                    Button(
                        onClick = {
                            if (currentTeamIdx + 1 < teams.size) {
                                currentTeamIdx += 1
                                phase = GamePhase.TURN_READY
                            } else if (currentRound < config.rounds) {
                                currentRound += 1
                                currentTeamIdx = 0
                                phase = GamePhase.TURN_READY
                            } else {
                                phase = GamePhase.GAME_OVER
                            }
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = accent),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(54.dp)
                    ) {
                        Text(
                            if (currentTeamIdx + 1 < teams.size || currentRound < config.rounds) "نوبت تیم بعدی" else "مشاهده برنده نهایی",
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }

            GamePhase.GAME_OVER -> {
                val maxScore = (rankedTeams.firstOrNull()?.score ?: 1).coerceAtLeast(1)
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    Surface(
                        shape = RoundedCornerShape(24.dp),
                        color = Color(0xFF111936),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(24.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Icon(Icons.Default.EmojiEvents, contentDescription = null, tint = Color(0xFFF59F00), modifier = Modifier.size(48.dp))
                            Text("برنده مسابقه", color = Color(0xFFC7D2FE))
                            Text(rankedTeams.firstOrNull()?.name.orEmpty(), fontSize = 30.sp, fontWeight = FontWeight.ExtraBold, color = Color.White)
                        }
                    }

                    rankedTeams.forEachIndexed { idx, t ->
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = MaterialTheme.colorScheme.surface,
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Box(
                                            modifier = Modifier
                                                .size(26.dp)
                                                .clip(CircleShape)
                                                .background(Color(t.colorHex)),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Text(Categories.toPersianDigits(idx + 1), color = Color.White, fontWeight = FontWeight.Bold)
                                        }
                                        Text(t.name, fontWeight = FontWeight.Bold)
                                    }
                                    Text("${Categories.toPersianDigits(t.score)} امتیاز", fontWeight = FontWeight.ExtraBold)
                                }
                                LinearProgressIndicator(
                                    progress = { (t.score.coerceAtLeast(0).toFloat() / maxScore).coerceIn(0.05f, 1f) },
                                    color = Color(t.colorHex),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(8.dp)
                                        .clip(RoundedCornerShape(8.dp))
                                )
                            }
                        }
                    }

                    BannerAdSlot(adSettings, "game_over", onConfigureClick = onOpenAdSettings)

                    Button(
                        onClick = {
                            historySaved = false
                            usedIds.clear()
                            allLogs.clear()
                            turnLogs.clear()
                            teams.clear()
                            teams.addAll(initialTeams)
                            currentRound = 1
                            currentTeamIdx = 0
                            phase = GamePhase.TURN_READY
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = accent),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(50.dp)
                    ) {
                        Icon(Icons.Default.Refresh, contentDescription = null)
                        Text("بازی مجدد", fontWeight = FontWeight.Bold)
                    }
                    OutlinedButton(
                        onClick = onExit,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(50.dp)
                    ) {
                        Text("بازگشت به خانه")
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(4.dp))
    }

    if (showExitDialog) {
        AlertDialog(
            onDismissRequest = { showExitDialog = false },
            title = { Text("خروج از مسابقه؟") },
            text = { Text("امتیازهای دور فعلی ذخیره نخواهد شد.") },
            confirmButton = {
                TextButton(onClick = onExit) { Text("خروج", color = CrimsonFoul) }
            },
            dismissButton = {
                TextButton(onClick = { showExitDialog = false }) { Text("ادامه") }
            }
        )
    }
}
