package ir.blpsoft.pantomdoor.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.MusicNote
import androidx.compose.material.icons.filled.MusicOff
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.SkipNext
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.R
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
import ir.blpsoft.pantomdoor.designsystem.avatars.AvatarEmotion
import ir.blpsoft.pantomdoor.designsystem.avatars.CartoonPlayerAvatar
import ir.blpsoft.pantomdoor.designsystem.backgrounds.StageBackdropStyle
import ir.blpsoft.pantomdoor.designsystem.backgrounds.TheatricalStageBackground
import ir.blpsoft.pantomdoor.designsystem.buttons.GameButtonVariant
import ir.blpsoft.pantomdoor.designsystem.components.DsIconBadgeButton
import ir.blpsoft.pantomdoor.designsystem.components.DsToastBanner
import ir.blpsoft.pantomdoor.designsystem.dialogs.DsConfirmDialog
import ir.blpsoft.pantomdoor.designsystem.tables.DsRoundTable
import ir.blpsoft.pantomdoor.designsystem.tables.TableSkin
import ir.blpsoft.pantomdoor.designsystem.tables.buildDsTableSeats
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
    TURN_READY, CARD_CHOICE, PLAYING, PAUSED, BOMB_ALERT, TURN_SUMMARY, GAME_OVER
}

private fun formatClockFa(sec: Int): String {
    val safe = sec.coerceAtLeast(0)
    val m = safe / 60
    val s = (safe % 60).toString().padStart(2, '0')
    return "${Categories.toPersianDigits(m)}:${Categories.toPersianDigits(s)}"
}

/**
 * Speed-based scoring for Dowr:
 * < 10s -> 10 pts, 10..14s -> 8 pts, 15..19s -> 6 pts,
 * 20..24s -> 4 pts, 25..29s -> 2 pts, 30s+ -> 0 pts.
 */
private fun calcDowrSpeedPoints(wordSec: Int, maxPts: Int = 10): Int {
    if (wordSec < 10) return maxPts
    val dropSteps = ((wordSec - 10) / 5) + 1
    return (maxPts - dropSteps * 2).coerceAtLeast(0)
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
    var activeSeatIdx by remember { mutableIntStateOf(0) }
    var remainingSec by remember { mutableIntStateOf(config.turnDurationSec) }
    var wordElapsedSec by remember { mutableIntStateOf(0) }
    var skipsUsed by remember { mutableIntStateOf(0) }
    var musicOn by remember { mutableStateOf(config.musicEnabled) }
    var choiceCards by remember { mutableStateOf<List<WordEntry>>(emptyList()) }
    var activeWord by remember { mutableStateOf<WordEntry?>(null) }
    var cardFlipCounter by remember { mutableIntStateOf(0) }
    var floatingFeedback by remember { mutableStateOf<Pair<String, Color>?>(null) }
    var bombVictimText by remember { mutableStateOf("") }
    var shakeTick by remember { mutableIntStateOf(0) }

    val turnLogs = remember { mutableStateListOf<RoundLog>() }
    val allLogs = remember { mutableStateListOf<RoundLog>() }
    val usedIds = remember { mutableSetOf<String>() }
    var historySaved by remember { mutableStateOf(false) }
    var showExitDialog by remember { mutableStateOf(false) }

    val tableSkin = remember(config.tableSkin) {
        TableSkin.entries.firstOrNull { it.name == config.tableSkin } ?: TableSkin.CLASSIC_WOOD
    }
    val seats = remember(teams.size) { buildDsTableSeats(teams) }
    val activeSeat = seats.getOrNull(activeSeatIdx % seats.size.coerceAtLeast(1))
    val activeTeamIndexResolved = if (isDowrClassic && activeSeat != null) activeSeat.teamIndex else currentTeamIdx
    val activeTeam = teams[activeTeamIndexResolved.coerceIn(0, teams.lastIndex)]
    val partnerSeat = activeSeat?.let { seats.getOrNull(it.partnerSeatIndex) }

    val accent = if (isDowrClassic) SunnyYellow else CobaltPrimary
    val accentLip = if (isDowrClassic) SunnyLip else CobaltLip

    val rankedTeams = teams.sortedWith(
        compareByDescending<Team> { it.score }
            .thenByDescending { it.correctCount }
            .thenBy { it.foulCount + it.bombPenaltyCount }
    )

    val cardScale by animateFloatAsState(
        targetValue = if (cardFlipCounter % 2 == 0) 1f else 0.99f,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
        label = "card_scale"
    )
    val shakeOffset by animateFloatAsState(
        targetValue = if (shakeTick % 2 == 0) 0f else 12f,
        animationSpec = spring(dampingRatio = 0.25f, stiffness = Spring.StiffnessHigh),
        label = "card_shake"
    )

    // Stop music when leaving screen
    DisposableEffect(Unit) {
        onDispose { sound.stopTensionMusic() }
    }

    // Manage escalating background music lifecycle
    LaunchedEffect(phase, musicOn, config.soundEnabled) {
        if (phase == GamePhase.PLAYING && musicOn && config.soundEnabled) {
            sound.startTensionMusic(remainingSec, config.turnDurationSec)
        } else {
            sound.stopTensionMusic()
        }
    }

    // Auto-clear non-blocking floating feedback badge
    LaunchedEffect(floatingFeedback) {
        if (floatingFeedback != null) {
            delay(850L)
            floatingFeedback = null
        }
    }

    // Nonstop Countdown Timer (including 2:00 continuous Dowr Classic!)
    LaunchedEffect(phase, remainingSec) {
        if (phase != GamePhase.PLAYING) return@LaunchedEffect
        sound.updateTensionProgress(remainingSec, config.turnDurationSec)

        if (remainingSec <= 0) {
            sound.stopTensionMusic()
            if (isDowrClassic) {
                // End-of-2-minute BOMB penalty for whoever holds the phone!
                val pen = config.endTimerPenalty
                val holderName = activeSeat?.playerName ?: activeTeam.name
                sound.playBombPenalty()
                teams[activeTeamIndexResolved] = activeTeam.copy(
                    score = activeTeam.score - pen,
                    bombPenaltyCount = activeTeam.bombPenaltyCount + 1
                )
                allLogs.add(
                    RoundLog(
                        id = "bomb_${System.currentTimeMillis()}",
                        roundNumber = currentRound,
                        teamId = activeTeam.id,
                        teamName = activeTeam.name,
                        speakerName = holderName,
                        word = activeWord?.text ?: "پایان تایمر",
                        category = activeWord?.category ?: "general",
                        difficulty = activeWord?.difficulty ?: 1,
                        result = RoundResult.BOMB_PENALTY,
                        pointsDelta = -pen,
                        timeUsedSec = 0
                    )
                )
                bombVictimText = "$holderName (${activeTeam.name}) سر ۰:۰۰ گوشی دستش بود! -${Categories.toPersianDigits(pen)} امتیاز جریمه بمب"
                phase = GamePhase.BOMB_ALERT
            } else {
                sound.playTimeUp()
                teams[activeTeamIndexResolved] = activeTeam.copy(
                    totalTimeUsedSec = activeTeam.totalTimeUsedSec + config.turnDurationSec,
                    roundsPlayed = activeTeam.roundsPlayed + 1
                )
                phase = GamePhase.TURN_SUMMARY
            }
            return@LaunchedEffect
        }

        delay(1000L)
        if (remainingSec <= 11) sound.playTick(remainingSec <= 6)
        remainingSec -= 1
        wordElapsedSec += 1
    }

    LaunchedEffect(phase) {
        if (phase == GamePhase.GAME_OVER && !historySaved) {
            historySaved = true
            sound.stopTensionMusic()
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
            excludeIds = usedIds,
            wordLengthTier = config.wordLengthTier
        )
        usedIds.add(w.id)
        if (config.avoidRepeats) wordRepo.markSeen(w.id)
        cardFlipCounter += 1
        return w
    }

    fun handleResult(result: RoundResult) {
        val word = activeWord ?: return

        if (isDowrClassic) {
            val wordSec = wordElapsedSec
            when (result) {
                RoundResult.CORRECT -> {
                    // Speed-based points (<10s: 10, -2 every 5s), auto-advance around live table!
                    sound.playCorrect()
                    val pts = calcDowrSpeedPoints(wordSec, config.correctPoints)
                    val log = RoundLog(
                        "l_${System.currentTimeMillis()}", currentRound, activeTeam.id, activeTeam.name,
                        activeSeat?.playerName, word.text, word.category, word.difficulty,
                        RoundResult.CORRECT, pts, wordSec
                    )
                    turnLogs.add(log); allLogs.add(log)
                    teams[activeTeamIndexResolved] = activeTeam.copy(
                        score = activeTeam.score + pts,
                        correctCount = activeTeam.correctCount + 1
                    )
                    floatingFeedback = "در ${Categories.toPersianDigits(wordSec)}ث! +${Categories.toPersianDigits(pts)} امتیاز" to (if (pts > 0) EmeraldOk else CobaltPrimary)
                    activeSeatIdx = (activeSeatIdx + 1) % seats.size.coerceAtLeast(1)
                    wordElapsedSec = 0
                    activeWord = nextWord()
                }
                RoundResult.SKIP -> {
                    // In Dowr: «کلمه بعدی» always available and deducts -1 point!
                    sound.playSkip()
                    skipsUsed += 1
                    val log = RoundLog(
                        "l_${System.currentTimeMillis()}", currentRound, activeTeam.id, activeTeam.name,
                        activeSeat?.playerName, word.text, word.category, word.difficulty,
                        RoundResult.SKIP, -1, wordSec
                    )
                    turnLogs.add(log); allLogs.add(log)
                    teams[activeTeamIndexResolved] = activeTeam.copy(
                        score = activeTeam.score - 1,
                        skipCount = activeTeam.skipCount + 1
                    )
                    floatingFeedback = "کلمه بعدی · -۱ امتیاز" to SunnyYellow
                    wordElapsedSec = 0
                    activeWord = nextWord()
                }
                RoundResult.FOUL -> Unit
                RoundResult.TIMEOUT, RoundResult.BOMB_PENALTY -> Unit
            }
            return
        }

        // Dowr Plus & Pantomime
        when (result) {
            RoundResult.SKIP -> {
                if (isDowrPlus) {
                    // Dowr Plus: «کلمه بعدی» always available and deducts -1 point!
                    sound.playSkip()
                    skipsUsed += 1
                    val log = RoundLog("l_${System.currentTimeMillis()}", currentRound, activeTeam.id, activeTeam.name, null, word.text, word.category, word.difficulty, RoundResult.SKIP, -1, wordElapsedSec)
                    turnLogs.add(log); allLogs.add(log)
                    teams[activeTeamIndexResolved] = activeTeam.copy(
                        score = activeTeam.score - 1,
                        skipCount = activeTeam.skipCount + 1
                    )
                    floatingFeedback = "کلمه بعدی · -۱ امتیاز" to SunnyYellow
                    wordElapsedSec = 0
                    activeWord = nextWord()
                    return
                }
                if (skipsUsed >= config.maxSkipsPerTurn) return
                sound.playSkip()
                skipsUsed += 1
                val log = RoundLog("l_${System.currentTimeMillis()}", currentRound, activeTeam.id, activeTeam.name, null, word.text, word.category, word.difficulty, RoundResult.SKIP, 0, wordElapsedSec)
                turnLogs.add(log); allLogs.add(log)
                wordElapsedSec = 0
                activeWord = nextWord()
            }
            RoundResult.FOUL -> {
                sound.playFoul()
                shakeTick += 1
                val pts = -config.foulPenalty
                val log = RoundLog("l_${System.currentTimeMillis()}", currentRound, activeTeam.id, activeTeam.name, null, word.text, word.category, word.difficulty, RoundResult.FOUL, pts, wordElapsedSec)
                turnLogs.add(log); allLogs.add(log)
                teams[activeTeamIndexResolved] = activeTeam.copy(
                    score = activeTeam.score + pts,
                    foulCount = activeTeam.foulCount + 1
                )
                if (config.speedRound || isDowrPlus) {
                    floatingFeedback = "خطا! ${Categories.toPersianDigits(pts)} امتیاز" to CrimsonFoul
                    wordElapsedSec = 0
                    activeWord = nextWord()
                } else {
                    // Pantomime: NEVER end the turn on foul — only deduct points and keep playing!
                    floatingFeedback = "خطا! ${Categories.toPersianDigits(pts)} امتیاز (ادامه بازی)" to CrimsonFoul
                }
            }
            RoundResult.CORRECT -> {
                sound.playCorrect()
                val wordSec = wordElapsedSec
                val base = if (config.mode == GameMode.DOWR) {
                    calcDowrSpeedPoints(wordSec, config.correctPoints)
                } else {
                    Categories.difficultyPoints(word.difficulty)
                }
                val log = RoundLog("l_${System.currentTimeMillis()}", currentRound, activeTeam.id, activeTeam.name, null, word.text, word.category, word.difficulty, RoundResult.CORRECT, base, wordSec)
                turnLogs.add(log); allLogs.add(log)
                floatingFeedback = if (config.mode == GameMode.DOWR) {
                    "در ${Categories.toPersianDigits(wordSec)}ث! +${Categories.toPersianDigits(base)} امتیاز" to (if (base > 0) EmeraldOk else CobaltPrimary)
                } else {
                    "آفرین! +${Categories.toPersianDigits(base)} امتیاز" to EmeraldOk
                }
                if (config.speedRound || isDowrPlus) {
                    teams[activeTeamIndexResolved] = activeTeam.copy(score = activeTeam.score + base, correctCount = activeTeam.correctCount + 1)
                    wordElapsedSec = 0
                    activeWord = nextWord()
                } else {
                    val elapsed = (config.turnDurationSec - remainingSec).coerceAtLeast(1)
                    teams[activeTeamIndexResolved] = activeTeam.copy(
                        score = activeTeam.score + base,
                        correctCount = activeTeam.correctCount + 1,
                        totalTimeUsedSec = activeTeam.totalTimeUsedSec + elapsed,
                        roundsPlayed = activeTeam.roundsPlayed + 1
                    )
                    phase = GamePhase.TURN_SUMMARY
                }
            }
            RoundResult.TIMEOUT, RoundResult.BOMB_PENALTY -> Unit
        }
    }

    val stageBackdrop = when {
        phase == GamePhase.GAME_OVER -> StageBackdropStyle.VICTORY_ARENA
        config.mode == GameMode.DOWR -> StageBackdropStyle.ROUND_TABLE
        else -> StageBackdropStyle.PANTOMIME_STAGE
    }

    TheatricalStageBackground(style = stageBackdrop) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
        ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 14.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            // Top Stage HUD
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(onClick = { if (phase == GamePhase.GAME_OVER) onExit() else showExitDialog = true }) {
                    Icon(Icons.Default.Close, contentDescription = "خروج", tint = Color.White)
                }
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        text = when {
                            isDowrClassic -> "میز زنده دُور"
                            isDowrPlus -> "دُور پلاس (سرعت)"
                            else -> "پانتومیم (ادابازی)"
                        },
                        fontWeight = FontWeight.ExtraBold,
                        color = SunnyYellow
                    )
                    Text(
                        text = if (isDowrClassic) "باقی‌مانده: ${formatClockFa(remainingSec)}"
                        else "راند ${Categories.toPersianDigits(currentRound)} از ${Categories.toPersianDigits(config.rounds)} · ${activeTeam.name}",
                        style = MaterialTheme.typography.labelSmall,
                        color = Color(0xFFE5DBFF)
                    )
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = { musicOn = !musicOn }) {
                        Icon(
                            if (musicOn) Icons.Default.MusicNote else Icons.Default.MusicOff,
                            contentDescription = "آهنگ",
                            tint = if (musicOn) SunnyYellow else Color(0xFF9F8FC7)
                        )
                    }
                    if (phase == GamePhase.PLAYING || phase == GamePhase.PAUSED) {
                        IconButton(onClick = { phase = if (phase == GamePhase.PLAYING) GamePhase.PAUSED else GamePhase.PLAYING }) {
                            Icon(
                                if (phase == GamePhase.PAUSED) Icons.Default.PlayArrow else Icons.Default.Pause,
                                contentDescription = "توقف",
                                tint = Color.White
                            )
                        }
                    }
                }
            }

            when (phase) {
                GamePhase.TURN_READY -> {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .weight(1f),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterVertically)
                    ) {
                        if (isDowrClassic) {
                            DsRoundTable(
                                teams = teams,
                                skin = tableSkin,
                                activeSeatIndex = activeSeatIdx,
                                centerTitle = formatClockFa(config.turnDurationSec),
                                centerSubtitle = "آماده شروع!",
                                tableHeight = 294.dp
                            )
                            Text(
                                text = "گوینده: ${activeSeat?.playerName.orEmpty()}  ⇄  حدس‌زننده: ${partnerSeat?.playerName.orEmpty()}",
                                fontWeight = FontWeight.ExtraBold,
                                color = SunnyYellow,
                                textAlign = TextAlign.Center
                            )
                            Text(
                                "تایمر ${formatClockFa(config.turnDurationSec)} یکسره و بدون توقف می‌چرخد!\nفقط دو دکمه دارید: «صحیح» (پاس خودکار) و «کلمه بعدی» (-۱ امتیاز).\nهرکس سر ۰:۰۰ گوشی دستش باشد -${Categories.toPersianDigits(config.endTimerPenalty)} جریمه می‌شود!",
                                style = MaterialTheme.typography.bodySmall,
                                color = Color(0xFFEDE9FE),
                                textAlign = TextAlign.Center
                            )
                        } else {
                            Box(
                                modifier = Modifier
                                    .size(92.dp)
                                    .clip(RoundedCornerShape(28.dp))
                                    .background(Color(activeTeam.colorHex))
                                    .border(3.dp, SunnyYellow, RoundedCornerShape(28.dp)),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    Categories.toPersianDigits(activeTeamIndexResolved + 1),
                                    color = Color.White,
                                    fontSize = 40.sp,
                                    fontWeight = FontWeight.ExtraBold
                                )
                            }
                            Text("نوبت ${activeTeam.name}", fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, color = Color.White)
                            Text(
                                if (isDowrPlus) "${formatClockFa(config.turnDurationSec)} زمان دارید؛ بیشترین کلمه را توضیح بدهید!"
                                else "فقط با حرکت دست و صورت اجرا کن — صحبت کردن خطاست!",
                                style = MaterialTheme.typography.bodyMedium,
                                color = Color(0xFFD6C8FF),
                                textAlign = TextAlign.Center
                            )
                        }

                        ChunkyGameButton(
                            onClick = {
                                turnLogs.clear()
                                skipsUsed = 0
                                remainingSec = config.turnDurationSec
                                wordElapsedSec = 0
                                if (config.threeCardChoice && !config.speedRound && config.mode == GameMode.PANTOMIME) {
                                    choiceCards = wordRepo.drawThreeCards(config.selectedCategories, config.avoidRepeats, usedIds)
                                    phase = GamePhase.CARD_CHOICE
                                } else {
                                    activeWord = nextWord()
                                    phase = GamePhase.PLAYING
                                }
                            },
                            containerColor = EmeraldOk,
                            lipColor = EmeraldLip,
                            modifier = Modifier.fillMaxWidth(),
                            height = 58.dp
                        ) {
                            Icon(Icons.Default.PlayArrow, contentDescription = null)
                            Text(
                                if (isDowrClassic) "شروع میز دُور و آهنگ!" else "شروع زمان!",
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 18.sp
                            )
                        }
                    }
                }

                GamePhase.CARD_CHOICE -> {
                    Column(
                        modifier = Modifier.weight(1f),
                        verticalArrangement = Arrangement.spacedBy(12.dp, Alignment.CenterVertically),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text("یک کارت انتخاب کنید", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.ExtraBold, color = SunnyYellow)
                        choiceCards.forEach { card ->
                            GameCard(
                                borderColor = when (card.difficulty) {
                                    1 -> EmeraldOk
                                    2 -> SunnyYellow
                                    else -> CrimsonFoul
                                },
                                lipColor = Color(0xFF10062B)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column {
                                        Text(Categories.MAP[card.category]?.title ?: "عمومی", style = MaterialTheme.typography.labelSmall, color = Color(0xFFD6C8FF))
                                        Text(Categories.difficultyLabel(card.difficulty), fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = Color.White)
                                    }
                                    ChunkyGameButton(
                                        onClick = {
                                            usedIds.add(card.id)
                                            if (config.avoidRepeats) wordRepo.markSeen(card.id)
                                            activeWord = card
                                            remainingSec = config.turnDurationSec
                                            phase = GamePhase.PLAYING
                                        },
                                        containerColor = SunnyYellow,
                                        lipColor = SunnyLip,
                                        contentColor = SunnyInk,
                                        height = 44.dp,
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
                    val isDanger = remainingSec <= 15
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .verticalScroll(rememberScrollState()),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        if (isDowrClassic) {
                            // Extra top clearance above the 3D round table so crowns/names never clip under top HUD!
                            Spacer(modifier = Modifier.height(10.dp))
                            DsRoundTable(
                                teams = teams,
                                skin = tableSkin,
                                activeSeatIndex = activeSeatIdx,
                                isDanger = isDanger,
                                centerTitle = formatClockFa(remainingSec),
                                centerSubtitle = if (isDanger) "زمان تمام می‌شود!" else "نوبت زنده",
                                tableHeight = 286.dp
                            )
                        } else {
                            CircularTimer(
                                remainingSec = remainingSec,
                                totalSec = config.turnDurationSec,
                                accentColor = accent,
                                size = 128.dp
                            )
                        }

                        // Compact team scoreboard strip
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            teams.forEachIndexed { idx, t ->
                                val isCurrent = idx == activeTeamIndexResolved
                                Box(
                                    modifier = Modifier
                                        .weight(1f)
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(if (isCurrent) Color(t.colorHex) else Color(0xAA1A0D42))
                                        .border(
                                            width = if (isCurrent) 2.dp else 1.dp,
                                            color = if (isCurrent) SunnyYellow else Color(0x44A78BFA),
                                            shape = RoundedCornerShape(12.dp)
                                        )
                                        .padding(vertical = 6.dp, horizontal = 4.dp),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                        Text(t.name.take(8), fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color.White, maxLines = 1)
                                        Text(
                                            Categories.toPersianDigits(t.score),
                                            fontSize = 15.sp,
                                            fontWeight = FontWeight.ExtraBold,
                                            color = if (isCurrent) SunnyYellow else Color.White
                                        )
                                    }
                                }
                            }
                        }

                        // Word Card
                        GameCard(
                            backgroundColor = if (isDanger) Color(0xFF4A0D2E) else Color(0xFF2B1468),
                            borderColor = if (isDanger) CrimsonFoul else SunnyYellow,
                            lipColor = Color(0xFF0E0526),
                            modifier = Modifier.graphicsLayer {
                                translationX = shakeOffset
                                scaleX = cardScale
                                scaleY = cardScale
                            }
                        ) {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 18.dp, horizontal = 8.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                val w = activeWord
                                if (w != null) {
                                    if (isDowrClassic && activeSeat != null && partnerSeat != null) {
                                        Text(
                                            text = "گوینده: ${activeSeat.playerName}  ←  برای: ${partnerSeat.playerName}",
                                            style = MaterialTheme.typography.labelMedium,
                                            fontWeight = FontWeight.ExtraBold,
                                            color = SunnyYellow
                                        )
                                    }
                                    Text(
                                        text = "${Categories.MAP[w.category]?.title ?: "عمومی"} · ${Categories.difficultyLabel(w.difficulty)}",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = Color(0xFF7DD3FC),
                                        fontWeight = FontWeight.Bold
                                    )
                                    if (config.mode == GameMode.DOWR) {
                                        val livePts = calcDowrSpeedPoints(wordElapsedSec, config.correctPoints)
                                        Text(
                                            text = "${Categories.toPersianDigits(wordElapsedSec)}ث گذشته · +${Categories.toPersianDigits(livePts)} امتیاز فعلی",
                                            fontSize = 12.sp,
                                            fontWeight = FontWeight.ExtraBold,
                                            color = if (livePts >= 8) EmeraldOk else if (livePts >= 4) SunnyYellow else Color(0xFFFF8FA3)
                                        )
                                    }
                                    Text(
                                        text = w.text,
                                        fontSize = 30.sp,
                                        fontWeight = FontWeight.ExtraBold,
                                        color = Color.White,
                                        textAlign = TextAlign.Center,
                                        lineHeight = 38.sp
                                    )
                                    if (config.mode == GameMode.DOWR && config.showForbiddenWords && w.forbidden.isNotEmpty()) {
                                        Text(
                                            text = "ممنوعه: ${w.forbidden.joinToString(" · ")}",
                                            style = MaterialTheme.typography.labelMedium,
                                            fontWeight = FontWeight.Bold,
                                            color = Color(0xFFFF8FA3),
                                            textAlign = TextAlign.Center
                                        )
                                    }
                                }
                            }
                        }

                        // Action Controls: ONLY 2 buttons in Dowr («صحیح» + «کلمه بعدی -۱»); 3 in Pantomime!
                        val liveActionPts = calcDowrSpeedPoints(wordElapsedSec, config.correctPoints)
                        if (config.mode == GameMode.DOWR) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                ChunkyGameButton(
                                    onClick = { handleResult(RoundResult.CORRECT) },
                                    containerColor = EmeraldOk,
                                    lipColor = EmeraldLip,
                                    modifier = Modifier.weight(1f),
                                    height = 66.dp
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        Icon(Icons.Default.Check, contentDescription = null)
                                        Text(
                                            "صحیح (+${Categories.toPersianDigits(liveActionPts)})",
                                            fontWeight = FontWeight.ExtraBold,
                                            fontSize = 16.sp
                                        )
                                    }
                                }
                                ChunkyGameButton(
                                    onClick = { handleResult(RoundResult.SKIP) },
                                    containerColor = SunnyYellow,
                                    lipColor = SunnyLip,
                                    contentColor = SunnyInk,
                                    modifier = Modifier.weight(1f),
                                    height = 66.dp
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        Icon(Icons.Default.SkipNext, contentDescription = null)
                                        Text(
                                            "کلمه بعدی (-۱)",
                                            fontWeight = FontWeight.ExtraBold,
                                            fontSize = 15.sp
                                        )
                                    }
                                }
                            }
                        } else {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                ChunkyGameButton(
                                    onClick = { handleResult(RoundResult.CORRECT) },
                                    containerColor = EmeraldOk,
                                    lipColor = EmeraldLip,
                                    modifier = Modifier.weight(1.35f),
                                    height = 64.dp
                                ) {
                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                        Icon(Icons.Default.Check, contentDescription = null)
                                        Text("صحیح", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                                    }
                                }
                                ChunkyGameButton(
                                    onClick = { handleResult(RoundResult.FOUL) },
                                    containerColor = CrimsonFoul,
                                    lipColor = CrimsonLip,
                                    modifier = Modifier.weight(1f),
                                    height = 64.dp
                                ) {
                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                        Icon(Icons.Default.Warning, contentDescription = null)
                                        Text(
                                            "خطا -${Categories.toPersianDigits(config.foulPenalty)}",
                                            fontWeight = FontWeight.ExtraBold,
                                            fontSize = 13.sp
                                        )
                                    }
                                }
                                ChunkyGameButton(
                                    onClick = { handleResult(RoundResult.SKIP) },
                                    enabled = skipsUsed < config.maxSkipsPerTurn,
                                    containerColor = CoralAccent,
                                    lipColor = CoralLip,
                                    modifier = Modifier.weight(0.85f),
                                    height = 64.dp
                                ) {
                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                        Icon(Icons.Default.SkipNext, contentDescription = null)
                                        Text("رد", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                                    }
                                }
                            }
                        }
                    }
                }

                GamePhase.PAUSED -> {
                    Column(
                        modifier = Modifier.weight(1f).fillMaxWidth(),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterVertically)
                    ) {
                        Text("بازی متوقف است", fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, color = SunnyYellow)
                        ChunkyGameButton(
                            onClick = { phase = GamePhase.PLAYING },
                            containerColor = EmeraldOk,
                            lipColor = EmeraldLip,
                            modifier = Modifier.fillMaxWidth(),
                            height = 56.dp
                        ) {
                            Text("ادامه بازی", fontWeight = FontWeight.ExtraBold, fontSize = 18.sp)
                        }
                    }
                }

                GamePhase.BOMB_ALERT -> {
                    Column(
                        modifier = Modifier.weight(1f).fillMaxWidth(),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterVertically)
                    ) {
                        GameCard(
                            backgroundColor = Color(0xFF5A0A26),
                            borderColor = Color(0xFFFF6B7B),
                            lipColor = Color(0xFF2B0211)
                        ) {
                            Column(
                                modifier = Modifier.fillMaxWidth().padding(12.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                Text("💣", fontSize = 64.sp)
                                Text(
                                    "زمان تمام شد!",
                                    fontSize = 30.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = Color(0xFFFFCDD2)
                                )
                                Text(
                                    bombVictimText,
                                    fontSize = 16.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color.White,
                                    textAlign = TextAlign.Center
                                )
                            }
                        }
                        ChunkyGameButton(
                            onClick = { phase = GamePhase.GAME_OVER },
                            containerColor = SunnyYellow,
                            lipColor = SunnyLip,
                            contentColor = SunnyInk,
                            modifier = Modifier.fillMaxWidth(),
                            height = 56.dp
                        ) {
                            Icon(Icons.Default.EmojiEvents, contentDescription = null)
                            Text("مشاهده رتبه‌بندی کامل تیم‌ها", fontWeight = FontWeight.ExtraBold, fontSize = 17.sp)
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
                        Text("پایان نوبت ${activeTeam.name}", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.ExtraBold, color = SunnyYellow)
                        Text(
                            "امتیاز فعلی: ${Categories.toPersianDigits(activeTeam.score)}",
                            fontWeight = FontWeight.ExtraBold,
                            color = Color(0xFF4CF59F)
                        )
                        GameCard(borderColor = Color(0xFF9F7AEA), lipColor = Color(0xFF10062B)) {
                            turnLogs.forEachIndexed { i, log ->
                                if (i > 0) HorizontalDivider(color = Color(0x33A78BFA))
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 6.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text(log.word, fontWeight = FontWeight.Bold, color = Color.White)
                                    Text(
                                        text = if (log.pointsDelta > 0) "+${Categories.toPersianDigits(log.pointsDelta)}"
                                        else Categories.toPersianDigits(log.pointsDelta),
                                        color = if (log.result == RoundResult.CORRECT) EmeraldOk else Color(0xFFFF8FA3),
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
                            containerColor = SunnyYellow,
                            lipColor = SunnyLip,
                            contentColor = SunnyInk,
                            modifier = Modifier.fillMaxWidth(),
                            height = 54.dp
                        ) {
                            Text(
                                if (currentTeamIdx + 1 < teams.size || currentRound < config.rounds) "پاس گوشی به تیم بعدی" else "مشاهده برنده و رتبه‌ها",
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 16.sp
                            )
                        }
                    }
                }

                GamePhase.GAME_OVER -> {
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .verticalScroll(rememberScrollState()),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        // Trophy + Winner Ribbon + Compact 1-2-3 Podium
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(26.dp))
                                .background(Color(0xFF14082E))
                                .border(2.5.dp, SunnyYellow, RoundedCornerShape(26.dp))
                        ) {
                            Column(modifier = Modifier.fillMaxWidth()) {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .aspectRatio(16f / 8.5f)
                                ) {
                                    Image(
                                        painter = painterResource(id = R.drawable.victory_trophy_3d),
                                        contentDescription = "جام قهرمانی",
                                        contentScale = ContentScale.Crop,
                                        modifier = Modifier.fillMaxSize()
                                    )
                                    Box(
                                        modifier = Modifier
                                            .fillMaxSize()
                                            .background(
                                                Brush.verticalGradient(
                                                    listOf(Color.Transparent, Color(0x4412062B), Color(0xF512062B))
                                                )
                                            )
                                    )
                                }
                                Column(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(horizontal = 14.dp, vertical = 12.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(14.dp))
                                            .background(
                                                Brush.horizontalGradient(
                                                    listOf(Color(0xFF2563EB), Color(0xFF38BDF8), Color(0xFF2563EB))
                                                )
                                            )
                                            .border(1.5.dp, Color.White.copy(alpha = 0.85f), RoundedCornerShape(14.dp))
                                            .padding(horizontal = 20.dp, vertical = 6.dp)
                                    ) {
                                        Text(
                                            "${rankedTeams.firstOrNull()?.name.orEmpty()} برنده شد!",
                                            fontSize = 19.sp,
                                            fontWeight = FontWeight.ExtraBold,
                                            color = Color.White,
                                            textAlign = TextAlign.Center
                                        )
                                    }

                                    // Compact 1-2-3 Podium
                                    if (rankedTeams.size >= 2) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                                            verticalAlignment = Alignment.Bottom
                                        ) {
                                            // 2nd Place
                                            Column(
                                                modifier = Modifier.weight(1f),
                                                horizontalAlignment = Alignment.CenterHorizontally,
                                                verticalArrangement = Arrangement.spacedBy(4.dp)
                                            ) {
                                                CartoonPlayerAvatar(1, Color(rankedTeams[1].colorHex), size = 34.dp)
                                                Text(rankedTeams[1].name, color = Color(0xFFE0F2FE), fontSize = 10.sp, fontWeight = FontWeight.Bold, maxLines = 1)
                                                Box(
                                                    modifier = Modifier
                                                        .fillMaxWidth()
                                                        .height(42.dp)
                                                        .clip(RoundedCornerShape(topStart = 12.dp, topEnd = 12.dp))
                                                        .background(Brush.verticalGradient(listOf(Color(0xFFCBD5E1), Color(0xFF475569))))
                                                        .border(1.dp, Color.White.copy(alpha = 0.55f), RoundedCornerShape(topStart = 12.dp, topEnd = 12.dp)),
                                                    contentAlignment = Alignment.Center
                                                ) {
                                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                                        Text("۲", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                                                        Text(Categories.toPersianDigits(rankedTeams[1].score), color = Color.White, fontSize = 9.5.sp, fontWeight = FontWeight.Bold)
                                                    }
                                                }
                                            }
                                            // 1st Place
                                            Column(
                                                modifier = Modifier.weight(1f),
                                                horizontalAlignment = Alignment.CenterHorizontally,
                                                verticalArrangement = Arrangement.spacedBy(4.dp)
                                            ) {
                                                CartoonPlayerAvatar(0, SunnyYellow, size = 44.dp, highlighted = true, isLeader = true, emotion = AvatarEmotion.WINNER)
                                                Text(rankedTeams[0].name, color = SunnyYellow, fontSize = 10.5.sp, fontWeight = FontWeight.ExtraBold, maxLines = 1)
                                                Box(
                                                    modifier = Modifier
                                                        .fillMaxWidth()
                                                        .height(60.dp)
                                                        .clip(RoundedCornerShape(topStart = 14.dp, topEnd = 14.dp))
                                                        .background(Brush.verticalGradient(listOf(SunnyYellow, Color(0xFFD97706))))
                                                        .border(1.5.dp, Color(0xFFFFF7B2), RoundedCornerShape(topStart = 14.dp, topEnd = 14.dp)),
                                                    contentAlignment = Alignment.Center
                                                ) {
                                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                                        Text("۱", color = SunnyInk, fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
                                                        Text(Categories.toPersianDigits(rankedTeams[0].score), color = SunnyInk, fontSize = 11.sp, fontWeight = FontWeight.ExtraBold)
                                                    }
                                                }
                                            }
                                            // 3rd Place
                                            if (rankedTeams.size >= 3) {
                                                Column(
                                                    modifier = Modifier.weight(1f),
                                                    horizontalAlignment = Alignment.CenterHorizontally,
                                                    verticalArrangement = Arrangement.spacedBy(4.dp)
                                                ) {
                                                    CartoonPlayerAvatar(2, Color(rankedTeams[2].colorHex), size = 32.dp)
                                                    Text(rankedTeams[2].name, color = Color(0xFFFEF3C7), fontSize = 10.sp, fontWeight = FontWeight.Bold, maxLines = 1)
                                                    Box(
                                                        modifier = Modifier
                                                            .fillMaxWidth()
                                                            .height(34.dp)
                                                            .clip(RoundedCornerShape(topStart = 12.dp, topEnd = 12.dp))
                                                            .background(Brush.verticalGradient(listOf(Color(0xFFD97706), Color(0xFF78350F))))
                                                            .border(1.dp, Color(0xFFFDE68A).copy(alpha = 0.55f), RoundedCornerShape(topStart = 12.dp, topEnd = 12.dp)),
                                                        contentAlignment = Alignment.Center
                                                    ) {
                                                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                                            Text("۳", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 12.sp)
                                                            Text(Categories.toPersianDigits(rankedTeams[2].score), color = Color(0xFFFEF3C7), fontSize = 9.sp, fontWeight = FontWeight.Bold)
                                                        }
                                                    }
                                                }
                                            } else {
                                                Spacer(modifier = Modifier.weight(1f))
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        // Standalone Clean Leaderboard ONLY (رتبه | تیم | امتیاز)
                        GameCard(
                            backgroundColor = Color(0xEE1A0B3B),
                            borderColor = SunnyYellow.copy(alpha = 0.85f),
                            lipColor = Color(0xFF0A031A)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Icon(Icons.Default.EmojiEvents, contentDescription = null, tint = SunnyYellow)
                                Text("جدول امتیازات", fontWeight = FontWeight.ExtraBold, fontSize = 17.sp, color = SunnyYellow)
                            }
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(Color(0xAA160A36))
                                    .padding(horizontal = 10.dp, vertical = 6.dp),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text("رتبه", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFFFE899))
                                Text("تیم", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFFFE899))
                                Text("امتیاز", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFFFE899))
                            }
                            rankedTeams.forEachIndexed { idx, t ->
                                val isWinner = idx == 0
                                if (idx > 0) HorizontalDivider(color = Color(0x33A78BFA))
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 7.dp, horizontal = 6.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = if (isWinner) "👑" else Categories.toPersianDigits(idx + 1),
                                        fontSize = if (isWinner) 19.sp else 14.sp,
                                        fontWeight = FontWeight.ExtraBold,
                                        color = if (isWinner) SunnyYellow else Color.White
                                    )
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        CartoonPlayerAvatar(
                                            avatarIndex = idx,
                                            ringColor = Color(t.colorHex),
                                            size = 32.dp,
                                            isLeader = isWinner
                                        )
                                        Text(
                                            text = t.name,
                                            fontWeight = FontWeight.ExtraBold,
                                            color = Color.White,
                                            fontSize = 13.5.sp
                                        )
                                    }
                                    Text(
                                        text = Categories.toPersianDigits(t.score),
                                        fontWeight = FontWeight.ExtraBold,
                                        fontSize = 18.sp,
                                        color = if (t.score < 0) Color(0xFFFF8FA3) else if (isWinner) SunnyYellow else Color.White
                                    )
                                }
                            }
                        }

                        // Bottom 2 Glossy Icon Buttons ONLY: «ادامه بازی» & «صفحه اصلی»
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            DsIconBadgeButton(
                                text = "ادامه بازی",
                                icon = Icons.Default.Refresh,
                                variant = GameButtonVariant.PRIMARY_GOLD,
                                onClick = {
                                    historySaved = false
                                    usedIds.clear()
                                    allLogs.clear()
                                    turnLogs.clear()
                                    teams.clear()
                                    teams.addAll(initialTeams)
                                    currentRound = 1
                                    currentTeamIdx = 0
                                    activeSeatIdx = 0
                                    remainingSec = config.turnDurationSec
                                    phase = GamePhase.TURN_READY
                                },
                                modifier = Modifier.weight(1f),
                                height = 54.dp,
                                fontSizeSp = 15
                            )
                            DsIconBadgeButton(
                                text = "صفحه اصلی",
                                icon = Icons.Rounded.Home,
                                variant = GameButtonVariant.SECONDARY_BLUE,
                                onClick = onExit,
                                modifier = Modifier.weight(1f),
                                height = 54.dp,
                                fontSizeSp = 15
                            )
                        }
                    }
                }
            }
        }

        // Non-blocking floating toast for instant auto-advance & foul feedback!
        AnimatedVisibility(
            visible = floatingFeedback != null,
            enter = fadeIn() + scaleIn(initialScale = 0.8f),
            exit = fadeOut(),
            modifier = Modifier
                .align(Alignment.TopCenter)
                .padding(top = 66.dp)
        ) {
            floatingFeedback?.let { (msg, bgColor) ->
                DsToastBanner(text = msg, accentColor = bgColor)
            }
        }
        }
    }

    if (showExitDialog) {
        DsConfirmDialog(
            title = "مطمئن هستی؟",
            message = "امتیازهای دور فعلی ذخیره نخواهد شد.",
            iconEmoji = "🚪",
            confirmLabel = "بله",
            dismissLabel = "خیر",
            confirmVariant = GameButtonVariant.SUCCESS,
            onConfirm = {
                sound.stopTensionMusic()
                onExit()
            },
            onDismiss = { showExitDialog = false }
        )
    }
}
