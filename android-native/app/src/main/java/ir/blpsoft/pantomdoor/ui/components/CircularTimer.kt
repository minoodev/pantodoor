package ir.blpsoft.pantomdoor.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.size
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.data.Categories
import ir.blpsoft.pantomdoor.ui.theme.CrimsonFoul

@Composable
fun CircularTimer(
    remainingSec: Int,
    totalSec: Int,
    accentColor: Color,
    size: Dp = 136.dp
) {
    val safeTotal = totalSec.coerceAtLeast(1)
    val targetProgress = (remainingSec.toFloat() / safeTotal).coerceIn(0f, 1f)
    val progress by animateFloatAsState(
        targetValue = targetProgress,
        animationSpec = tween(durationMillis = 260),
        label = "timer_progress"
    )
    val isUrgent = remainingSec <= 10
    val ringColor = if (isUrgent) CrimsonFoul else accentColor
    val trackColor = MaterialTheme.colorScheme.outlineVariant

    Box(modifier = Modifier.size(size), contentAlignment = Alignment.Center) {
        Canvas(modifier = Modifier.size(size)) {
            val stroke = Stroke(width = 10.dp.toPx(), cap = StrokeCap.Round)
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
                text = Categories.toPersianDigits(remainingSec),
                fontSize = 36.sp,
                fontWeight = FontWeight.ExtraBold,
                color = if (isUrgent) CrimsonFoul else MaterialTheme.colorScheme.onSurface
            )
            Text(
                text = when {
                    remainingSec == 0 -> "پایان زمان"
                    isUrgent -> "عجله کن!"
                    else -> "ثانیه"
                },
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}
