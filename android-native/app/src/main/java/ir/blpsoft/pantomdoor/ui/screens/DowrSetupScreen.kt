package ir.blpsoft.pantomdoor.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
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
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.Shuffle
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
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
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.text.PlatformTextStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextAlign
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.R
import ir.blpsoft.pantomdoor.data.AppSettings
import ir.blpsoft.pantomdoor.data.Categories
import ir.blpsoft.pantomdoor.data.DowrSubMode
import ir.blpsoft.pantomdoor.data.GameConfig
import ir.blpsoft.pantomdoor.data.GameMode
import ir.blpsoft.pantomdoor.data.Team
import ir.blpsoft.pantomdoor.data.WordRepository
import ir.blpsoft.pantomdoor.designsystem.buttons.DsGameButton
import ir.blpsoft.pantomdoor.designsystem.buttons.GameButtonVariant
import ir.blpsoft.pantomdoor.designsystem.components.DsCategoryTile
import ir.blpsoft.pantomdoor.designsystem.components.DsCrystalSwitchRow
import ir.blpsoft.pantomdoor.designsystem.components.DsJewelFrame
import ir.blpsoft.pantomdoor.designsystem.components.DsSpriteButton
import ir.blpsoft.pantomdoor.designsystem.components.JewelFrameTone
import ir.blpsoft.pantomdoor.designsystem.tables.DsRoundTable
import ir.blpsoft.pantomdoor.designsystem.tables.TableSkin
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun DowrSetupScreen(
    wordRepo: WordRepository,
    settings: AppSettings,
    onStartGame: (GameConfig, List<Team>) -> Unit,
    onBack: () -> Unit
) {
    var step by remember { mutableIntStateOf(1) } // 1 = teams, 2 = 3D table + word-count difficulty + 3-col categories
    var subMode by remember { mutableStateOf(DowrSubMode.CLASSIC_TEAMS) }
    var selectedSkin by remember { mutableStateOf(TableSkin.CLASSIC_WOOD) }
    var wordLengthTier by remember { mutableStateOf("single") } // single / double / multi
    var playerCount by remember { mutableIntStateOf(6) } // Strictly 4, 6, 8, or 10
    val players = remember {
        mutableStateListOf(*Categories.DEFAULT_PLAYERS.take(10).toTypedArray())
    }
    var timerDurationSec by remember { mutableIntStateOf(120) } // ONLY 01:30, 02:00, 02:30
    var bombPenaltyPts by remember { mutableIntStateOf(5) } // ONLY -2, -5, -10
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

    BackHandler {
        if (step == 2) step = 1 else onBack()
    }

    val scope = rememberCoroutineScope()
    val focusManager = LocalFocusManager.current
    val isKeyboardOpen = WindowInsets.ime.getBottom(LocalDensity.current) > 0

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(
                start = 16.dp,
                end = 16.dp,
                top = 16.dp,
                bottom = if (isKeyboardOpen) 28.dp else 110.dp
            ),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        if (step == 1) {
            // === STEP 2 OF 3: OPPOSITE-SEAT TEAMS & SUBMODE ===
            DsJewelFrame(
                modifier = Modifier.fillMaxWidth(),
                tone = JewelFrameTone.BLUE
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Image(
                        painter = painterResource(id = R.drawable.badge_dor_ribbon),
                        contentDescription = "بازی دور",
                        contentScale = ContentScale.Fit,
                        modifier = Modifier.size(64.dp)
                    )
                    Column(
                        modifier = Modifier.weight(1f),
                        verticalArrangement = Arrangement.spacedBy(3.dp)
                    ) {
                        Text(
                            "مرحله ۲ از ۳ · تیم‌های دونفره دُور",
                            fontSize = 11.sp,
                            color = GameColors.GoldBright,
                            fontWeight = FontWeight.ExtraBold
                        )
                        Text(
                            "انتخاب بازیکنان",
                            fontSize = 22.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White
                        )
                        Text(
                            "یارهای هم‌رنگ روبه‌روی هم می‌نشینند (${Categories.toPersianDigits(pairCount)} تیم)",
                            fontSize = 11.sp,
                            color = Color(0xFFBAE6FD)
                        )
                    }
                }
            }

            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                DsGameButton(
                    onClick = { subMode = DowrSubMode.CLASSIC_TEAMS },
                    variant = if (subMode == DowrSubMode.CLASSIC_TEAMS) GameButtonVariant.PRIMARY_GOLD else GameButtonVariant.GLASS,
                    modifier = Modifier.weight(1f),
                    height = 48.dp
                ) {
                    Text("دُور کلاسیک (میز)", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                }
                DsGameButton(
                    onClick = { subMode = DowrSubMode.DOWR_PLUS },
                    variant = if (subMode == DowrSubMode.DOWR_PLUS) GameButtonVariant.PURPLE else GameButtonVariant.GLASS,
                    modifier = Modifier.weight(1f),
                    height = 48.dp
                ) {
                    Text("دُور پلاس (سرعت)", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                }
            }

            DsJewelFrame(
                modifier = Modifier.fillMaxWidth(),
                tone = JewelFrameTone.PURPLE
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            "تعداد نفرات (${Categories.toPersianDigits(pairCount)} تیم)",
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White
                        )
                        DsGameButton(
                            onClick = {
                                val shuffled = activePlayers.shuffled()
                                shuffled.forEachIndexed { idx, s -> players[idx] = s }
                            },
                            variant = GameButtonVariant.PURPLE,
                            height = 38.dp,
                            lipHeight = 3.dp,
                            cornerRadius = 12.dp
                        ) {
                            Icon(Icons.Rounded.Shuffle, contentDescription = null, modifier = Modifier.size(16.dp))
                            Text("قرعه‌کشی", fontWeight = FontWeight.ExtraBold, fontSize = 11.sp)
                        }
                    }

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf(4, 6, 8, 10).forEach { count ->
                            val active = playerCount == count
                            DsGameButton(
                                onClick = { playerCount = count },
                                variant = if (active) GameButtonVariant.PRIMARY_GOLD else GameButtonVariant.GLASS,
                                modifier = Modifier.weight(1f),
                                height = 46.dp,
                                lipHeight = 4.dp,
                                cornerRadius = 14.dp
                            ) {
                                Text("${Categories.toPersianDigits(count)} نفر", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                            }
                        }
                    }

                    val fieldColors = OutlinedTextFieldDefaults.colors(
                        focusedTextColor = Color.White,
                        unfocusedTextColor = Color.White,
                        focusedBorderColor = GameColors.GoldBorder,
                        unfocusedBorderColor = Color(0x66C084FC),
                        cursorColor = GameColors.GoldBright,
                        focusedContainerColor = Color(0xFF1F0C47),
                        unfocusedContainerColor = Color(0xFF1A093E)
                    )

                    val pairTones = listOf(JewelFrameTone.BLUE, JewelFrameTone.GREEN, JewelFrameTone.GOLD, JewelFrameTone.PURPLE, JewelFrameTone.RUBY)
                    for (teamIdx in 0 until pairCount) {
                        val seatA = teamIdx
                        val seatB = teamIdx + pairCount
                        val teamColor = Color(Categories.TEAM_COLORS[teamIdx % Categories.TEAM_COLORS.size])
                        DsJewelFrame(
                            modifier = Modifier.fillMaxWidth(),
                            tone = pairTones[teamIdx % pairTones.size],
                            contentPadding = PaddingValues(10.dp)
                        ) {
                            Column(
                                modifier = Modifier.fillMaxWidth(),
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Text(
                                    "تیم ${Categories.toPersianDigits(teamIdx + 1)} (روبه‌روی هم)",
                                    color = teamColor,
                                    fontWeight = FontWeight.ExtraBold,
                                    style = MaterialTheme.typography.labelMedium
                                )
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    listOf(seatA, seatB).forEach { sIdx ->
                                        val bringIntoView = remember { BringIntoViewRequester() }
                                        Box(
                                            modifier = Modifier
                                                .weight(1f)
                                                .bringIntoViewRequester(bringIntoView)
                                                .height(44.dp)
                                                .clip(RoundedCornerShape(12.dp))
                                                .background(Color(0xFF1A093E))
                                                .border(1.2.dp, Color(0x88FDE68A), RoundedCornerShape(12.dp))
                                                .padding(horizontal = 10.dp),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            BasicTextField(
                                                value = players[sIdx],
                                                onValueChange = { players[sIdx] = it },
                                                singleLine = true,
                                                cursorBrush = SolidColor(GameColors.GoldBright),
                                                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
                                                keyboardActions = KeyboardActions(onDone = { focusManager.clearFocus() }),
                                                textStyle = TextStyle(
                                                    color = Color.White,
                                                    fontSize = 14.sp,
                                                    fontWeight = FontWeight.Bold,
                                                    textAlign = TextAlign.Center,
                                                    platformStyle = PlatformTextStyle(includeFontPadding = false)
                                                ),
                                                modifier = Modifier
                                                    .fillMaxWidth()
                                                    .onFocusChanged { state ->
                                                        if (state.isFocused) {
                                                            scope.launch {
                                                                delay(220)
                                                                bringIntoView.bringIntoView()
                                                            }
                                                        }
                                                    }
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                DsSpriteButton(
                    drawableRes = R.drawable.ui_btn_prev,
                    contentDescription = "قبلی",
                    onClick = onBack,
                    modifier = Modifier.weight(1f),
                    height = 60.dp
                )
                DsSpriteButton(
                    drawableRes = R.drawable.ui_btn_confirm,
                    contentDescription = "تأیید",
                    onClick = { step = 2 },
                    modifier = Modifier.weight(1f),
                    height = 60.dp
                )
            }
        } else {
            // === STEP 3 OF 3: 3D TABLE, WORD-COUNT DIFFICULTY, TIMER & 3-COL ICON CATEGORIES ===
            DsJewelFrame(
                modifier = Modifier.fillMaxWidth(),
                tone = JewelFrameTone.GOLD
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Text(
                        "مرحله ۳ از ۳ · میز، سختی و موضوعات",
                        fontSize = 11.sp,
                        color = Color(0xFFFFF7B2),
                        fontWeight = FontWeight.ExtraBold
                    )
                    Text(
                        "آماده‌سازی میز دُور",
                        fontSize = 24.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color.White
                    )
                }
            }

            // Live 3D Table Preview + 4 Skin Selector
            DsJewelFrame(
                modifier = Modifier.fillMaxWidth(),
                tone = JewelFrameTone.PURPLE
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    DsRoundTable(
                        teams = previewTeams,
                        skin = selectedSkin,
                        activeSeatIndex = 0,
                        centerTitle = "میز دُور",
                        centerSubtitle = "${Categories.toPersianDigits(pairCount)} تیم روبه‌رو",
                        tableHeight = 286.dp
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
                                    .padding(vertical = 7.dp, horizontal = 4.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Image(
                                    painter = painterResource(id = skin.drawableRes),
                                    contentDescription = skin.titleFa,
                                    contentScale = ContentScale.Crop,
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(40.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                )
                                Text(
                                    text = skin.titleFa,
                                    fontSize = 9.5.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = if (active) GameColors.GoldBright else Color.White,
                                    textAlign = TextAlign.Center,
                                    maxLines = 1
                                )
                            }
                        }
                    }
                }
            }

            // 3-Tier Word-Count Difficulty Selector (تک‌کلمه‌ای / دوکلمه‌ای / چندکلمه‌ای)
            DsJewelFrame(
                modifier = Modifier.fillMaxWidth(),
                tone = JewelFrameTone.GOLD
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        "سختی کلمات بر اساس تعداد کلمه",
                        fontWeight = FontWeight.ExtraBold,
                        color = GameColors.GoldBright,
                        fontSize = 15.sp
                    )
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf(
                            Triple("single", "کم (۱ کلمه)", GameButtonVariant.SUCCESS),
                            Triple("double", "متوسط (۲)", GameButtonVariant.PRIMARY_GOLD),
                            Triple("multi", "زیاد (۳+)", GameButtonVariant.DANGER)
                        ).forEach { (id, label, activeVariant) ->
                            val active = wordLengthTier == id
                            DsGameButton(
                                onClick = { wordLengthTier = id },
                                variant = if (active) activeVariant else GameButtonVariant.GLASS,
                                modifier = Modifier.weight(1f),
                                height = 46.dp,
                                contentPadding = PaddingValues(horizontal = 4.dp)
                            ) {
                                Text(
                                    label,
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 11.5.sp,
                                    maxLines = 1,
                                    textAlign = TextAlign.Center
                                )
                            }
                        }
                    }
                }
            }

            // Timer, End Penalty & Crystal Toggle Bars
            DsJewelFrame(
                modifier = Modifier.fillMaxWidth(),
                tone = JewelFrameTone.BLUE
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        "زمان کل بازی: ${when (timerDurationSec) { 90 -> "۰۱:۳۰"; 120 -> "۰۲:۰۰"; else -> "۰۲:۳۰" }}",
                        fontWeight = FontWeight.ExtraBold,
                        color = GameColors.GoldBright,
                        fontSize = 14.sp
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                        listOf(90 to "۰۱:۳۰", 120 to "۰۲:۰۰", 150 to "۰۲:۳۰").forEach { (sec, label) ->
                            DsGameButton(
                                onClick = { timerDurationSec = sec },
                                variant = if (timerDurationSec == sec) GameButtonVariant.PRIMARY_GOLD else GameButtonVariant.GLASS,
                                modifier = Modifier.weight(1f),
                                height = 44.dp,
                                contentPadding = PaddingValues(horizontal = 4.dp)
                            ) {
                                Text(
                                    label,
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 13.5.sp,
                                    maxLines = 1,
                                    textAlign = TextAlign.Center
                                )
                            }
                        }
                    }

                    Text(
                        "جریمه اتمام زمان (سر ۰:۰۰): -${Categories.toPersianDigits(bombPenaltyPts)} امتیاز",
                        fontWeight = FontWeight.ExtraBold,
                        color = Color(0xFFFF8FA3),
                        fontSize = 14.sp
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                        listOf(2, 5, 10).forEach { pen ->
                            DsGameButton(
                                onClick = { bombPenaltyPts = pen },
                                variant = if (bombPenaltyPts == pen) GameButtonVariant.DANGER else GameButtonVariant.GLASS,
                                modifier = Modifier.weight(1f),
                                height = 44.dp,
                                contentPadding = PaddingValues(horizontal = 4.dp)
                            ) {
                                Text(
                                    "-${Categories.toPersianDigits(pen)}",
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 14.sp,
                                    maxLines = 1,
                                    textAlign = TextAlign.Center
                                )
                            }
                        }
                    }

                    DsCrystalSwitchRow(
                        title = "آهنگ هیجانی",
                        checked = musicEnabled,
                        onCheckedChange = { musicEnabled = it },
                        leadingIcon = {
                            Icon(Icons.Rounded.MusicNote, contentDescription = null, modifier = Modifier.size(18.dp), tint = Color(0xFFFFE047))
                        },
                        switchWidth = 98.dp
                    )

                    DsCrystalSwitchRow(
                        title = "کلمات ممنوعه",
                        checked = showForbidden,
                        onCheckedChange = { showForbidden = it },
                        switchWidth = 98.dp
                    )
                }
            }

            // 3-Column Glossy 3D Icon Category Grid matching reference sheet
            DsJewelFrame(
                modifier = Modifier.fillMaxWidth(),
                tone = JewelFrameTone.PURPLE
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        "موضوعات (${Categories.toPersianDigits(selectedCats.size)})",
                        fontWeight = FontWeight.ExtraBold,
                        color = GameColors.GoldBright,
                        fontSize = 16.sp
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text(
                            "همه",
                            color = GameColors.GoldBright,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 12.sp,
                            modifier = Modifier.clickable {
                                selectedCats.clear()
                                selectedCats.addAll(Categories.ALL.map { it.id })
                            }
                        )
                        Text(
                            "پاک",
                            color = GameColors.TextSecondary,
                            fontWeight = FontWeight.Bold,
                            fontSize = 12.sp,
                            modifier = Modifier.clickable { selectedCats.clear() }
                        )
                    }
                }
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    Icon(Icons.Rounded.Lock, contentDescription = null, modifier = Modifier.size(13.dp), tint = GameColors.GoldBright)
                    Text(
                        "کلمات تا لحظه بازی کاملاً مخفی هستند",
                        style = MaterialTheme.typography.labelSmall,
                        color = GameColors.TextSecondary
                    )
                }

                Categories.ALL.chunked(3).forEach { rowCats ->
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        rowCats.forEach { cat ->
                            val active = cat.id in selectedCats
                            DsCategoryTile(
                                cat = cat,
                                count = 0,
                                selected = active,
                                onClick = {
                                    if (active) selectedCats.remove(cat.id) else selectedCats.add(cat.id)
                                    errorMsg = ""
                                },
                                modifier = Modifier.weight(1f)
                            )
                        }
                        repeat(3 - rowCats.size) {
                            Spacer(modifier = Modifier.weight(1f))
                        }
                    }
                }

                if (errorMsg.isNotEmpty()) {
                    Text(errorMsg, color = Color(0xFFFF8FA3), fontWeight = FontWeight.Bold)
                }
                }
            }

            // Prominent crystal Bottom Action Row (restored generous Start button size)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                DsSpriteButton(
                    drawableRes = R.drawable.ui_btn_prev,
                    contentDescription = "قبلی",
                    onClick = { step = 1 },
                    modifier = Modifier.weight(1f),
                    height = 60.dp
                )
                DsSpriteButton(
                    drawableRes = R.drawable.ui_btn_start,
                    contentDescription = "شروع بازی",
                    onClick = {
                        if (selectedCats.isEmpty()) {
                            errorMsg = "حداقل یک دسته‌بندی انتخاب کنید."
                            return@DsSpriteButton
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
                            wordLengthTier = wordLengthTier,
                            speedRound = subMode == DowrSubMode.DOWR_PLUS,
                            foulPenalty = 0,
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
                    modifier = Modifier.weight(1.55f),
                    height = 74.dp
                )
            }
        }
    }
}
