package ir.blpsoft.pantomdoor

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Book
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Repeat
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.TheaterComedy
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import ir.blpsoft.pantomdoor.core.SoundEffects
import ir.blpsoft.pantomdoor.data.GameConfig
import ir.blpsoft.pantomdoor.data.GameStorage
import ir.blpsoft.pantomdoor.data.Team
import ir.blpsoft.pantomdoor.data.WordRepository
import ir.blpsoft.pantomdoor.ui.screens.ActiveGameScreen
import ir.blpsoft.pantomdoor.ui.screens.DowrSetupScreen
import ir.blpsoft.pantomdoor.ui.screens.HomeScreen
import ir.blpsoft.pantomdoor.ui.screens.PantomimeSetupScreen
import ir.blpsoft.pantomdoor.ui.screens.SettingsScreen
import ir.blpsoft.pantomdoor.ui.screens.WordBankScreen
import ir.blpsoft.pantomdoor.ui.theme.PantomDoorTheme

private enum class NavTab(val label: String) {
    HOME("خانه"),
    PANTOMIME("پانتومیم"),
    DOWR("دُور"),
    WORDS("کلمات"),
    SETTINGS("تنظیمات")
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
            val dailyWord = remember { wordRepo.getDailyWord() }

            // Enforce full Persian RTL layout natively
            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                PantomDoorTheme(darkTheme = settings.darkMode) {
                    val match = activeMatch
                    if (match != null) {
                        ActiveGameScreen(
                            config = match.first,
                            initialTeams = match.second,
                            wordRepo = wordRepo,
                            sound = sound,
                            adSettings = settings.ads,
                            onExit = { activeMatch = null },
                            onSaveHistory = { rec -> history = storage.appendHistory(rec) },
                            onOpenAdSettings = {
                                activeMatch = null
                                tab = NavTab.SETTINGS
                            }
                        )
                    } else {
                        Scaffold(
                            bottomBar = {
                                NavigationBar {
                                    NavTab.entries.forEach { item ->
                                        val icon = when (item) {
                                            NavTab.HOME -> Icons.Default.Home
                                            NavTab.PANTOMIME -> Icons.Default.TheaterComedy
                                            NavTab.DOWR -> Icons.Default.Repeat
                                            NavTab.WORDS -> Icons.Default.Book
                                            NavTab.SETTINGS -> Icons.Default.Settings
                                        }
                                        NavigationBarItem(
                                            selected = tab == item,
                                            onClick = { tab = item },
                                            icon = { Icon(icon, contentDescription = item.label) },
                                            label = { Text(item.label) }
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
                                        seenCount = wordRepo.getSeenIds().size,
                                        dailyWord = dailyWord,
                                        history = history,
                                        adSettings = settings.ads,
                                        onOpenPantomime = { tab = NavTab.PANTOMIME },
                                        onOpenDowr = { tab = NavTab.DOWR },
                                        onOpenWords = { tab = NavTab.WORDS },
                                        onOpenSettings = { tab = NavTab.SETTINGS }
                                    )
                                    NavTab.PANTOMIME -> PantomimeSetupScreen(
                                        categoryCounts = counts,
                                        settings = settings,
                                        onStartGame = { cfg, teams -> activeMatch = cfg to teams }
                                    )
                                    NavTab.DOWR -> DowrSetupScreen(
                                        categoryCounts = counts,
                                        settings = settings,
                                        onStartGame = { cfg, teams -> activeMatch = cfg to teams }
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
