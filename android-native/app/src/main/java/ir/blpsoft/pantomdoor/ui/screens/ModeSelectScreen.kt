package ir.blpsoft.pantomdoor.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.ArrowForward
import androidx.compose.material.icons.rounded.HelpOutline
import androidx.compose.material.icons.rounded.Logout
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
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
import ir.blpsoft.pantomdoor.designsystem.buttons.DsGameButton
import ir.blpsoft.pantomdoor.designsystem.buttons.GameButtonVariant
import ir.blpsoft.pantomdoor.designsystem.components.DsIconBadgeButton
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors

/**
 * Exact left panel of reference image_2ca7dfb0.png:
 * Side-by-side sapphire "بازی دور" (round table crest) & amethyst "بازی پانتومیم" (masks crest).
 */
@Composable
fun ModeSelectScreen(
    onSelectDowr: () -> Unit,
    onSelectPantomime: () -> Unit,
    onBack: () -> Unit,
    onOpenSettings: () -> Unit = onBack
) {
    var showHelp by remember { mutableStateOf(false) }
    BackHandler { onBack() }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(22.dp))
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
                    .clip(RoundedCornerShape(19.dp))
                    .background(Brush.verticalGradient(listOf(Color(0xFF351870), Color(0xFF1A0A3E))))
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                Box(
                    modifier = Modifier
                        .align(Alignment.CenterHorizontally)
                        .clip(RoundedCornerShape(12.dp))
                        .background(Brush.verticalGradient(listOf(Color(0xFF4C228F), Color(0xFF261052))))
                        .border(2.dp, GameColors.GoldBorder, RoundedCornerShape(12.dp))
                        .padding(horizontal = 20.dp, vertical = 6.dp)
                ) {
                    Text(
                        text = "حالت بازی را انتخاب کنید",
                        color = Color(0xFFFFF3B0),
                        fontSize = 15.sp,
                        fontWeight = FontWeight.ExtraBold
                    )
                }

                // Side-by-side faceted gemstone cards
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    // بازی دور (Royal Sapphire + Round Table Crest)
                    ModeGemCard(
                        title = "بازی دور",
                        subtitle = "چالش حدس کلمه و سرعت عمل روی میز گرد",
                        ctaLabel = "شروع بازی دور",
                        drawableRes = R.drawable.badge_dor_table,
                        topColor = Color(0xFF1E5EC9),
                        bottomColor = Color(0xFF0F2764),
                        borderColor = Color(0xFF7DD3FC),
                        ctaVariant = GameButtonVariant.PRIMARY_GOLD,
                        onClick = onSelectDowr,
                        modifier = Modifier.weight(1f)
                    )
                    // بازی پانتومیم (Amethyst Violet + Masks Crest)
                    ModeGemCard(
                        title = "بازی پانتومیم",
                        subtitle = "مسابقه ایما و اشاره با انتخاب کارت",
                        ctaLabel = "شروع پانتومیم",
                        drawableRes = R.drawable.badge_pantomime_masks,
                        topColor = Color(0xFF7C22CE),
                        bottomColor = Color(0xFF340C62),
                        borderColor = Color(0xFFE9D5FF),
                        ctaVariant = GameButtonVariant.SUCCESS,
                        onClick = onSelectPantomime,
                        modifier = Modifier.weight(1f)
                    )
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    DsIconBadgeButton(
                        text = "خروج",
                        icon = Icons.Rounded.Logout,
                        variant = GameButtonVariant.DANGER,
                        onClick = onBack,
                        modifier = Modifier.weight(1f),
                        height = 42.dp,
                        fontSizeSp = 12
                    )
                    DsIconBadgeButton(
                        text = "تنظیمات",
                        icon = Icons.Rounded.Settings,
                        variant = GameButtonVariant.SECONDARY_BLUE,
                        onClick = onOpenSettings,
                        modifier = Modifier.weight(1f),
                        height = 42.dp,
                        fontSizeSp = 12
                    )
                    DsIconBadgeButton(
                        text = "راهنما",
                        icon = Icons.Rounded.HelpOutline,
                        variant = GameButtonVariant.PURPLE,
                        onClick = { showHelp = !showHelp },
                        modifier = Modifier.weight(1f),
                        height = 42.dp,
                        fontSizeSp = 12
                    )
                }

                if (showHelp) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(14.dp))
                            .background(Color(0xFF1A0A3E))
                            .border(1.5.dp, GameColors.GoldBorder, RoundedCornerShape(14.dp))
                            .padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Text(
                            text = "• بازی دور: تیم‌های دونفره دور میز گرد سه‌بعدی با آهنگ هیجانی و امتیاز سرعتی.",
                            color = Color.White,
                            fontSize = 11.5.sp,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = "• پانتومیم: تیم‌های دلخواه با نمایش همه کارت‌های انتخابی و سه سطح ۲، ۴ و ۶ امتیازی.",
                            color = Color(0xFFA7F3D0),
                            fontSize = 11.5.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }

                DsGameButton(
                    onClick = onBack,
                    variant = GameButtonVariant.GLASS,
                    height = 42.dp,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    androidx.compose.material3.Icon(
                        Icons.Rounded.ArrowForward,
                        contentDescription = null,
                        modifier = Modifier.size(16.dp)
                    )
                    Text("بازگشت به صفحه اصلی", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                }
            }
        }
        Spacer(modifier = Modifier.weight(1f))
    }
}

@Composable
private fun ModeGemCard(
    title: String,
    subtitle: String,
    ctaLabel: String,
    drawableRes: Int,
    topColor: Color,
    bottomColor: Color,
    borderColor: Color,
    ctaVariant: GameButtonVariant,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val shape = RoundedCornerShape(18.dp)
    Column(
        modifier = modifier
            .clip(shape)
            .background(Brush.verticalGradient(listOf(topColor, bottomColor)))
            .border(2.2.dp, borderColor, shape)
            .clickable(onClick = onClick)
            .padding(10.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Image(
            painter = painterResource(id = drawableRes),
            contentDescription = title,
            contentScale = ContentScale.Fit,
            modifier = Modifier.size(84.dp)
        )
        Text(
            text = title,
            fontSize = 17.sp,
            fontWeight = FontWeight.ExtraBold,
            color = Color.White,
            textAlign = TextAlign.Center
        )
        Text(
            text = subtitle,
            fontSize = 10.5.sp,
            fontWeight = FontWeight.Bold,
            color = Color(0xFFF3E8FF),
            textAlign = TextAlign.Center,
            lineHeight = 15.sp,
            minLines = 2
        )
        DsGameButton(
            onClick = onClick,
            variant = ctaVariant,
            height = 38.dp,
            lipHeight = 3.dp,
            cornerRadius = 12.dp,
            modifier = Modifier.fillMaxWidth()
        ) {
            androidx.compose.material3.Icon(
                Icons.Rounded.PlayArrow,
                contentDescription = null,
                modifier = Modifier.size(16.dp)
            )
            Text(ctaLabel, fontSize = 11.5.sp, fontWeight = FontWeight.ExtraBold, maxLines = 1)
        }
    }
}
