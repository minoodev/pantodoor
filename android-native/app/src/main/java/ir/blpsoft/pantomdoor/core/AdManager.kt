package ir.blpsoft.pantomdoor.core

import android.content.Context
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import ir.blpsoft.pantomdoor.data.AdNetworkId
import ir.blpsoft.pantomdoor.data.AdSettings

/**
 * Pluggable Banner Ad Manager for ir.blpsoft.pantomdoor
 *
 * Ready for:
 * - Tapsell Plus (CafeBazaar / Myket)
 * - Adivery (Mediation)
 * - Google AdMob (Google Play)
 */
object AdManager {
    fun init(context: Context, settings: AdSettings) {
        // Uncomment matching SDK call after adding dependency in app/build.gradle.kts:
        //
        // when (AdNetworkId.valueOf(settings.activeNetwork)) {
        //   AdNetworkId.TAPSELL -> TapsellPlus.initialize(context, appId, ...)
        //   AdNetworkId.ADIVERY -> Adivery.configure(application, appId)
        //   AdNetworkId.ADMOB   -> MobileAds.initialize(context) {}
        // }
    }
}

@Composable
fun BannerAdSlot(
    adSettings: AdSettings,
    placement: String,
    modifier: Modifier = Modifier,
    onConfigureClick: (() -> Unit)? = null
) {
    if (!adSettings.bannersEnabled) return

    val network = runCatching { AdNetworkId.valueOf(adSettings.activeNetwork) }
        .getOrDefault(AdNetworkId.TAPSELL)
    val unitId = adSettings.unitIds[network.name].orEmpty()

    Surface(
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = 52.dp),
        shape = RoundedCornerShape(14.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(
                text = if (unitId.isBlank() || adSettings.testMode) {
                    "جایگاه بنر تبلیغاتی · ${network.titleFa} ($placement)"
                } else {
                    "بنر فعال ${network.titleFa}"
                },
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.weight(1f)
            )
            if (onConfigureClick != null) {
                TextButton(onClick = onConfigureClick) {
                    Text(
                        text = "تنظیم تبلیغ",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }
    }
}
