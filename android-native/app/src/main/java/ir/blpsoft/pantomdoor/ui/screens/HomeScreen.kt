package ir.blpsoft.pantomdoor.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.R
import ir.blpsoft.pantomdoor.core.BannerAdSlot
import ir.blpsoft.pantomdoor.data.AdSettings
import ir.blpsoft.pantomdoor.data.GameHistoryRecord
import ir.blpsoft.pantomdoor.designsystem.buttons.GameButtonVariant
import ir.blpsoft.pantomdoor.designsystem.components.DsIconBadgeButton
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors

/**
 * Clean first page per user request:
 * ONLY the exact launcher icon artwork, crystal "شروع بازی" button,
 * and ONE compact ad banner underneath. (NO leaderboard!)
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
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 14.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Spacer(modifier = Modifier.weight(0.5f))

        // Faceted outer gold crystal frame
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(24.dp))
                .background(
                    Brush.linearGradient(
                        listOf(Color(0xFFFFF2A6), Color(0xFFEAB308), Color(0xFF9A5B06), Color(0xFFFACC15))
                    )
                )
                .padding(3.dp)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(21.dp))
                    .background(
                        Brush.verticalGradient(
                            listOf(Color(0xFF351870), Color(0xFF241052), Color(0xFF1A0A3E))
                        )
                    )
                    .padding(horizontal = 20.dp, vertical = 26.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(18.dp)
            ) {
                // Exact user-provided launcher artwork
                Image(
                    painter = painterResource(id = R.drawable.app_launcher_logo),
                    contentDescription = "پانتوم دور",
                    contentScale = ContentScale.Fit,
                    modifier = Modifier
                        .size(210.dp)
                        .clip(RoundedCornerShape(36.dp))
                        .border(2.5.dp, Color(0x88FDE68A), RoundedCornerShape(36.dp))
                )

                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Text(
                        text = "دور و پانتومیم",
                        fontSize = 32.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = GameColors.GoldBright,
                        textAlign = TextAlign.Center
                    )
                    Text(
                        text = "بازی گروهی دورهمی · آفلاین",
                        fontSize = 12.5.sp,
                        fontWeight = FontWeight.Bold,
                        color = GameColors.TextSecondary,
                        textAlign = TextAlign.Center
                    )
                }

                DsIconBadgeButton(
                    text = "شروع بازی",
                    icon = Icons.Rounded.PlayArrow,
                    variant = GameButtonVariant.PRIMARY_GOLD,
                    onClick = onOpenModeSelect,
                    modifier = Modifier.fillMaxWidth(),
                    height = 58.dp,
                    fontSizeSp = 22
                )
            }
        }

        Spacer(modifier = Modifier.weight(0.5f))

        // Single compact ad banner below
        BannerAdSlot(
            adSettings = adSettings,
            placement = "home_bottom",
            onConfigureClick = onOpenSettings
        )
    }
}
