package ir.blpsoft.pantomdoor.ui.screens

import android.Manifest
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.core.BannerAdSlot
import ir.blpsoft.pantomdoor.core.NotificationHelper
import ir.blpsoft.pantomdoor.data.AdNetworkId
import ir.blpsoft.pantomdoor.data.AppSettings
import ir.blpsoft.pantomdoor.ui.components.ChunkyGameButton
import ir.blpsoft.pantomdoor.ui.components.GameCard
import ir.blpsoft.pantomdoor.ui.theme.CobaltLip
import ir.blpsoft.pantomdoor.ui.theme.CobaltPrimary
import ir.blpsoft.pantomdoor.ui.theme.CrimsonFoul
import ir.blpsoft.pantomdoor.ui.theme.CrimsonLip
import ir.blpsoft.pantomdoor.ui.theme.SunnyInk
import ir.blpsoft.pantomdoor.ui.theme.SunnyLip
import ir.blpsoft.pantomdoor.ui.theme.SunnyYellow

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun SettingsScreen(
    settings: AppSettings,
    onUpdate: (AppSettings) -> Unit,
    onClearHistory: () -> Unit
) {
    val context = LocalContext.current
    var hasNotifPerm by remember { mutableStateOf(NotificationHelper.hasPermission(context)) }
    val permLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { granted ->
        hasNotifPerm = granted
        if (granted) {
            NotificationHelper.scheduleDailyReminder(context, true)
            onUpdate(settings.copy(notifications = settings.notifications.copy(enabled = true)))
        }
    }

    val activeNet = runCatching { AdNetworkId.valueOf(settings.ads.activeNetwork) }
        .getOrDefault(AdNetworkId.TAPSELL)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        GameCard(
            backgroundColor = Color(0xFF4C1D95),
            borderColor = Color(0xFFC084FC),
            lipColor = Color(0xFF210847)
        ) {
            Text("پکیج: ir.blpsoft.pantomdoor", style = MaterialTheme.typography.labelSmall, color = SunnyYellow, fontWeight = FontWeight.Bold)
            Text("تنظیمات و انتشار", fontSize = 26.sp, fontWeight = FontWeight.ExtraBold, color = Color.White)
        }

        // Audio & Behavior
        GameCard(borderColor = Color(0xFF9F7AEA), lipColor = Color(0xFF10062B)) {
            Text("صدا و رفتار بازی", fontWeight = FontWeight.ExtraBold, color = SunnyYellow)
            Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                Text("افکت صوتی و آهنگ هیجانی", color = Color.White)
                Switch(checked = settings.soundEnabled, onCheckedChange = { onUpdate(settings.copy(soundEnabled = it)) })
            }
            Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                Text("لرزش لمسی", color = Color.White)
                Switch(checked = settings.vibrateEnabled, onCheckedChange = { onUpdate(settings.copy(vibrateEnabled = it)) })
            }
            ChunkyGameButton(
                onClick = onClearHistory,
                containerColor = CrimsonFoul,
                lipColor = CrimsonLip,
                modifier = Modifier.fillMaxWidth(),
                height = 46.dp
            ) {
                Text("پاک کردن تاریخچه بازی‌ها", fontWeight = FontWeight.ExtraBold)
            }
        }

        // Notifications
        GameCard(borderColor = SunnyYellow, lipColor = Color(0xFF140730)) {
            Text("نوتیفیکیشن فعال (WorkManager)", fontWeight = FontWeight.ExtraBold, color = SunnyYellow)
            Text(
                if (hasNotifPerm) "مجوز اعلان روی گوشی فعال است." else "برای دریافت کلمه روزانه و یادآور دورهمی مجوز دهید.",
                style = MaterialTheme.typography.bodySmall,
                color = Color(0xFFE9D5FF)
            )
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                ChunkyGameButton(
                    onClick = {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && !hasNotifPerm) {
                            permLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                        } else {
                            NotificationHelper.scheduleDailyReminder(context, true)
                            onUpdate(settings.copy(notifications = settings.notifications.copy(enabled = true)))
                        }
                    },
                    containerColor = SunnyYellow,
                    lipColor = SunnyLip,
                    contentColor = SunnyInk,
                    modifier = Modifier.weight(1f),
                    height = 46.dp
                ) {
                    Text("فعال‌سازی", fontWeight = FontWeight.ExtraBold)
                }
                ChunkyGameButton(
                    onClick = {
                        NotificationHelper.showNotification(
                            context,
                            "وقت دورهمی پانتوم دور است!",
                            "امشب پانتومیم یا دُور ۱۰ نفره بازی کنید.",
                            3001
                        )
                    },
                    containerColor = CobaltPrimary,
                    lipColor = CobaltLip,
                    modifier = Modifier.weight(1f),
                    height = 46.dp
                ) {
                    Text("ارسال تست", fontWeight = FontWeight.ExtraBold)
                }
            }
        }

        // Banner Ads Config
        GameCard(
            backgroundColor = Color(0xFF172C7A),
            borderColor = Color(0xFF5BC0FF),
            lipColor = Color(0xFF0B194D)
        ) {
            Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                Text("تبلیغات بنری رایگان", fontWeight = FontWeight.ExtraBold, color = SunnyYellow)
                Switch(
                    checked = settings.ads.bannersEnabled,
                    onCheckedChange = { onUpdate(settings.copy(ads = settings.ads.copy(bannersEnabled = it))) }
                )
            }
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                AdNetworkId.entries.forEach { net ->
                    FilterChip(
                        selected = activeNet == net,
                        onClick = { onUpdate(settings.copy(ads = settings.ads.copy(activeNetwork = net.name))) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = SunnyYellow,
                            selectedLabelColor = SunnyInk
                        ),
                        label = { Text(net.titleFa) }
                    )
                }
            }
            OutlinedTextField(
                value = settings.ads.appIds[activeNet.name].orEmpty(),
                onValueChange = { value ->
                    val next = settings.ads.appIds.toMutableMap().apply { put(activeNet.name, value) }
                    onUpdate(settings.copy(ads = settings.ads.copy(appIds = next)))
                },
                label = { Text("App ID (${activeNet.titleFa})") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp)
            )
            OutlinedTextField(
                value = settings.ads.unitIds[activeNet.name].orEmpty(),
                onValueChange = { value ->
                    val next = settings.ads.unitIds.toMutableMap().apply { put(activeNet.name, value) }
                    onUpdate(settings.copy(ads = settings.ads.copy(unitIds = next)))
                },
                label = { Text("Banner Unit / Zone ID") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp)
            )
            BannerAdSlot(settings.ads, "settings_preview")
        }
    }
}
