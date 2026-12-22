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
import androidx.compose.foundation.clickable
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
import androidx.compose.material.icons.rounded.ArrowForward
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material.icons.rounded.VolumeOff
import androidx.compose.material.icons.rounded.VolumeUp
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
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
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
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
import ir.blpsoft.pantomdoor.designsystem.buttons.DsGameButton
import ir.blpsoft.pantomdoor.designsystem.buttons.GameButtonVariant
import ir.blpsoft.pantomdoor.designsystem.components.DsGlossyCategoryBadge
import ir.blpsoft.pantomdoor.designsystem.components.DsIconBadgeButton
import ir.blpsoft.pantomdoor.designsystem.components.DsToastBanner
import ir.blpsoft.pantomdoor.designsystem.components.categoryVisualFor
import ir.blpsoft.pantomdoor.designsystem.dialogs.DsConfirmDialog
import ir.blpsoft.pantomdoor.designsystem.tables.DsRoundTable
import ir.blpsoft.pantomdoor.designsystem.tables.TableSkin
import ir.blpsoft.pantomdoor.designsystem.tables.buildDsTableSeats
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors
import ir.blpsoft.pantomdoor.ui.components.CircularTimer
import ir.blpsoft.pantomdoor.ui.components.GameCard
import ir.blpsoft.pantomdoor.ui.theme.CobaltLip
import ir.blpsoft.pantomdoor.ui.theme.CobaltPrimary
import ir.blpsoft.pantomdoor.ui.theme.CrimsonFoul
import ir.blpsoft.pantomdoor.ui.theme.EmeraldOk
import ir.blpsoft.pantomdoor.ui.theme.SunnyLip
import ir.blpsoft.pantomdoor.ui.theme.SunnyYellow
import kotlinx.coroutines.delay

private enum class GamePhase {
    TURN_READY, CARD_CHOICE, WORD_PREVIEW, PLAYING, PAUSED, BOMB_ALERT, TURN_SUMMARY, GAME_OVER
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
    var sfxOn by remember { mutableStateOf(config.soundEnabled) }
    var selectedChoiceCategory by remember { mutableStateOf("general") }
    var selectedChoiceDifficulty by remember { mutableIntStateOf(1) }
    var activeWord by remember { mutableStateOf<WordEntry?>(null) }
    var cardFlipCounter by remember { mutableIntStateOf(0) }
    var floatingFeedback by remember { mutableStateOf<Pair<String, Color>?>(null) }
    var bombVictimText by remember { mutableStateOf("") }
    var shakeTick by remember { mutableIntStateOf(0) }

    val availableCategories = remember(config.selectedCategories) {
        if (config.selectedCategories.isNotEmpty()) {
            Categories.ALL.filter { it.id in config.selectedCategories }
        } else {
            Categories.ALL
        }
    }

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
    LaunchedEffect(phase, musicOn, sfxOn) {
        sound.soundEnabled = sfxOn
        if (phase == GamePhase.PLAYING && musicOn && sfxOn) {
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

    fun drawPantomimeWord(categoryId: String, difficulty: Int): WordEntry {
        val w = wordRepo.drawRandomWord(
            categories = setOf(categoryId),
            difficulties = setOf(difficulty),
            avoidRepeats = config.avoidRepeats,
            excludeIds = usedIds,
            wordLengthTier = null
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
            // Faceted Crystal Top HUD Header matching reference image_2ca7dfb0.png
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(Brush.verticalGradient(listOf(Color(0xFF562EA0), Color(0xFF200C49))))
                    .border(2.dp, GameColors.GoldBorder.copy(alpha = 0.85f), RoundedCornerShape(16.dp))
                    .padding(horizontal = 8.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(36.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(Brush.verticalGradient(listOf(Color(0xFFF43F5E), Color(0xFF881337))))
                        .border(2.dp, Color(0xFFFDE68A), RoundedCornerShape(10.dp))
                        .clickable {
                            if (phase == GamePhase.GAME_OVER) onExit() else showExitDialog = true
                        },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.Close, contentDescription = "خروج", tint = Color.White, modifier = Modifier.size(19.dp))
                }

                Column(
                    modifier = Modifier
                        .weight(1f)
                        .padding(horizontal = 8.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(Brush.verticalGradient(listOf(Color(0xFF4C228F), Color(0xFF261052))))
                        .border(1.5.dp, GameColors.GoldBorder, RoundedCornerShape(12.dp))
                        .padding(horizontal = 10.dp, vertical = 4.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = when {
                            phase == GamePhase.GAME_OVER -> "پایان مسابقه"
                            isDowrClassic -> "میز زنده دُور · ${formatClockFa(remainingSec)}"
                            isDowrPlus -> "دُور پلاس (سرعت)"
                            else -> "پانتومیم · ${activeTeam.name}"
                        },
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 13.sp,
                        color = Color(0xFFFFF3B0),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    if (phase != GamePhase.GAME_OVER) {
                        Text(
                            text = if (isDowrClassic) "گوینده: ${activeSeat?.playerName.orEmpty()}"
                            else "راند ${Categories.toPersianDigits(currentRound)} از ${Categories.toPersianDigits(config.rounds)}",
                            fontSize = 10.sp,
                            color = Color(0xFFE9D5FF),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(5.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(34.dp)
                            .clip(CircleShape)
                            .background(
                                if (musicOn) Brush.verticalGradient(listOf(Color(0xFF38BDF8), Color(0xFF133EA3)))
                                else Brush.verticalGradient(listOf(Color(0xFF432387), Color(0xFF241052)))
                            )
                            .border(1.5.dp, Color(0xFFFDE68A), CircleShape)
                            .clickable { musicOn = !musicOn },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            if (musicOn) Icons.Default.MusicNote else Icons.Default.MusicOff,
                            contentDescription = "آهنگ",
                            tint = Color.White,
                            modifier = Modifier.size(17.dp)
                        )
                    }
                    Box(
                        modifier = Modifier
                            .size(34.dp)
                            .clip(CircleShape)
                            .background(
                                if (sfxOn) Brush.verticalGradient(listOf(Color(0xFF38BDF8), Color(0xFF133EA3)))
                                else Brush.verticalGradient(listOf(Color(0xFF432387), Color(0xFF241052)))
                            )
                            .border(1.5.dp, Color(0xFFFDE68A), CircleShape)
                            .clickable { sfxOn = !sfxOn },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            if (sfxOn) Icons.Rounded.VolumeUp else Icons.Rounded.VolumeOff,
                            contentDescription = "صدا",
                            tint = Color.White,
                            modifier = Modifier.size(17.dp)
                        )
                    }
                    if (phase == GamePhase.PLAYING || phase == GamePhase.PAUSED) {
                        Box(
                            modifier = Modifier
                                .size(34.dp)
                                .clip(CircleShape)
                                .background(Brush.verticalGradient(listOf(Color(0xFFA855F7), Color(0xFF43138D))))
                                .border(1.5.dp, Color(0xFFFDE68A), CircleShape)
                                .clickable {
                                    phase = if (phase == GamePhase.PLAYING) GamePhase.PAUSED else GamePhase.PLAYING
                                },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                if (phase == GamePhase.PAUSED) Icons.Default.PlayArrow else Icons.Default.Pause,
                                contentDescription = "توقف",
                                tint = Color.White,
                                modifier = Modifier.size(17.dp)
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

                        DsIconBadgeButton(
                            text = if (isDowrClassic) "شروع میز دُور و آهنگ!" else if (config.mode == GameMode.PANTOMIME && config.threeCardChoice && !config.speedRound) "انتخاب کارت و موضوع" else "شروع زمان!",
                            icon = Icons.Default.PlayArrow,
                            variant = GameButtonVariant.PRIMARY_GOLD,
                            onClick = {
                                turnLogs.clear()
                                skipsUsed = 0
                                remainingSec = config.turnDurationSec
                                wordElapsedSec = 0
                                if (config.threeCardChoice && !config.speedRound && config.mode == GameMode.PANTOMIME) {
                                    phase = GamePhase.CARD_CHOICE
                                } else {
                                    activeWord = nextWord()
                                    phase = GamePhase.PLAYING
                                }
                            },
                            modifier = Modifier.fillMaxWidth(),
                            height = 58.dp,
                            fontSizeSp = 17
                        )
                    }
                }

                GamePhase.CARD_CHOICE -> {
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .verticalScroll(rememberScrollState()),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Spacer(modifier = Modifier.height(4.dp))
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(Brush.verticalGradient(listOf(Color(0xFF4C228F), Color(0xFF261052))))
                                .border(2.dp, GameColors.GoldBorder, RoundedCornerShape(16.dp))
                                .padding(horizontal = 14.dp, vertical = 10.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text(
                                    text = "نوبت ${activeTeam.name} · انتخاب موضوع و امتیاز",
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = GameColors.GoldBright,
                                    textAlign = TextAlign.Center
                                )
                                Text(
                                    text = "ساده ۲ امتیاز · متوسط ۴ امتیاز · سخت ۶ امتیاز",
                                    fontSize = 11.sp,
                                    color = Color(0xFFE9D5FF),
                                    textAlign = TextAlign.Center
                                )
                            }
                        }

                        // Show ALL selected category cards every turn in faceted 2-column vertical gemstone cards!
                        availableCategories.chunked(2).forEach { pair ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                pair.forEach { cat ->
                                    val visual = remember(cat.id) { categoryVisualFor(cat.id) }
                                    Box(
                                        modifier = Modifier
                                            .weight(1f)
                                            .clip(RoundedCornerShape(20.dp))
                                            .background(Brush.verticalGradient(listOf(visual.mid.copy(alpha = 0.85f), visual.to.copy(alpha = 0.96f))))
                                            .border(2.dp, GameColors.GoldBorder, RoundedCornerShape(20.dp))
                                            .padding(10.dp)
                                    ) {
                                        Column(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalAlignment = Alignment.CenterHorizontally,
                                            verticalArrangement = Arrangement.spacedBy(7.dp)
                                        ) {
                                            DsGlossyCategoryBadge(categoryId = cat.id, size = 60.dp, active = true)
                                            Text(
                                                text = cat.shortTitle,
                                                fontSize = 14.sp,
                                                fontWeight = FontWeight.ExtraBold,
                                                color = Color.White,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis,
                                                textAlign = TextAlign.Center
                                            )
                                            // Crisp 2 / 4 / 6 point difficulty buttons
                                            DsGameButton(
                                                onClick = {
                                                    selectedChoiceCategory = cat.id
                                                    selectedChoiceDifficulty = 1
                                                    activeWord = drawPantomimeWord(cat.id, 1)
                                                    phase = GamePhase.WORD_PREVIEW
                                                },
                                                variant = GameButtonVariant.SUCCESS,
                                                modifier = Modifier.fillMaxWidth(),
                                                height = 38.dp,
                                                lipHeight = 3.dp,
                                                cornerRadius = 11.dp
                                            ) {
                                                Text("ساده · ۲ امتیاز", fontSize = 11.5.sp, fontWeight = FontWeight.ExtraBold, maxLines = 1)
                                            }
                                            DsGameButton(
                                                onClick = {
                                                    selectedChoiceCategory = cat.id
                                                    selectedChoiceDifficulty = 2
                                                    activeWord = drawPantomimeWord(cat.id, 2)
                                                    phase = GamePhase.WORD_PREVIEW
                                                },
                                                variant = GameButtonVariant.SECONDARY_BLUE,
                                                modifier = Modifier.fillMaxWidth(),
                                                height = 38.dp,
                                                lipHeight = 3.dp,
                                                cornerRadius = 11.dp
                                            ) {
                                                Text("متوسط · ۴ امتیاز", fontSize = 11.5.sp, fontWeight = FontWeight.ExtraBold, maxLines = 1)
                                            }
                                            DsGameButton(
                                                onClick = {
                                                    selectedChoiceCategory = cat.id
                                                    selectedChoiceDifficulty = 3
                                                    activeWord = drawPantomimeWord(cat.id, 3)
                                                    phase = GamePhase.WORD_PREVIEW
                                                },
                                                variant = GameButtonVariant.DANGER,
                                                modifier = Modifier.fillMaxWidth(),
                                                height = 38.dp,
                                                lipHeight = 3.dp,
                                                cornerRadius = 11.dp
                                            ) {
                                                Text("سخت · ۶ امتیاز", fontSize = 11.5.sp, fontWeight = FontWeight.ExtraBold, maxLines = 1)
                                            }
                                        }
                                    }
                                }
                                if (pair.size == 1) {
                                    Spacer(modifier = Modifier.weight(1f))
                                }
                            }
                        }
                        Spacer(modifier = Modifier.height(6.dp))
                    }
                }

                GamePhase.WORD_PREVIEW -> {
                    val previewWord = activeWord
                    val catMeta = Categories.MAP[selectedChoiceCategory]
                    val pts = Categories.difficultyPoints(selectedChoiceDifficulty)
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxWidth(),
                        verticalArrangement = Arrangement.spacedBy(14.dp, Alignment.CenterVertically),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(24.dp))
                                .background(Brush.verticalGradient(listOf(Color(0xFF45208A), Color(0xFF1A093E))))
                                .border(2.5.dp, GameColors.GoldBorder, RoundedCornerShape(24.dp))
                                .padding(vertical = 22.dp, horizontal = 18.dp)
                        ) {
                            Column(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                DsGlossyCategoryBadge(categoryId = selectedChoiceCategory, size = 76.dp)
                                Row(
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(Color(0xFF28115B))
                                            .border(1.5.dp, GameColors.GoldBorder.copy(alpha = 0.7f), RoundedCornerShape(10.dp))
                                            .padding(horizontal = 10.dp, vertical = 4.dp)
                                    ) {
                                        Text(
                                            text = catMeta?.shortTitle ?: "عمومی",
                                            color = Color(0xFFFFF3B0),
                                            fontWeight = FontWeight.ExtraBold,
                                            fontSize = 12.sp
                                        )
                                    }
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(
                                                when (selectedChoiceDifficulty) {
                                                    1 -> Color(0xFF047857)
                                                    2 -> Color(0xFF1D4ED8)
                                                    else -> Color(0xFF9F1239)
                                                }
                                            )
                                            .border(1.5.dp, Color(0xFFFDE68A), RoundedCornerShape(10.dp))
                                            .padding(horizontal = 10.dp, vertical = 4.dp)
                                    ) {
                                        Text(
                                            text = "${Categories.difficultyLabel(selectedChoiceDifficulty)} · ${Categories.toPersianDigits(pts)} امتیاز",
                                            color = Color.White,
                                            fontWeight = FontWeight.ExtraBold,
                                            fontSize = 12.sp
                                        )
                                    }
                                }
                                Text(
                                    text = "اگر آماده اجرای این کلمه هستید تأیید کنید:",
                                    color = Color(0xFFE9D5FF),
                                    fontSize = 12.sp,
                                    textAlign = TextAlign.Center
                                )
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(16.dp))
                                        .background(Color(0xAA12052C))
                                        .border(1.5.dp, Color(0x88C084FC), RoundedCornerShape(16.dp))
                                        .padding(vertical = 18.dp, horizontal = 12.dp),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(
                                        text = previewWord?.text.orEmpty(),
                                        fontSize = 30.sp,
                                        fontWeight = FontWeight.ExtraBold,
                                        color = Color.White,
                                        textAlign = TextAlign.Center,
                                        lineHeight = 38.sp
                                    )
                                }
                            }
                        }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            DsIconBadgeButton(
                                text = "تأیید و شروع",
                                icon = Icons.Default.Check,
                                variant = GameButtonVariant.SUCCESS,
                                onClick = {
                                    remainingSec = config.turnDurationSec
                                    wordElapsedSec = 0
                                    phase = GamePhase.PLAYING
                                },
                                modifier = Modifier.weight(1f),
                                height = 56.dp,
                                fontSizeSp = 15
                            )
                            DsIconBadgeButton(
                                text = "کلمه دیگه",
                                icon = Icons.Default.Refresh,
                                variant = GameButtonVariant.SECONDARY_BLUE,
                                onClick = {
                                    activeWord = drawPantomimeWord(selectedChoiceCategory, selectedChoiceDifficulty)
                                },
                                modifier = Modifier.weight(1f),
                                height = 56.dp,
                                fontSizeSp = 15
                            )
                        }

                        DsIconBadgeButton(
                            text = "بازگشت به انتخاب کارت‌ها",
                            icon = Icons.Rounded.ArrowForward,
                            variant = GameButtonVariant.GLASS,
                            onClick = { phase = GamePhase.CARD_CHOICE },
                            modifier = Modifier.fillMaxWidth(),
                            height = 46.dp,
                            fontSizeSp = 13
                        )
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

                        // Action Controls: ONLY 2 high-contrast crystal buttons in BOTH Dowr and Pantomime!
                        val liveActionPts = calcDowrSpeedPoints(wordElapsedSec, config.correctPoints)
                        if (config.mode == GameMode.DOWR) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                DsIconBadgeButton(
                                    text = "صحیح (+${Categories.toPersianDigits(liveActionPts)})",
                                    icon = Icons.Default.Check,
                                    variant = GameButtonVariant.SUCCESS,
                                    onClick = { handleResult(RoundResult.CORRECT) },
                                    modifier = Modifier.weight(1f),
                                    height = 60.dp,
                                    fontSizeSp = 15
                                )
                                DsIconBadgeButton(
                                    text = "کلمه بعدی (-۱)",
                                    icon = Icons.Default.SkipNext,
                                    variant = GameButtonVariant.PRIMARY_GOLD,
                                    onClick = { handleResult(RoundResult.SKIP) },
                                    modifier = Modifier.weight(1f),
                                    height = 60.dp,
                                    fontSizeSp = 14
                                )
                            }
                        } else {
                            // Pantomime: ONLY «درست گفت» & «خطا» — NO «رد» (Skip) button!
                            val wordPts = activeWord?.let { Categories.difficultyPoints(it.difficulty) } ?: 2
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                DsIconBadgeButton(
                                    text = "درست گفت (+${Categories.toPersianDigits(wordPts)})",
                                    icon = Icons.Default.Check,
                                    variant = GameButtonVariant.SUCCESS,
                                    onClick = { handleResult(RoundResult.CORRECT) },
                                    modifier = Modifier.weight(1.25f),
                                    height = 62.dp,
                                    fontSizeSp = 15
                                )
                                DsIconBadgeButton(
                                    text = "خطا (-${Categories.toPersianDigits(config.foulPenalty)})",
                                    icon = Icons.Default.Warning,
                                    variant = GameButtonVariant.DANGER,
                                    onClick = { handleResult(RoundResult.FOUL) },
                                    modifier = Modifier.weight(1f),
                                    height = 62.dp,
                                    fontSizeSp = 15
                                )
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
                        DsIconBadgeButton(
                            text = "ادامه بازی",
                            icon = Icons.Default.PlayArrow,
                            variant = GameButtonVariant.SUCCESS,
                            onClick = { phase = GamePhase.PLAYING },
                            modifier = Modifier.fillMaxWidth(),
                            height = 56.dp,
                            fontSizeSp = 17
                        )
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
                        DsIconBadgeButton(
                            text = "مشاهده رتبه‌بندی کامل تیم‌ها",
                            icon = Icons.Default.EmojiEvents,
                            variant = GameButtonVariant.PRIMARY_GOLD,
                            onClick = { phase = GamePhase.GAME_OVER },
                            modifier = Modifier.fillMaxWidth(),
                            height = 56.dp,
                            fontSizeSp = 16
                        )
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
                        DsIconBadgeButton(
                            text = if (currentTeamIdx + 1 < teams.size || currentRound < config.rounds) "پاس گوشی به تیم بعدی" else "مشاهده برنده و رتبه‌ها",
                            icon = Icons.Default.EmojiEvents,
                            variant = GameButtonVariant.PRIMARY_GOLD,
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
                            modifier = Modifier.fillMaxWidth(),
                            height = 54.dp,
                            fontSizeSp = 15
                        )
                    }
                }

                GamePhase.GAME_OVER -> {
                    // Exact Victory Screen matching right panel of reference image_2ca7dfb0.png
                    val winnerName = rankedTeams.firstOrNull()?.name.orEmpty()
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .verticalScroll(rememberScrollState()),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(24.dp))
                                .background(Brush.verticalGradient(listOf(Color(0xFF431D8A), Color(0xFF210A4F), Color(0xFF150634))))
                                .border(3.dp, GameColors.GoldBorder, RoundedCornerShape(24.dp))
                                .padding(12.dp)
                        ) {
                            // Corner diamond pins
                            Box(Modifier.size(10.dp).align(Alignment.TopStart).rotate(45f).background(Color(0xFFFFF3B0)).border(1.dp, Color(0xFF7C3C00)))
                            Box(Modifier.size(10.dp).align(Alignment.TopEnd).rotate(45f).background(Color(0xFFFFF3B0)).border(1.dp, Color(0xFF7C3C00)))
                            Box(Modifier.size(10.dp).align(Alignment.BottomStart).rotate(45f).background(Color(0xFFFFF3B0)).border(1.dp, Color(0xFF7C3C00)))
                            Box(Modifier.size(10.dp).align(Alignment.BottomEnd).rotate(45f).background(Color(0xFFFFF3B0)).border(1.dp, Color(0xFF7C3C00)))

                            Column(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                // Winged Golden Trophy Crest (cropped directly from reference image_2ca7dfb0.png)
                                Image(
                                    painter = painterResource(id = R.drawable.trophy_winged_crest),
                                    contentDescription = "جام قهرمانی",
                                    contentScale = ContentScale.Fit,
                                    modifier = Modifier
                                        .fillMaxWidth(0.92f)
                                        .aspectRatio(524f / 272f)
                                )

                                // Blue gold-bordered Winner Ribbon
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth(0.88f)
                                        .clip(RoundedCornerShape(14.dp))
                                        .background(
                                            Brush.verticalGradient(
                                                listOf(Color(0xFF38BDF8), Color(0xFF1D4ED8), Color(0xFF1E3A8A))
                                            )
                                        )
                                        .border(2.5.dp, Color(0xFFFDE68A), RoundedCornerShape(14.dp))
                                        .padding(horizontal = 16.dp, vertical = 8.dp),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(
                                        text = "$winnerName برنده شد!",
                                        fontSize = 18.sp,
                                        fontWeight = FontWeight.ExtraBold,
                                        color = Color.White,
                                        textAlign = TextAlign.Center,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }

                                // Table section header pill
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(999.dp))
                                        .background(Color(0xFF28115B))
                                        .border(1.5.dp, Color(0xFFFDE68A), RoundedCornerShape(999.dp))
                                        .padding(horizontal = 16.dp, vertical = 4.dp)
                                ) {
                                    Text(
                                        text = "جدول نهایی تیم‌ها و نفرات",
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.ExtraBold,
                                        color = Color(0xFFFFF3B0)
                                    )
                                }

                                // Faceted Ranked Team Bars with Member Avatars
                                rankedTeams.forEachIndexed { idx, team ->
                                    val barBrush = when (idx) {
                                        0 -> Brush.horizontalGradient(listOf(Color(0xFF1E40AF), Color(0xFF2563EB), Color(0xFF38BDF8)))
                                        1 -> Brush.horizontalGradient(listOf(Color(0xFF9D174D), Color(0xFFDB2777), Color(0xFFF472B6)))
                                        2 -> Brush.horizontalGradient(listOf(Color(0xFF92400E), Color(0xFFD97706), Color(0xFFFBBF24)))
                                        3 -> Brush.horizontalGradient(listOf(Color(0xFF5B21B6), Color(0xFF7C3AED), Color(0xFFA855F7)))
                                        else -> Brush.horizontalGradient(listOf(Color(0xFF065F46), Color(0xFF059669), Color(0xFF34D399)))
                                    }
                                    val borderColor = when (idx) {
                                        0 -> Color(0xFFFFE866)
                                        1 -> Color(0xFFE2E8F0)
                                        2 -> Color(0xFFFDE68A)
                                        else -> Color(0xFFFDE68A).copy(alpha = 0.65f)
                                    }
                                    val badgeBg = when (idx) {
                                        0 -> Brush.verticalGradient(listOf(Color(0xFFFFE866), Color(0xFFC97704)))
                                        1 -> Brush.verticalGradient(listOf(Color(0xFFF1F5F9), Color(0xFF64748B)))
                                        2 -> Brush.verticalGradient(listOf(Color(0xFFF59E0B), Color(0xFF78350F)))
                                        else -> Brush.verticalGradient(listOf(Color(0xFF3B1B75), Color(0xFF1C0942)))
                                    }
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(14.dp))
                                            .background(barBrush)
                                            .border(if (idx == 0) 2.5.dp else 1.8.dp, borderColor, RoundedCornerShape(14.dp))
                                            .padding(horizontal = 10.dp, vertical = 8.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        // Rank Medal / Number Badge
                                        Box(
                                            modifier = Modifier
                                                .size(36.dp)
                                                .clip(RoundedCornerShape(10.dp))
                                                .background(badgeBg)
                                                .border(1.5.dp, Color.White.copy(alpha = 0.7f), RoundedCornerShape(10.dp)),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            when (idx) {
                                                0 -> Icon(Icons.Default.EmojiEvents, contentDescription = null, tint = GameColors.GoldInk, modifier = Modifier.size(20.dp))
                                                1, 2 -> Icon(Icons.Rounded.Star, contentDescription = null, tint = Color.White, modifier = Modifier.size(20.dp))
                                                else -> Text(
                                                    Categories.toPersianDigits(idx + 1),
                                                    color = Color.White,
                                                    fontWeight = FontWeight.ExtraBold,
                                                    fontSize = 15.sp
                                                )
                                            }
                                        }

                                        // Team name + member avatars
                                        Column(
                                            modifier = Modifier.weight(1f),
                                            verticalArrangement = Arrangement.spacedBy(3.dp)
                                        ) {
                                            Text(
                                                text = "رتبه ${Categories.toPersianDigits(idx + 1)} - ${team.name}",
                                                color = Color.White,
                                                fontWeight = FontWeight.ExtraBold,
                                                fontSize = 13.sp,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                            if (idx < 3 && team.members.isNotEmpty()) {
                                                Row(
                                                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                                                    verticalAlignment = Alignment.CenterVertically
                                                ) {
                                                    team.members.take(4).forEachIndexed { mIdx, memberName ->
                                                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                                            CartoonPlayerAvatar(
                                                                avatarIndex = idx * 2 + mIdx,
                                                                ringColor = borderColor,
                                                                size = 24.dp,
                                                                isLeader = idx == 0 && mIdx == 0,
                                                                emotion = if (idx == 0) AvatarEmotion.WINNER else AvatarEmotion.NEUTRAL
                                                            )
                                                            Text(
                                                                text = memberName.take(6),
                                                                color = Color.White.copy(alpha = 0.92f),
                                                                fontSize = 8.sp,
                                                                maxLines = 1
                                                            )
                                                        }
                                                    }
                                                }
                                            }
                                        }

                                        // Score pill
                                        Column(
                                            horizontalAlignment = Alignment.CenterHorizontally,
                                            modifier = Modifier
                                                .clip(RoundedCornerShape(10.dp))
                                                .background(Color(0x6612062B))
                                                .border(1.dp, borderColor.copy(alpha = 0.6f), RoundedCornerShape(10.dp))
                                                .padding(horizontal = 10.dp, vertical = 4.dp)
                                        ) {
                                            Text(
                                                text = Categories.toPersianDigits(team.score),
                                                color = if (team.score < 0) Color(0xFFFFCDD2) else Color.White,
                                                fontWeight = FontWeight.ExtraBold,
                                                fontSize = 16.sp
                                            )
                                            Text(
                                                text = "امتیاز",
                                                color = Color(0xFFE9D5FF),
                                                fontSize = 9.sp,
                                                fontWeight = FontWeight.Bold
                                            )
                                        }
                                    }
                                }
                            }
                        }

                        // Bottom 2 Faceted Crystal Buttons matching reference image_2ca7dfb0.png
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
                                text = "برگشت به منو",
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
