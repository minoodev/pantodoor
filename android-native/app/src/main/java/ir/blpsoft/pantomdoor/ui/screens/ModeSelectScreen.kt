package ir.blpsoft.pantomdoor.ui.screens

import androidx.activity.compose.BackHandler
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.ArrowBack
import androidx.compose.material.icons.rounded.ArrowForward
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Group
import androidx.compose.material.icons.rounded.Lightbulb
import androidx.compose.material.icons.rounded.TheaterComedy
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.designsystem.buttons.GameButtonVariant
import ir.blpsoft.pantomdoor.designsystem.components.DsIconBadgeButton
import ir.blpsoft.pantomdoor.designsystem.components.DsStageCard
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors

@Composable
fun ModeSelectScreen(
    onSelectDowr: () -> Unit,
    onSelectPantomime: () -> Unit,
    onBack: () -> Unit
) {
    var selected by remember { mutableStateOf("dowr") }
    BackHandler { onBack() }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        DsStageCard(
            topColor = Color(0xEE55219E),
            bottomColor = Color(0xF2200B45),
            borderColor = GameColors.GoldBright,
            lipColor = Color(0xFF14052B)
        ) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(50))
                        .background(Color.White.copy(alpha = 0.16f))
                        .border(1.dp, Color.White.copy(alpha = 0.35f), RoundedCornerShape(50))
                        .padding(horizontal = 12.dp, vertical = 3.dp)
                ) {
                    Text(
                        text = "مرحله ۱ از ۳ · انتخاب حالت بازی",
                        color = GameColors.GoldBright,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.ExtraBold
                    )
                }
                Text(
                    text = "کدام بازی را شروع کنیم؟",
                    fontSize = 24.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = Color.White,
                    textAlign = TextAlign.Center
                )
                Text(
                    text = "یکی از دو حالت را انتخاب کنید تا به تنظیم تیم‌ها بروید.",
                    fontSize = 12.sp,
                    color = Color(0xFFEDE9FE),
                    textAlign = TextAlign.Center
                )
            }
        }

        ModeOptionCard(
            title = "بازی دُور",
            subtitle = "میز گرد سه‌بعدی با تایمر یکسره و آهنگ هیجانی! توضیح بده تا یارت حدس بزند.",
            badge = "۴، ۶، ۸ یا ۱۰ نفر (تیم‌های دونفره)",
            icon = Icons.Rounded.Lightbulb,
            accentColors = listOf(Color(0xFFFFE875), Color(0xFFF59E0B), Color(0xFFB45309)),
            cardTop = Color(0xEE8E4400),
            cardBottom = Color(0xF23D1B00),
            borderColor = GameColors.GoldBright,
            selected = selected == "dowr",
            onClick = { selected = "dowr" }
        )

        ModeOptionCard(
            title = "بازی پانتومیم",
            subtitle = "ادابازی حرفه‌ای فقط با حرکت دست و صورت؛ خطا فقط امتیاز کم می‌کند و بازی ادامه دارد.",
            badge = "۲ تا ۵ تیم دلخواه (۲-۲، ۵-۵ و بیشتر)",
            icon = Icons.Rounded.TheaterComedy,
            accentColors = listOf(Color(0xFFD8B4FE), Color(0xFF8B35FF), Color(0xFF4C1D95)),
            cardTop = Color(0xEE5B21B6),
            cardBottom = Color(0xF2240A4E),
            borderColor = Color(0xFFC084FC),
            selected = selected == "pantomime",
            onClick = { selected = "pantomime" }
        )

        Spacer(modifier = Modifier.weight(1f))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            DsIconBadgeButton(
                text = "قبلی",
                icon = Icons.Rounded.ArrowForward,
                variant = GameButtonVariant.SECONDARY_BLUE,
                onClick = onBack,
                modifier = Modifier.weight(1f),
                height = 54.dp,
                fontSizeSp = 17
            )
            DsIconBadgeButton(
                text = "تأیید",
                icon = Icons.Rounded.ArrowBack,
                variant = GameButtonVariant.SUCCESS,
                onClick = { if (selected == "dowr") onSelectDowr() else onSelectPantomime() },
                modifier = Modifier.weight(1f),
                height = 54.dp,
                fontSizeSp = 17
            )
        }
    }
}

@Composable
private fun ModeOptionCard(
    title: String,
    subtitle: String,
    badge: String,
    icon: ImageVector,
    accentColors: List<Color>,
    cardTop: Color,
    cardBottom: Color,
    borderColor: Color,
    selected: Boolean,
    onClick: () -> Unit
) {
    val shape = RoundedCornerShape(26.dp)
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .alpha(if (selected) 1f else 0.8f)
            .clip(shape)
            .background(Brush.verticalGradient(listOf(cardTop, cardBottom)))
            .border(
                width = if (selected) 3.dp else 1.5.dp,
                color = if (selected) borderColor else Color(0x55A78BFA),
                shape = shape
            )
            .clickable(onClick = onClick)
            .padding(20.dp)
    ) {
        if (selected) {
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .size(28.dp)
                    .clip(CircleShape)
                    .background(GameColors.Success)
                    .border(2.dp, Color.White, CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    Icons.Rounded.Check,
                    contentDescription = null,
                    tint = Color.White,
                    modifier = Modifier.size(18.dp)
                )
            }
        }

        Column(
            modifier = Modifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(72.dp)
                    .clip(RoundedCornerShape(22.dp))
                    .background(Brush.radialGradient(accentColors))
                    .border(2.dp, Color.White.copy(alpha = 0.85f), RoundedCornerShape(22.dp)),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = Color.White,
                    modifier = Modifier.size(38.dp)
                )
            }
            Text(
                text = title,
                fontSize = 24.sp,
                fontWeight = FontWeight.ExtraBold,
                color = Color.White
            )
            Text(
                text = subtitle,
                fontSize = 12.5.sp,
                color = Color(0xFFF3E8FF),
                textAlign = TextAlign.Center,
                fontWeight = FontWeight.Medium
            )
            Row(
                modifier = Modifier
                    .clip(RoundedCornerShape(14.dp))
                    .background(Color.Black.copy(alpha = 0.28f))
                    .border(1.dp, Color.White.copy(alpha = 0.25f), RoundedCornerShape(14.dp))
                    .padding(horizontal = 12.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.Group,
                    contentDescription = null,
                    tint = GameColors.GoldBright,
                    modifier = Modifier.size(16.dp)
                )
                Text(
                    text = badge,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = Color(0xFFFFF7B2)
                )
            }
        }
    }
}
