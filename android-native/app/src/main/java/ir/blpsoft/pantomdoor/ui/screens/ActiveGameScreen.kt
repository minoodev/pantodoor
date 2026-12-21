package ir.blpsoft.pantomdoor.ui.screens

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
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
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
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
import ir.blpsoft.pantomdoor.data.DowrSubMode
import ir.blpsoft.pantomdoor.data.GameConfig
import ir.blpsoft.pantomdoor.data.GameHistoryRecord
import ir.blpsoft.pantomdoor.data.GameMode
import ir.blpsoft.pantomdoor.data.RoundLog
import ir.blpsoft.pantomdoor.data.RoundResult
import ir.blpsoft.pantomdoor.data.Team
import ir.blpsoft.pantomdoor.data.TeamSnapshot
import ir.blpsoft.pantomdoor.data.WordEntry
import ir.blpsoft.pantomdoor.data.WordRepository
import ir.blpsoft.pantomdoor.ui.components.ChunkyGameButton
import ir.blpsoft.pantomdoor.ui.components.CircularTimer
import ir.blpsoft.pantomdoor.ui.components.GameCard
import ir.blpsoft.pantomdoor.ui.theme.CobaltLip
import ir.blpsoft.pantomdoor.ui.theme.CobaltPrimary
import ir.blpsoft.pantomdoor.ui.theme.CoralAccent
import ir.blpsoft.pantomdoor.ui.theme.CoralLip
import ir.blpsoft.pantomdoor.ui.theme.CrimsonFoul
import ir.blpsoft.pantomdoor.ui.theme.CrimsonLip
import ir.blpsoft.pantomdoor.ui.theme.EmeraldLip
import ir.blpsoft.pantomdoor.ui.theme.EmeraldOk
import ir.blpsoft.pantomdoor.ui.theme.SunnyInk
import ir.blpsoft.pantomdoor.ui.theme.SunnyLip
import ir.blpsoft.pantomdoor.ui.theme.SunnyYellow
import kotlinx.coroutines.delay

private enum class GamePhase {
    TURN_READY, CARD_CHOICE, PLAYING, PAUSED, TURN_SUMMARY, GAME_OVER
}

private fun formatSecFa(sec: Int): String {
    val m = sec / 60
    val s = sec % 60
    return if (m == 0) {
        "${Categories.toPersianDigits(s)} ثانیه"
    } else {
        "${Categories.toPersianDigits(m)}:${Categories.toPersianDigits(s.toString().padStart(2, '0'))}"
    }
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
    val isDowrClassic = config.mode == GameMode.DOWR && config.dowrSubMode == DowrSubMode.CLASSIC_TEAMS
    val isDowrPlus = config.mode == GameMode.DOWR && config.dowrSubMode == DowrSubMode.DOWR_PLUS

    val teams = remember { mutableStateListOf(*initialTeams.toTypedArray()) }
    var phase by remember { mutableStateOf(GamePhase.TURN_READY) }
    var currentRound by remember { mutableIntStateOf(1) }
    var currentTeamIdx by remember { mutableIntStateOf(0) }
    var remainingSec by remember { mutableIntStateOf(config.turnDurationSec) }
    var elapsedSec by remember { mutableIntStateOf(0) }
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
    val accent = if (isDowrClassic) CoralAccent else CobaltPrimary
    val accentLip = if (isDowrClassic) CoralLip else CobaltLip

    val speakerName = if (activeTeam.members.size >= 2) {
        activeTeam.members[(currentRound - 1) % activeTeam.members.size]
    } else null
    val guesserName = if (activeTeam.members.size >= 2) {
        activeTeam.members[currentRound % activeTeam.members.size]
    } else null

    val rankedTeams = if (isDowrClassic) {
        teams.sortedWith(
            compareBy<Team> { it.totalTimeUsedSec }
                .thenByDescending { it.correctCount }
        )
    } else {
        teams.sortedWith(
            compareByDescending<Team> { it.score }
                .thenByDescending { it.correctCount }
                .thenBy { it.totalTimeUsedSec }
        )
    }

    val density = LocalDensity.current.density
    val cardScale by animateFloatAsState(
        targetValue = if (cardFlipCounter % 2 == 0) 1f else 0.99f,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
        label = "card_scale"
    )
    val cardTiltY by animateFloatAsState(
        targetValue = if (phase == GamePhase.PLAYING) 0f else 10f,
        animationSpec = spring(dampingRatio = 0.65f, stiffness = Spring.StiffnessLow),
        label = "card_tilt_y"
    )

    // Timer loop: Count UP for Dowr Classic, Count DOWN for Dowr Plus & Pantomime
    LaunchedEffect(phase, remainingSec, elapsedSec) {
        if (phase != GamePhase.PLAYING) return@LaunchedEffect
        if (isDowrClassic) {
            delay(1000L)
            elapsedSec += 1
        } else {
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
    }

    LaunchedEffect(phase) {
        if (phase == GamePhase.GAME_OVER && !historySaved) {
            historySaved = true
            sound.playVictory()
            onSaveHistory(
                GameHistoryRecord(
                    id = "m_${System.currentTimeMillis()}",
                    timestampMs = System.currentTimeMillis(),
                    mode = if (isDowrPlus) "DOWR_PLUS" else config.mode.name,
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

        if (isDowrClassic) {
            val wordSec = elapsedSec.coerceAtLeast(1)
            when (result) {
                RoundResult.SKIP -> {
                    if (skipsUsed >= config.maxSkipsPerTurn) return
                    sound.playSkip()
                    skipsUsed += 1
                    val pen = config.foulPenalty
                    val log = RoundLog("l_${System.currentTimeMillis()}", currentRound, activeTeam.id, activeTeam.name, speakerName, word.text, word.category, word.difficulty, RoundResult.SKIP, pen, pen)
                    turnLogs.add(log); allLogs.add(log)
                    teams[currentTeamIdx] = activeTeam.copy(
                        skipCount = activeTeam.skipCount + 1,
                        totalTimeUsedSec = activeTeam.totalTimeUsedSec + pen
                    )
                    activeWord = nextWord()
                }
                RoundResult.FOUL -> {
                    sound.playFoul()
                    val total = wordSec + config.foulPenalty
                    val log = RoundLog("l_${System.currentTimeMillis()}", currentRound, activeTeam.id, activeTeam.name, speakerName, word.text, word.category, word.difficulty, RoundResult.FOUL, config.foulPenalty, total)
                    turnLogs.add(log); allLogs.add(log)
                    teams[currentTeamIdx] = activeTeam.copy(
                        foulCount = activeTeam.foulCount + 1,
                        totalTimeUsedSec = activeTeam.totalTimeUsedSec + total,
                        roundsPlayed = activeTeam.roundsPlayed + 1
                    )
                    phase = GamePhase.TURN_SUMMARY
                }
                RoundResult.CORRECT -> {
                    sound.playCorrect()
                    val log = RoundLog("l_${System.currentTimeMillis()}", currentRound, activeTeam.id, activeTeam.name, speakerName, word.text, word.category, word.difficulty, RoundResult.CORRECT, 0, wordSec)
                    turnLogs.add(log); allLogs.add(log)
                    teams[currentTeamIdx] = activeTeam.copy(
                        score = activeTeam.score + 1,
                        correctCount = activeTeam.correctCount + 1,
                        totalTimeUsedSec = activeTeam.totalTimeUsedSec + wordSec,
                        roundsPlayed = activeTeam.roundsPlayed + 1
                    )
                    phase = GamePhase.TURN_SUMMARY
                }
                RoundResult.TIMEOUT -> Unit
            }
            return
        }

        // Dowr Plus & Pantomime
        when (result) {
            RoundResult.SKIP -> {
                if (skipsUsed >= config.maxSkipsPerTurn) return
                sound.playSkip()
                skipsUsed += 1
                val log = RoundLog("l_${System.currentTimeMillis()}", currentRound, activeTeam.id, activeTeam.name, speakerName, word.text, word.category, word.difficulty, RoundResult.SKIP, 0, 0)
                turnLogs.add(log); allLogs.add(log)
                activeWord = nextWord()
            }
            RoundResult.FOUL -> {
                sound.playFoul()
                val pts = -config.foulPenalty
                val log = RoundLog("l_${System.currentTimeMillis()}", currentRound, activeTeam.id, activeTeam.name, speakerName, word.text, word.category, word.difficulty, RoundResult.FOUL, pts, 0)
                turnLogs.add(log); allLogs.add(log)
                teams[currentTeamIdx] = activeTeam.copy(
                    score = (activeTeam.score + pts).coerceAtLeast(0),
                    foulCount = activeTeam.foulCount + 1
                )
                if (config.speedRound) {
                    activeWord = nextWord()
                } else {
                    phase = GamePhase.TURN_SUMMARY
                }
            }
            RoundResult.CORRECT -> {
                sound.playCorrect()
                val base = if (config.mode == GameMode.DOWR) 1 else Categories.difficultyPoints(word.difficulty)
                val log = RoundLog("l_${System.currentTimeMillis()}", currentRound, activeTeam.id, activeTeam.name, speakerName, word.text, word.category, word.difficulty, RoundResult.CORRECT, base, 0)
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
                    text = when {
                        isDowrClassic -> "دُور کلاسیک"
                        isDowrPlus -> "دُور پلاس"
                        else -> "پانتومیم (ادابازی)"
                    },
                    fontWeight = FontWeight.ExtraBold
                )
                Text(
                    text = "راند ${Categories.toPersianDigits(currentRound)} از ${Categories.toPersianDigits(config.rounds)} · ${activeTeam.name}",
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
                    verticalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(88.dp)
                            .clip(RoundedCornerShape(28.dp))
                            .background(Color(activeTeam.colorHex)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            Categories.toPersianDigits(currentTeamIdx + 1),
                            color = Color.White,
                            fontSize = 38.sp,
                            fontWeight = FontWeight.ExtraBold
                        )
                    }
                    Text("نوبت ${activeTeam.name}", fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, textAlign = TextAlign.Center)
                    if (speakerName != null && guesserName != null) {
                        Text(
                            "گوینده: $speakerName  ⇄  حدس‌زننده: $guesserName",
                            fontWeight = FontWeight.Bold,
                            color = accent
                        )
                    }
                    Text(
                        text = when {
                            isDowrClassic -> "تایمر از صفر می‌شمارد؛ سریع برسان تا زمان کل تیم کم بماند!"
                            isDowrPlus -> "${Categories.toPersianDigits(config.turnDurationSec)} ثانیه زمان دارید؛ بیشترین کلمه را توضیح بدهید!"
                            else -> "فقط با حرکت دست و صورت اجرا کن — صحبت کردن خطاست!"
                        },
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        textAlign = TextAlign.Center
                    )
                    ChunkyGameButton(
                        onClick = {
                            turnLogs.clear()
                            skipsUsed = 0
                            elapsedSec = 0
                            remainingSec = config.turnDurationSec
                            if (config.threeCardChoice && !config.speedRound && config.mode == GameMode.PANTOMIME) {
                                choiceCards = wordRepo.drawThreeCards(config.selectedCategories, config.avoidRepeats, usedIds)
                                phase = GamePhase.CARD_CHOICE
                            } else {
                                activeWord = nextWord()
                                phase = GamePhase.PLAYING
                            }
                        },
                        containerColor = accent,
                        lipColor = accentLip,
                        modifier = Modifier.fillMaxWidth(),
                        height = 56.dp
                    ) {
                        Icon(Icons.Default.PlayArrow, contentDescription = null)
                        Text(
                            if (isDowrClassic) "شروع کرنومتر!" else "شروع زمان!",
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 18.sp
                        )
                    }
                }
            }

            GamePhase.CARD_CHOICE -> {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("یک کارت انتخاب کنید", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.ExtraBold)
                    choiceCards.forEach { card ->
                        GameCard(
                            borderColor = when (card.difficulty) {
                                1 -> EmeraldOk
                                2 -> SunnyYellow
                                else -> CrimsonFoul
                            },
                            lipColor = when (card.difficulty) {
                                1 -> EmeraldLip
                                2 -> SunnyLip
                                else -> CrimsonLip
                            }
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column {
                                    Text(Categories.MAP[card.category]?.title ?: "عمومی", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    Text(Categories.difficultyLabel(card.difficulty), fontSize = 22.sp, fontWeight = FontWeight.ExtraBold)
                                }
                                ChunkyGameButton(
                                    onClick = {
                                        usedIds.add(card.id)
                                        if (config.avoidRepeats) wordRepo.markSeen(card.id)
                                        activeWord = card
                                        remainingSec = config.turnDurationSec
                                        phase = GamePhase.PLAYING
                                    },
                                    containerColor = CobaltPrimary,
                                    lipColor = CobaltLip,
                                    height = 42.dp,
                                    lipHeight = 3.dp
                                ) {
                                    Text("${Categories.toPersianDigits(Categories.difficultyPoints(card.difficulty))} امتیاز", fontWeight = FontWeight.ExtraBold)
                                }
                            }
                        }
                    }
                }
            }

            GamePhase.PLAYING -> {
                Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    CircularTimer(
                        remainingSec = if (isDowrClassic) elapsedSec else remainingSec,
                        totalSec = if (isDowrClassic) 60 else config.turnDurationSec,
                        accentColor = accent,
                        countUp = isDowrClassic
                    )

                    if (speakerName != null && guesserName != null) {
                        Text(
                            "گوینده: $speakerName · حدس‌زننده: $guesserName",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }

                    GameCard(
                        lipColor = accent,
                        modifier = Modifier.graphicsLayer {
                            rotationY = cardTiltY
                            scaleX = cardScale
                            scaleY = cardScale
                            cameraDistance = 14f * density
                        }
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 28.dp, horizontal = 8.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            val w = activeWord
                            if (w != null) {
                                Text(
                                    text = "${Categories.MAP[w.category]?.title ?: "عمومی"} · ${Categories.difficultyLabel(w.difficulty)}",
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.Bold,
                                    color = accent
                                )
                                Text(
                                    text = w.text,
                                    fontSize = 32.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    textAlign = TextAlign.Center,
                                    lineHeight = 42.sp
                                )
                                if (config.mode == GameMode.DOWR && config.showForbiddenWords && w.forbidden.isNotEmpty()) {
                                    Text(
                                        text = "ممنوعه: ${w.forbidden.joinToString(" · ")}",
                                        style = MaterialTheme.typography.labelMedium,
                                        fontWeight = FontWeight.Bold,
                                        color = CrimsonFoul,
                                        textAlign = TextAlign.Center
                                    )
                                }
                            }
                        }
                    }

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        ChunkyGameButton(
                            onClick = { handleResult(RoundResult.CORRECT) },
                            containerColor = EmeraldOk,
                            lipColor = EmeraldLip,
                            modifier = Modifier.weight(1f),
                            height = 66.dp
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Icon(Icons.Default.Check, contentDescription = null)
                                Text(if (isDowrClassic) "صحیح! پاس" else "صحیح", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                            }
                        }
                        ChunkyGameButton(
                            onClick = { handleResult(RoundResult.SKIP) },
                            enabled = skipsUsed < config.maxSkipsPerTurn,
                            containerColor = SunnyYellow,
                            lipColor = SunnyLip,
                            contentColor = SunnyInk,
                            modifier = Modifier.weight(1f),
                            height = 66.dp
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Icon(Icons.Default.SkipNext, contentDescription = null)
                                Text(
                                    if (isDowrClassic) "تعویض (+${Categories.toPersianDigits(config.foulPenalty)}ث)"
                                    else "رد",
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 12.sp
                                )
                            }
                        }
                        ChunkyGameButton(
                            onClick = { handleResult(RoundResult.FOUL) },
                            containerColor = CrimsonFoul,
                            lipColor = CrimsonLip,
                            modifier = Modifier.weight(1f),
                            height = 66.dp
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Icon(Icons.Default.Warning, contentDescription = null)
                                Text(
                                    if (isDowrClassic) "خطا (+${Categories.toPersianDigits(config.foulPenalty)}ث)" else "خطا",
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 12.sp
                                )
                            }
                        }
                    }
                }
            }

            GamePhase.PAUSED -> {
                Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    Text("بازی متوقف است", fontSize = 28.sp, fontWeight = FontWeight.ExtraBold)
                    ChunkyGameButton(
                        onClick = { phase = GamePhase.PLAYING },
                        containerColor = accent,
                        lipColor = accentLip,
                        modifier = Modifier.fillMaxWidth(),
                        height = 54.dp
                    ) {
                        Text("ادامه بازی", fontWeight = FontWeight.ExtraBold, fontSize = 18.sp)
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
                    Text(
                        text = if (isDowrClassic) {
                            "زمان کل تیم: ${formatSecFa(activeTeam.totalTimeUsedSec)}"
                        } else {
                            "امتیاز فعلی: ${Categories.toPersianDigits(activeTeam.score)}"
                        },
                        fontWeight = FontWeight.ExtraBold,
                        color = accent
                    )
                    GameCard(lipColor = accent.copy(alpha = 0.25f)) {
                        turnLogs.forEachIndexed { i, log ->
                            if (i > 0) HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 6.dp),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text(log.word, fontWeight = FontWeight.Bold)
                                Text(
                                    text = if (isDowrClassic) formatSecFa(log.timeUsedSec)
                                    else if (log.pointsDelta > 0) "+${Categories.toPersianDigits(log.pointsDelta)}"
                                    else Categories.toPersianDigits(log.pointsDelta),
                                    color = if (log.result == RoundResult.CORRECT) EmeraldOk else CrimsonFoul,
                                    fontWeight = FontWeight.ExtraBold
                                )
                            }
                        }
                    }
                    BannerAdSlot(adSettings, "turn_summary", onConfigureClick = onOpenAdSettings)
                    ChunkyGameButton(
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
                        containerColor = accent,
                        lipColor = accentLip,
                        modifier = Modifier.fillMaxWidth(),
                        height = 54.dp
                    ) {
                        Text(
                            if (currentTeamIdx + 1 < teams.size || currentRound < config.rounds) "پاس گوشی به تیم بعدی" else "مشاهده برنده نهایی",
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 16.sp
                        )
                    }
                }
            }

            GamePhase.GAME_OVER -> {
                val maxScore = (rankedTeams.firstOrNull()?.score ?: 1).coerceAtLeast(1)
                val maxTime = (rankedTeams.maxOfOrNull { it.totalTimeUsedSec } ?: 1).coerceAtLeast(1)
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    GameCard(
                        backgroundColor = SunnyYellow,
                        borderColor = Color(0xFFFFE899),
                        lipColor = SunnyLip
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Icon(Icons.Default.EmojiEvents, contentDescription = null, tint = Color.White, modifier = Modifier.size(56.dp))
                            Text(
                                if (isDowrClassic) "قهرمان کمترین زمان (دُور کلاسیک)" else "قهرمان مسابقه",
                                color = SunnyInk,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                rankedTeams.firstOrNull()?.name.orEmpty(),
                                fontSize = 30.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = SunnyInk
                            )
                        }
                    }

                    rankedTeams.forEachIndexed { idx, t ->
                        GameCard(lipColor = Color(t.colorHex)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Box(
                                        modifier = Modifier
                                            .size(28.dp)
                                            .clip(CircleShape)
                                            .background(Color(t.colorHex)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(Categories.toPersianDigits(idx + 1), color = Color.White, fontWeight = FontWeight.ExtraBold)
                                    }
                                    Text(t.name, fontWeight = FontWeight.ExtraBold)
                                }
                                Text(
                                    if (isDowrClassic) formatSecFa(t.totalTimeUsedSec)
                                    else "${Categories.toPersianDigits(t.score)} امتیاز",
                                    fontWeight = FontWeight.ExtraBold
                                )
                            }
                            LinearProgressIndicator(
                                progress = {
                                    if (isDowrClassic) (t.totalTimeUsedSec.toFloat() / maxTime).coerceIn(0.1f, 1f)
                                    else (t.score.coerceAtLeast(0).toFloat() / maxScore).coerceIn(0.08f, 1f)
                                },
                                color = Color(t.colorHex),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(10.dp)
                                    .clip(RoundedCornerShape(8.dp))
                            )
                        }
                    }

                    BannerAdSlot(adSettings, "game_over", onConfigureClick = onOpenAdSettings)

                    ChunkyGameButton(
                        onClick = {
                            historySaved = false
                            usedIds.clear()
                            allLogs.clear()
                            turnLogs.clear()
                            teams.clear()
                            teams.addAll(initialTeams)
                            currentRound = 1
                            currentTeamIdx = 0
                            elapsedSec = 0
                            phase = GamePhase.TURN_READY
                        },
                        containerColor = accent,
                        lipColor = accentLip,
                        modifier = Modifier.fillMaxWidth(),
                        height = 52.dp
                    ) {
                        Icon(Icons.Default.Refresh, contentDescription = null)
                        Text("بازی مجدد", fontWeight = FontWeight.ExtraBold)
                    }
                    ChunkyGameButton(
                        onClick = onExit,
                        containerColor = MaterialTheme.colorScheme.surface,
                        lipColor = MaterialTheme.colorScheme.outlineVariant,
                        contentColor = MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.fillMaxWidth(),
                        height = 50.dp
                    ) {
                        Text("بازگشت به خانه", fontWeight = FontWeight.ExtraBold)
                    }
                }
            }
        }
    }

    if (showExitDialog) {
        AlertDialog(
            onDismissRequest = { showExitDialog = false },
            title = { Text("خروج از مسابقه؟", fontWeight = FontWeight.Bold) },
            text = { Text("امتیازها و زمان‌های دور فعلی ذخیره نخواهد شد.") },
            confirmButton = {
                TextButton(onClick = onExit) { Text("خروج", color = CrimsonFoul, fontWeight = FontWeight.Bold) }
            },
            dismissButton = {
                TextButton(onClick = { showExitDialog = false }) { Text("ادامه بازی") }
            }
        )
    }
}
