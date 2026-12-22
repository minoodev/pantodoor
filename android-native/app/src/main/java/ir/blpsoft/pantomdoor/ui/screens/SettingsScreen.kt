package ir.blpsoft.pantomdoor.ui.screens

import android.Manifest
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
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
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.R
import ir.blpsoft.pantomdoor.core.BannerAdSlot
import ir.blpsoft.pantomdoor.core.NotificationHelper
import ir.blpsoft.pantomdoor.data.AdNetworkId
import ir.blpsoft.pantomdoor.data.AppSettings
import ir.blpsoft.pantomdoor.designsystem.buttons.DsGameButton
import ir.blpsoft.pantomdoor.designsystem.buttons.GameButtonVariant
import ir.blpsoft.pantomdoor.designsystem.components.DsJewelFrame
import ir.blpsoft.pantomdoor.designsystem.components.JewelFrameTone
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors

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

    val fieldColors = OutlinedTextFieldDefaults.colors(
        focusedTextColor = Color.White,
        unfocusedTextColor = Color.White,
        focusedLabelColor = GameColors.GoldBright,
        unfocusedLabelColor = Color(0xFFD6C8FF),
        focusedBorderColor = GameColors.GoldBorder,
        unfocusedBorderColor = Color(0x66C084FC),
        cursorColor = GameColors.GoldBright,
        focusedContainerColor = Color(0xFF1F0C47),
        unfocusedContainerColor = Color(0xFF1A093E)
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 110.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        DsJewelFrame(
            modifier = Modifier.fillMaxWidth(),
            tone = JewelFrameTone.GOLD
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Image(
                    painter = painterResource(id = R.drawable.badge_dor_ribbon),
                    contentDescription = "آیکون دور",
                    contentScale = ContentScale.Fit,
                    modifier = Modifier.size(60.dp)
                )
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(
                        "پکیج: ir.blpsoft.pantomdoor",
                        style = MaterialTheme.typography.labelSmall,
                        color = GameColors.GoldBright,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        "تنظیمات و انتشار",
                        fontSize = 22.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color.White
                    )
                }
            }
        }

        // Audio & Behavior
        DsJewelFrame(
            modifier = Modifier.fillMaxWidth(),
            tone = JewelFrameTone.PURPLE
        ) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text("صدا و رفتار بازی", fontWeight = FontWeight.ExtraBold, color = GameColors.GoldBright)
                Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                    Text("افکت صوتی و آهنگ هیجانی", color = Color.White, fontWeight = FontWeight.SemiBold)
                    Switch(checked = settings.soundEnabled, onCheckedChange = { onUpdate(settings.copy(soundEnabled = it)) })
                }
                Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                    Text("لرزش لمسی", color = Color.White, fontWeight = FontWeight.SemiBold)
                    Switch(checked = settings.vibrateEnabled, onCheckedChange = { onUpdate(settings.copy(vibrateEnabled = it)) })
                }
                DsGameButton(
                    onClick = onClearHistory,
                    variant = GameButtonVariant.DANGER,
                    modifier = Modifier.fillMaxWidth(),
                    height = 46.dp
                ) {
                    Text("پاک کردن تاریخچه بازی‌ها", fontWeight = FontWeight.ExtraBold)
                }
            }
        }

        // Notifications
        DsJewelFrame(
            modifier = Modifier.fillMaxWidth(),
            tone = JewelFrameTone.GOLD
        ) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text("نوتیفیکیشن فعال (WorkManager)", fontWeight = FontWeight.ExtraBold, color = GameColors.GoldBright)
                Text(
                    if (hasNotifPerm) "مجوز اعلان روی گوشی فعال است." else "برای دریافت کلمه روزانه و یادآور دورهمی مجوز دهید.",
                    style = MaterialTheme.typography.bodySmall,
                    color = Color(0xFFE9D5FF)
                )
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    DsGameButton(
                        onClick = {
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && !hasNotifPerm) {
                                permLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                            } else {
                                NotificationHelper.scheduleDailyReminder(context, true)
                                onUpdate(settings.copy(notifications = settings.notifications.copy(enabled = true)))
                            }
                        },
                        variant = GameButtonVariant.PRIMARY_GOLD,
                        modifier = Modifier.weight(1f),
                        height = 46.dp
                    ) {
                        Text("فعال‌سازی", fontWeight = FontWeight.ExtraBold)
                    }
                    DsGameButton(
                        onClick = {
                            NotificationHelper.showNotification(
                                context,
                                "وقت دورهمی پانتوم دور است!",
                                "امشب پانتومیم یا دُور ۱۰ نفره بازی کنید.",
                                3001
                            )
                        },
                        variant = GameButtonVariant.SECONDARY_BLUE,
                        modifier = Modifier.weight(1f),
                        height = 46.dp
                    ) {
                        Text("ارسال تست", fontWeight = FontWeight.ExtraBold)
                    }
                }
            }
        }

        // Banner Ads Config
        DsJewelFrame(
            modifier = Modifier.fillMaxWidth(),
            tone = JewelFrameTone.BLUE
        ) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                    Text("تبلیغات بنری رایگان", fontWeight = FontWeight.ExtraBold, color = GameColors.GoldBright)
                    Switch(
                        checked = settings.ads.bannersEnabled,
                        onCheckedChange = { onUpdate(settings.copy(ads = settings.ads.copy(bannersEnabled = it))) }
                    )
                }
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    AdNetworkId.entries.forEach { net ->
                        DsGameButton(
                            onClick = { onUpdate(settings.copy(ads = settings.ads.copy(activeNetwork = net.name))) },
                            variant = if (activeNet == net) GameButtonVariant.PRIMARY_GOLD else GameButtonVariant.GLASS,
                            height = 38.dp,
                            lipHeight = 3.dp,
                            cornerRadius = 12.dp
                        ) {
                            Text(net.titleFa, fontWeight = FontWeight.ExtraBold, fontSize = 12.sp)
                        }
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
                    colors = fieldColors,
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
                    colors = fieldColors,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp)
                )
                BannerAdSlot(settings.ads, "settings_preview")
            }
        }
    }
}
