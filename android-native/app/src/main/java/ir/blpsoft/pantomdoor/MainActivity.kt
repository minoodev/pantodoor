package ir.blpsoft.pantomdoor

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.Group
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.VolumeOff
import androidx.compose.material.icons.rounded.VolumeUp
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
                        TheatricalStageBackground(style = backdropStyle) {
                            Scaffold(
                                containerColor = Color.Transparent,
                                modifier = Modifier
                                    .fillMaxSize()
                                    .statusBarsPadding(),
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
                                },
                                bottomBar = {
                                    CrystalBottomActionBar(
                                        currentTab = tab,
                                        onSelect = { tab = it }
                                    )
                                }
                            ) { padding ->
                                Box(
                                    modifier = Modifier
                                        .fillMaxSize()
                                        .padding(padding)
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
            if (soundOn) {
                Box(
                    modifier = Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .background(Brush.verticalGradient(listOf(Color(0xFF38BDF8), Color(0xFF133EA3))))
                        .border(1.8.dp, Color(0xFFFDE68A), CircleShape)
                        .clickable(onClick = onToggleSound),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Rounded.VolumeUp,
                        contentDescription = "صدا",
                        tint = Color.White,
                        modifier = Modifier.size(18.dp)
                    )
                }
            } else {
                Image(
                    painter = painterResource(id = R.drawable.ui_ico_sound),
                    contentDescription = "صدا خاموش",
                    contentScale = ContentScale.Fit,
                    modifier = Modifier
                        .size(36.dp)
                        .clickable(onClick = onToggleSound)
                )
            }
            Box(
                modifier = Modifier
                    .size(36.dp)
                    .clip(CircleShape)
                    .background(Brush.verticalGradient(listOf(Color(0xFF38BDF8), Color(0xFF133EA3))))
                    .border(1.8.dp, Color(0xFFFDE68A), CircleShape)
                    .clickable(onClick = onOpenSettings),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Rounded.Settings,
                    contentDescription = "تنظیمات",
                    tint = Color.White,
                    modifier = Modifier.size(18.dp)
                )
            }
        }
    }
}

/**
 * Faceted Winged Bottom Action Bar matching image_2ca7dfb0.png:
 * خانه | امتیازات | [Elevated Gold Play] | تیم‌ها | تنظیمات
 */
@Composable
private fun CrystalBottomActionBar(
    currentTab: NavTab,
    onSelect: (NavTab) -> Unit
) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .background(Brush.verticalGradient(listOf(Color(0xFF432083), Color(0xFF160736))))
            .border(width = 2.dp, color = GameColors.GoldBorder)
            .navigationBarsPadding()
            .height(66.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 6.dp),
            horizontalArrangement = Arrangement.SpaceAround,
            verticalAlignment = Alignment.CenterVertically
        ) {
            BottomGemItem(Icons.Rounded.Home, "خانه", currentTab == NavTab.HOME, spriteRes = R.drawable.ui_ico_home) { onSelect(NavTab.HOME) }
            BottomGemItem(Icons.Rounded.EmojiEvents, "امتیازات", currentTab == NavTab.SCORES, spriteRes = R.drawable.ui_ico_trophy) { onSelect(NavTab.SCORES) }

            // Elevated Center Gold Crystal Start Button
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier
                    .offset(y = (-10).dp)
                    .clickable { onSelect(NavTab.MODE_SELECT) }
            ) {
                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .background(Brush.verticalGradient(listOf(Color(0xFFFFE866), Color(0xFFC97704))))
                        .border(2.5.dp, Color(0xFFFFF7B2), RoundedCornerShape(14.dp)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Rounded.PlayArrow,
                        contentDescription = "شروع بازی",
                        tint = GameColors.GoldInk,
                        modifier = Modifier.size(28.dp)
                    )
                }
                Text(
                    text = "شروع بازی",
                    fontSize = 9.5.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = GameColors.GoldBright
                )
            }

            BottomGemItem(Icons.Rounded.Group, "تیم‌ها", currentTab == NavTab.DOWR, spriteRes = R.drawable.ui_ico_teams) { onSelect(NavTab.DOWR) }
            BottomGemItem(Icons.Rounded.Settings, "تنظیمات", currentTab == NavTab.SETTINGS) { onSelect(NavTab.SETTINGS) }
        }
    }
}

@Composable
private fun BottomGemItem(
    icon: ImageVector,
    label: String,
    selected: Boolean,
    spriteRes: Int? = null,
    onClick: () -> Unit
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(2.dp),
        modifier = Modifier
            .clip(RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 6.dp, vertical = 2.dp)
    ) {
        if (spriteRes != null) {
            Image(
                painter = painterResource(id = spriteRes),
                contentDescription = label,
                contentScale = ContentScale.Fit,
                modifier = Modifier.size(if (selected) 36.dp else 32.dp)
            )
        } else {
            Box(
                modifier = Modifier
                    .size(width = 34.dp, height = 30.dp)
                    .clip(CircleShape)
                    .background(
                        if (selected) Brush.verticalGradient(listOf(Color(0xFF38BDF8), Color(0xFF133EA3)))
                        else Brush.verticalGradient(listOf(Color(0xFF4C228F), Color(0xFF261052)))
                    )
                    .border(
                        width = if (selected) 1.8.dp else 1.2.dp,
                        color = if (selected) Color(0xFFFDE68A) else Color(0x88A78BFA),
                        shape = CircleShape
                    ),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = label,
                    tint = Color.White,
                    modifier = Modifier.size(17.dp)
                )
            }
        }
        Text(
            text = label,
            fontSize = 9.5.sp,
            fontWeight = if (selected) FontWeight.ExtraBold else FontWeight.SemiBold,
            color = if (selected) GameColors.GoldBright else Color(0xFFE9D5FF)
        )
    }
}
