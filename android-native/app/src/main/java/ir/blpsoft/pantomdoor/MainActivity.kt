package ir.blpsoft.pantomdoor

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AddCircle
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Repeat
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.TheaterComedy
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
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
import ir.blpsoft.pantomdoor.ui.screens.SettingsScreen
import ir.blpsoft.pantomdoor.ui.screens.WordBankScreen
import ir.blpsoft.pantomdoor.ui.theme.PantomDoorTheme

private enum class NavTab(val label: String, val accent: Color, val showInBar: Boolean = true) {
    HOME("خانه", GameColors.GoldBright),
    MODE_SELECT("انتخاب بازی", GameColors.PrimaryPurple, showInBar = false),
    PANTOMIME("پانتومیم", GameColors.PrimaryPurple),
    DOWR("دُور", GameColors.Warning),
    WORDS("کلمه من", GameColors.Success),
    SETTINGS("تنظیمات", GameColors.BlueFace)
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
                                bottomBar = {
                                    NavigationBar(
                                        containerColor = Color(0xEC140B28),
                                        contentColor = Color.White,
                                        modifier = Modifier.navigationBarsPadding()
                                    ) {
                                        NavTab.entries.filter { it.showInBar }.forEach { item ->
                                            val icon = when (item) {
                                                NavTab.HOME -> Icons.Default.Home
                                                NavTab.PANTOMIME -> Icons.Default.TheaterComedy
                                                NavTab.DOWR -> Icons.Default.Repeat
                                                NavTab.WORDS -> Icons.Default.AddCircle
                                                NavTab.SETTINGS -> Icons.Default.Settings
                                                NavTab.MODE_SELECT -> Icons.Default.Repeat
                                            }
                                            val isGold = item == NavTab.HOME
                                            NavigationBarItem(
                                                selected = tab == item,
                                                onClick = { tab = item },
                                                icon = { Icon(icon, contentDescription = item.label) },
                                                label = {
                                                    Text(
                                                        item.label,
                                                        fontWeight = if (tab == item) FontWeight.ExtraBold else FontWeight.Medium
                                                    )
                                                },
                                                colors = NavigationBarItemDefaults.colors(
                                                    selectedIconColor = if (isGold) GameColors.GoldInk else Color.White,
                                                    selectedTextColor = if (isGold) GameColors.GoldBright else Color.White,
                                                    unselectedIconColor = GameColors.TextSecondary,
                                                    unselectedTextColor = GameColors.TextSecondary,
                                                    indicatorColor = item.accent
                                                )
                                            )
                                        }
                                    }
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
                                        onBack = { tab = NavTab.HOME }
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
