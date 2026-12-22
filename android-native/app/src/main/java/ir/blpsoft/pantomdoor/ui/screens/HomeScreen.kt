package ir.blpsoft.pantomdoor.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import ir.blpsoft.pantomdoor.R
import ir.blpsoft.pantomdoor.core.BannerAdSlot
import ir.blpsoft.pantomdoor.data.AdSettings
import ir.blpsoft.pantomdoor.data.GameHistoryRecord

/**
 * Clean first page using the exact user-provided high-res launcher logo
 * (ic_lunc_1a69870d.png) and winged gold "شروع بازی" button sprite (ui_btn_start.png).
 */
@Composable
fun HomeScreen(
    totalWords: Int,
    customCount: Int,
    seenCount: Int,
    history: List<GameHistoryRecord>,
    adSettings: AdSettings,
    onOpenModeSelect: () -> Unit,
    onOpenPantomime: () -> Unit,
    onOpenDowr: () -> Unit,
    onOpenWords: () -> Unit,
    onOpenSettings: () -> Unit
) {
    val interaction = remember { MutableInteractionSource() }
    val pressed by interaction.collectIsPressedAsState()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(start = 20.dp, end = 20.dp, top = 16.dp, bottom = 108.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(20.dp)
    ) {
        Spacer(modifier = Modifier.weight(0.6f))

        Image(
            painter = painterResource(id = R.drawable.app_launcher_logo),
            contentDescription = "پانتوم دور",
            contentScale = ContentScale.Fit,
            modifier = Modifier.size(252.dp)
        )

        Image(
            painter = painterResource(id = R.drawable.ui_btn_start),
            contentDescription = "شروع بازی",
            contentScale = ContentScale.Fit,
            modifier = Modifier
                .fillMaxWidth(0.92f)
                .aspectRatio(560f / 203f)
                .graphicsLayer {
                    val s = if (pressed) 0.94f else 1f
                    scaleX = s
                    scaleY = s
                }
                .clickable(
                    interactionSource = interaction,
                    indication = null,
                    onClick = onOpenModeSelect
                )
        )

        Spacer(modifier = Modifier.weight(0.6f))

        BannerAdSlot(
            adSettings = adSettings,
            placement = "home_bottom",
            onConfigureClick = onOpenSettings
        )
    }
}
