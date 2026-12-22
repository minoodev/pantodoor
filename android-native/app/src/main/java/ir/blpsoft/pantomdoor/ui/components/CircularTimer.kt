package ir.blpsoft.pantomdoor.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.data.Categories
import ir.blpsoft.pantomdoor.ui.theme.CrimsonFoul
import ir.blpsoft.pantomdoor.ui.theme.SunnyYellow

@Composable
fun CircularTimer(
    remainingSec: Int,
    totalSec: Int,
    accentColor: Color = SunnyYellow,
    size: Dp = 132.dp,
    countUp: Boolean = false
) {
    val safeTotal = totalSec.coerceAtLeast(1)
    val targetProgress = if (countUp) {
        val mod = remainingSec % safeTotal
        if (remainingSec > 0 && mod == 0) 1f else (mod.toFloat() / safeTotal).coerceIn(0f, 1f)
    } else {
        (remainingSec.toFloat() / safeTotal).coerceIn(0f, 1f)
    }
    val progress by animateFloatAsState(
        targetValue = targetProgress,
        animationSpec = tween(durationMillis = 240),
        label = "timer_progress"
    )
    val isUrgent = !countUp && remainingSec <= 10
    val ringColor = if (isUrgent) CrimsonFoul else accentColor
    val trackColor = Color(0x448B5CF6)

    Box(
        modifier = Modifier
            .size(size)
            .clip(CircleShape)
            .background(
                Brush.verticalGradient(listOf(Color(0xFF2A1463), Color(0xFF140836)))
            )
            .border(
                width = 2.dp,
                color = if (isUrgent) CrimsonFoul else SunnyYellow.copy(alpha = 0.6f),
                shape = CircleShape
            ),
        contentAlignment = Alignment.Center
    ) {
        Canvas(modifier = Modifier.size(size - 8.dp)) {
            val stroke = Stroke(width = 11.dp.toPx(), cap = StrokeCap.Round)
            drawArc(
                color = trackColor,
                startAngle = -90f,
                sweepAngle = 360f,
                useCenter = false,
                style = stroke
            )
            drawArc(
                color = ringColor,
                startAngle = -90f,
                sweepAngle = 360f * progress,
                useCenter = false,
                style = stroke
            )
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                text = if (!countUp && remainingSec >= 60) {
                    val m = remainingSec / 60
                    val s = (remainingSec % 60).toString().padStart(2, '0')
                    "${Categories.toPersianDigits(m)}:${Categories.toPersianDigits(s)}"
                } else {
                    Categories.toPersianDigits(remainingSec)
                },
                fontSize = if (!countUp && remainingSec >= 60) 28.sp else 34.sp,
                fontWeight = FontWeight.ExtraBold,
                color = if (isUrgent) Color(0xFFFF8FA3) else SunnyYellow
            )
            Text(
                text = when {
                    countUp -> "ثانیه گذشته"
                    remainingSec == 0 -> "پایان زمان"
                    isUrgent -> "خطر!"
                    else -> "زمان"
                },
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFFE5DBFF)
            )
        }
    }
}
