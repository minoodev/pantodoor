package ir.blpsoft.pantomdoor.ui.screens

import android.Manifest
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import ir.blpsoft.pantomdoor.core.BannerAdSlot
import ir.blpsoft.pantomdoor.core.NotificationHelper
import ir.blpsoft.pantomdoor.data.AdNetworkId
import ir.blpsoft.pantomdoor.data.AppSettings
import ir.blpsoft.pantomdoor.ui.theme.CoralAccent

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
        Column {
            Text("تنظیمات و انتشار", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.ExtraBold)
            Text("پکیج: ir.blpsoft.pantomdoor", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }

        // General
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("ظاهر و صدا", fontWeight = FontWeight.Bold)
                Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                    Text("حالت تاریک (شب)")
                    Switch(checked = settings.darkMode, onCheckedChange = { onUpdate(settings.copy(darkMode = it)) })
                }
                Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                    Text("افکت صوتی")
                    Switch(checked = settings.soundEnabled, onCheckedChange = { onUpdate(settings.copy(soundEnabled = it)) })
                }
                Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                    Text("لرزش لمسی")
                    Switch(checked = settings.vibrateEnabled, onCheckedChange = { onUpdate(settings.copy(vibrateEnabled = it)) })
                }
                OutlinedButton(onClick = onClearHistory, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
                    Text("پاک کردن تاریخچه بازی‌ها")
                }
            }
        }

        // Notifications
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("نوتیفیکیشن فعال (WorkManager)", fontWeight = FontWeight.Bold)
                Text(
                    if (hasNotifPerm) "مجوز اعلان روی گوشی فعال است." else "برای دریافت کلمه روزانه و یادآور دورهمی مجوز دهید.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = {
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && !hasNotifPerm) {
                                permLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                            } else {
                                NotificationHelper.scheduleDailyReminder(context, true)
                                onUpdate(settings.copy(notifications = settings.notifications.copy(enabled = true)))
                            }
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = CoralAccent),
                        modifier = Modifier.weight(1f)
                    ) {
                        Text("فعال‌سازی")
                    }
                    OutlinedButton(
                        onClick = {
                            NotificationHelper.showNotification(
                                context,
                                "وقت دورهمی پانتوم دور است!",
                                "امشب پانتومیم یا دُور ۱۰ نفره بازی کنید.",
                                3001
                            )
                        },
                        modifier = Modifier.weight(1f)
                    ) {
                        Text("ارسال تست")
                    }
                }
            }
        }

        // Banner Ads Config
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                    Text("تبلیغات بنری رایگان", fontWeight = FontWeight.Bold)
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
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = settings.ads.unitIds[activeNet.name].orEmpty(),
                    onValueChange = { value ->
                        val next = settings.ads.unitIds.toMutableMap().apply { put(activeNet.name, value) }
                        onUpdate(settings.copy(ads = settings.ads.copy(unitIds = next)))
                    },
                    label = { Text("Banner Unit / Zone ID") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                BannerAdSlot(settings.ads, "settings_preview")
            }
        }
    }
}
