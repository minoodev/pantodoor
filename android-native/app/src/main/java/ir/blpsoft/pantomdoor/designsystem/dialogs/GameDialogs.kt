package ir.blpsoft.pantomdoor.designsystem.dialogs

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import ir.blpsoft.pantomdoor.designsystem.buttons.DsGameButton
import ir.blpsoft.pantomdoor.designsystem.buttons.GameButtonVariant
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors

/**
 * Reusable glossy dark glassmorphic game dialog matching the Design System popup sheet.
 */
@Composable
fun DsConfirmDialog(
    title: String,
    message: String,
    iconEmoji: String = "⚠️",
    confirmLabel: String = "بله، تأیید",
    dismissLabel: String = "خیر، ادامه",
    accentBorder: Color = GameColors.Gold,
    confirmVariant: GameButtonVariant = GameButtonVariant.DANGER,
    onConfirm: () -> Unit,
    onDismiss: () -> Unit
) {
    Dialog(onDismissRequest = onDismiss) {
        val shape = RoundedCornerShape(28.dp)
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(shape)
                .background(Brush.verticalGradient(listOf(Color(0xFF3A1A72), Color(0xFF140B28))))
                .border(2.5.dp, accentBorder, shape)
                .padding(22.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text(iconEmoji, fontSize = 44.sp)
            Text(
                text = title,
                color = GameColors.GoldBright,
                fontSize = 21.sp,
                fontWeight = FontWeight.ExtraBold,
                textAlign = TextAlign.Center
            )
            Text(
                text = message,
                color = Color(0xFFEDE9FE),
                fontSize = 14.sp,
                textAlign = TextAlign.Center
            )
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                DsGameButton(
                    onClick = onDismiss,
                    variant = GameButtonVariant.SECONDARY_BLUE,
                    modifier = Modifier.weight(1f),
                    height = 48.dp
                ) {
                    Text(dismissLabel, fontWeight = FontWeight.ExtraBold)
                }
                DsGameButton(
                    onClick = onConfirm,
                    variant = confirmVariant,
                    modifier = Modifier.weight(1f),
                    height = 48.dp
                ) {
                    Text(confirmLabel, fontWeight = FontWeight.ExtraBold)
                }
            }
        }
    }
}
