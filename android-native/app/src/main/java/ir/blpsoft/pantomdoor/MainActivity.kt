package ir.blpsoft.pantomdoor

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.Group
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.Icon
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.core.SoundEffects
import ir.blpsoft.pantomdoor.data.GameConfig
import ir.blpsoft.pantomdoor.data.GameStorage
import ir.blpsoft.pantomdoor.data.Team
import ir.blpsoft.pantomdoor.data.WordRepository
import ir.blpsoft.pantomdoor.designsystem.backgrounds.StageBackdropStyle
import ir.blpsoft.pantomdoor.designsystem.backgrounds.TheatricalStageBackground
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors
import ir.blpsoft.pantomdoor.ui.screens.ActiveGameScreen
import ir.blpsoft.pantomdoor.ui.screens.DowrSetupScreen
import ir.blpsoft.pantomdoor.ui.screens.GuideScreen
import ir.blpsoft.pantomdoor.ui.screens.HomeScreen
import ir.blpsoft.pantomdoor.ui.screens.ModeSelectScreen
import ir.blpsoft.pantomdoor.ui.screens.PantomimeSetupScreen
import ir.blpsoft.pantomdoor.ui.screens.ScoresScreen
import ir.blpsoft.pantomdoor.ui.screens.SettingsScreen
import ir.blpsoft.pantomdoor.ui.screens.WordBankScreen
import ir.blpsoft.pantomdoor.ui.theme.PantomDoorTheme

private enum class NavTab(val title: String) {
    HOME("دور و پانتومیم"),
    MODE_SELECT("انتخاب حالت بازی"),
    PANTOMIME("تنظیمات پانتومیم"),
    DOWR("تنظیمات بازی دُور"),
    SCORES("جدول امتیازات"),
    WORDS("کلمات من"),
    GUIDE("آموزش و قوانین بازی"),
    SETTINGS("تنظیمات بازی")
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val storage = GameStorage(this)
        val wordRepo = WordRepository(this)
        val sound = SoundEffects(this)

        setContent {
            var settings by remember { mutableStateOf(storage.loadSettings()) }
            var history by remember { mutableStateOf(storage.loadHistory()) }
            var tab by remember { mutableStateOf(NavTab.HOME) }
            var activeMatch by remember { mutableStateOf<Pair<GameConfig, List<Team>>?>(null) }

            sound.soundEnabled = settings.soundEnabled
            sound.vibrateEnabled = settings.vibrateEnabled

            val counts = remember { wordRepo.getCategoryCounts() }
            val totalWords = remember { wordRepo.getAllWords().size }

            val backdropStyle = when (tab) {
                NavTab.PANTOMIME -> StageBackdropStyle.PANTOMIME_STAGE
                NavTab.DOWR -> StageBackdropStyle.ROUND_TABLE
                else -> StageBackdropStyle.MAIN_MENU
            }

            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                PantomDoorTheme(darkTheme = true) {
                    val match = activeMatch
                    if (match != null) {
                        Box(modifier = Modifier.fillMaxSize()) {
                            ActiveGameScreen(
                                config = match.first,
                                initialTeams = match.second,
                                wordRepo = wordRepo,
                                sound = sound,
                                adSettings = settings.ads,
                                onExit = {
                                    sound.stopTensionMusic()
                                    activeMatch = null
                                },
                                onSaveHistory = { rec -> history = storage.appendHistory(rec) },
                                onOpenAdSettings = {
                                    sound.stopTensionMusic()
                                    activeMatch = null
                                    tab = NavTab.SETTINGS
                                }
                            )
                        }
                    } else {
                        val imeBottomPx = WindowInsets.ime.getBottom(LocalDensity.current)
                        val isKeyboardOpen = imeBottomPx > 0
                        TheatricalStageBackground(style = backdropStyle) {
                            Box(modifier = Modifier.fillMaxSize()) {
                                Scaffold(
                                    containerColor = Color.Transparent,
                                    modifier = Modifier
                                        .fillMaxSize()
                                        .statusBarsPadding()
                                        .imePadding(),
                                    topBar = {
                                        CrystalTopHeaderBar(
                                            title = tab.title,
                                            showClose = tab != NavTab.HOME,
                                            soundOn = settings.soundEnabled,
                                            onClose = {
                                                tab = when (tab) {
                                                    NavTab.DOWR, NavTab.PANTOMIME -> NavTab.MODE_SELECT
                                                    else -> NavTab.HOME
                                                }
                                            },
                                            onToggleSound = {
                                                val next = settings.copy(soundEnabled = !settings.soundEnabled)
                                                settings = next
                                                sound.soundEnabled = next.soundEnabled
                                                storage.saveSettings(next)
                                            },
                                            onOpenSettings = { tab = NavTab.SETTINGS }
                                        )
                                    }
                                ) { padding ->
                                    Box(
                                        modifier = Modifier
                                            .fillMaxSize()
                                            .padding(top = padding.calculateTopPadding())
                                    ) {
                                        when (tab) {
                                            NavTab.HOME -> HomeScreen(
                                                totalWords = totalWords,
                                                customCount = wordRepo.getCustomWords().size,
                                                seenCount = wordRepo.getSeenIds().size,
                                                history = history,
                                                adSettings = settings.ads,
                                                onOpenModeSelect = { tab = NavTab.MODE_SELECT },
                                                onOpenPantomime = { tab = NavTab.PANTOMIME },
                                                onOpenDowr = { tab = NavTab.DOWR },
                                                onOpenWords = { tab = NavTab.WORDS },
                                                onOpenSettings = { tab = NavTab.SETTINGS }
                                            )
                                            NavTab.MODE_SELECT -> ModeSelectScreen(
                                                onSelectDowr = { tab = NavTab.DOWR },
                                                onSelectPantomime = { tab = NavTab.PANTOMIME },
                                                onBack = { tab = NavTab.HOME },
                                                onOpenSettings = { tab = NavTab.SETTINGS }
                                            )
                                            NavTab.PANTOMIME -> PantomimeSetupScreen(
                                                categoryCounts = counts,
                                                settings = settings,
                                                onStartGame = { cfg, teams -> activeMatch = cfg to teams },
                                                onBack = { tab = NavTab.MODE_SELECT }
                                            )
                                            NavTab.DOWR -> DowrSetupScreen(
                                                wordRepo = wordRepo,
                                                settings = settings,
                                                onStartGame = { cfg, teams -> activeMatch = cfg to teams },
                                                onBack = { tab = NavTab.MODE_SELECT }
                                            )
                                            NavTab.SCORES -> ScoresScreen(
                                                history = history,
                                                onStartNewGame = { tab = NavTab.MODE_SELECT },
                                                onClearHistory = {
                                                    storage.clearHistory()
                                                    history = emptyList()
                                                }
                                            )
                                            NavTab.WORDS -> WordBankScreen(wordRepo = wordRepo)
                                            NavTab.GUIDE -> GuideScreen(
                                                onOpenPantomime = { tab = NavTab.PANTOMIME },
                                                onOpenDowr = { tab = NavTab.DOWR }
                                            )
                                            NavTab.SETTINGS -> SettingsScreen(
                                                settings = settings,
                                                onUpdate = { next ->
                                                    settings = next
                                                    storage.saveSettings(next)
                                                },
                                                onClearHistory = {
                                                    storage.clearHistory()
                                                    history = emptyList()
                                                }
                                            )
                                        }
                                    }
                                }

                                // Truly floating transparent bottom action bar overlaid above the full cosmic grid!
                                // Automatically hides while the soft keyboard is open so typing player names is never blocked.
                                if (!isKeyboardOpen) {
                                    CrystalBottomActionBar(
                                        currentTab = tab,
                                        onSelect = { tab = it },
                                        modifier = Modifier.align(Alignment.BottomCenter)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

/**
 * Faceted crystal top header bar matching reference image_2ca7dfb0.png:
 * Ruby X | Gold-beveled Title Plate w/ Crown | Circular Sapphire Sound & Settings
 */
@Composable
private fun CrystalTopHeaderBar(
    title: String,
    showClose: Boolean,
    soundOn: Boolean,
    onClose: () -> Unit,
    onToggleSound: () -> Unit,
    onOpenSettings: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(Brush.verticalGradient(listOf(Color(0xFF562EA0), Color(0xFF200C49))))
            .border(width = 1.dp, color = Color(0xAA4C228F))
            .padding(horizontal = 10.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        if (showClose) {
            Image(
                painter = painterResource(id = R.drawable.ui_ico_close),
                contentDescription = "بستن",
                contentScale = ContentScale.Fit,
                modifier = Modifier
                    .size(40.dp)
                    .clickable(onClick = onClose)
            )
        } else {
            Image(
                painter = painterResource(id = R.drawable.app_launcher_logo),
                contentDescription = "پانتوم دور",
                contentScale = ContentScale.Fit,
                modifier = Modifier.size(40.dp)
            )
        }

        Box(
            modifier = Modifier
                .weight(1f)
                .padding(horizontal = 10.dp),
            contentAlignment = Alignment.Center
        ) {
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(12.dp))
                    .background(Brush.verticalGradient(listOf(Color(0xFF4C228F), Color(0xFF261052))))
                    .border(2.dp, GameColors.GoldBorder, RoundedCornerShape(12.dp))
                    .padding(horizontal = 16.dp, vertical = 5.dp)
            ) {
                Text(
                    text = title,
                    color = Color(0xFFFFF3B0),
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 14.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Image(
                painter = painterResource(
                    id = if (soundOn) R.drawable.ui_ico_sound_on else R.drawable.ui_ico_sound
                ),
                contentDescription = if (soundOn) "قطع صدا" else "وصل صدا",
                contentScale = ContentScale.Fit,
                modifier = Modifier
                    .size(40.dp)
                    .clickable(onClick = onToggleSound)
            )
            Image(
                painter = painterResource(id = R.drawable.ui_ico_settings),
                contentDescription = "تنظیمات",
                contentScale = ContentScale.Fit,
                modifier = Modifier
                    .size(40.dp)
                    .clickable(onClick = onOpenSettings)
            )
        }
    }
}

/**
 * Exact Winged Crystal Bottom Action Bar directly using ui_bar_bottom_nav.png
 * RTL order (Right -> Left): خانه | پانتومیم | [شروع بازی / بعدی] | دُور | آموزش
 */
@Composable
private fun CrystalBottomActionBar(
    currentTab: NavTab,
    onSelect: (NavTab) -> Unit,
    modifier: Modifier = Modifier
) {
    data class NavZone(
        val tab: NavTab,
        val label: String,
        val iconRes: Int?,
        val leftFrac: Float,
        val widthFrac: Float,
        val isCenter: Boolean = false
    )
    // Visual LTR placement inside the 960x248 winged bar:
    // آموزش (far left) | دُور | [شروع بازی / بعدی] | پانتومیم | خانه (far right)
    val zones = listOf(
        NavZone(NavTab.GUIDE, "آموزش", R.drawable.nav_ico_guide_gold, 0.083f, 0.141f),
        NavZone(NavTab.DOWR, "دُور", R.drawable.nav_ico_dowr_gold, 0.229f, 0.151f),
        NavZone(NavTab.MODE_SELECT, "شروع بازی", null, 0.385f, 0.229f, isCenter = true),
        NavZone(NavTab.PANTOMIME, "پانتومیم", R.drawable.nav_ico_pantomime_gold, 0.620f, 0.153f),
        NavZone(NavTab.HOME, "خانه", R.drawable.nav_ico_home_gold, 0.777f, 0.140f)
    )

    CompositionLocalProvider(
        LocalLayoutDirection provides LayoutDirection.Ltr
    ) {
        Box(
            modifier = modifier
                .fillMaxWidth()
                .background(Color.Transparent)
                .navigationBarsPadding()
                .padding(horizontal = 4.dp, vertical = 2.dp),
            contentAlignment = Alignment.Center
        ) {
            androidx.compose.foundation.layout.BoxWithConstraints(
                modifier = Modifier
                    .fillMaxWidth()
                    .aspectRatio(960f / 248f)
            ) {
                val barW = maxWidth
                val barH = maxHeight

                Image(
                    painter = painterResource(id = R.drawable.ui_bar_bottom_nav),
                    contentDescription = "منوی پایین",
                    contentScale = ContentScale.Fit,
                    modifier = Modifier.fillMaxSize()
                )

                val activeZone = zones.firstOrNull { currentTab == it.tab }

                zones.forEach { z ->
                    val active = activeZone?.tab == z.tab
                    val topFrac = if (z.isCenter) 0.02f else 0.33f
                    val hFrac = if (z.isCenter) 0.88f else 0.52f
                    Box(
                        modifier = Modifier
                            .offset(x = barW * z.leftFrac, y = barH * topFrac)
                            .width(barW * z.widthFrac)
                            .height(barH * hFrac)
                            .clickable(
                                interactionSource = remember { androidx.compose.foundation.interaction.MutableInteractionSource() },
                                indication = null
                            ) { onSelect(z.tab) },
                        contentAlignment = Alignment.Center
                    ) {
                        if (z.iconRes != null) {
                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(top = 2.dp, bottom = 4.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.Center
                            ) {
                                Image(
                                    painter = painterResource(id = z.iconRes),
                                    contentDescription = z.label,
                                    contentScale = ContentScale.Fit,
                                    modifier = Modifier.size(if (active) 32.dp else 29.dp)
                                )
                                Text(
                                    text = z.label,
                                    color = if (active) Color(0xFFFFE866) else Color.White,
                                    fontSize = 10.5.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    maxLines = 1,
                                    style = androidx.compose.ui.text.TextStyle(
                                        platformStyle = androidx.compose.ui.text.PlatformTextStyle(includeFontPadding = false)
                                    )
                                )
                            }
                        }
                    }
                }

                if (activeZone != null) {
                    val targetX = barW * (activeZone.leftFrac + activeZone.widthFrac * 0.20f)
                    val targetW = barW * (activeZone.widthFrac * 0.60f)
                    val indicatorX by animateDpAsState(
                        targetValue = targetX,
                        animationSpec = spring(stiffness = Spring.StiffnessMediumLow, dampingRatio = Spring.DampingRatioLowBouncy),
                        label = "nav_underline_x"
                    )
                    val indicatorW by animateDpAsState(
                        targetValue = targetW,
                        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
                        label = "nav_underline_w"
                    )

                    // Single smooth sliding neon-yellow underline bar (zero halo box!)
                    Box(
                        modifier = Modifier
                            .offset(x = indicatorX, y = barH * 0.86f)
                            .width(indicatorW)
                            .height(4.dp)
                            .clip(RoundedCornerShape(999.dp))
                            .background(Color(0xFFFFE600))
                    )
                }
            }
        }
    }
}

