package ir.blpsoft.pantomdoor.designsystem.dialogs

import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import ir.blpsoft.pantomdoor.R
import ir.blpsoft.pantomdoor.designsystem.buttons.GameButtonVariant
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors

/**
 * Exact transparent exit confirmation dialog using user's sliced ui_dlg_confirm.png (460x247)
 * with transparent hit zones over left green "بله" and right red "خیر".
 */
@Composable
fun DsConfirmDialog(
    title: String,
    message: String,
    iconEmoji: String = "⚠️",
    confirmLabel: String = "بله",
    dismissLabel: String = "خیر",
    accentBorder: Color = GameColors.Gold,
    confirmVariant: GameButtonVariant = GameButtonVariant.DANGER,
    onConfirm: () -> Unit,
    onDismiss: () -> Unit
) {
    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 24.dp),
                contentAlignment = Alignment.Center
            ) {
                BoxWithConstraints(
                    modifier = Modifier
                        .fillMaxWidth()
                        .widthIn(max = 360.dp)
                        .aspectRatio(460f / 247f)
                ) {
                    val w = maxWidth
                    val h = maxHeight

                    Image(
                        painter = painterResource(id = R.drawable.ui_dlg_confirm),
                        contentDescription = title,
                        contentScale = ContentScale.Fit,
                        modifier = Modifier.fillMaxSize()
                    )

                    // Left green "بله" button hit zone
                    Box(
                        modifier = Modifier
                            .offset(x = w * 0.09f, y = h * 0.50f)
                            .width(w * 0.39f)
                            .height(h * 0.36f)
                            .clickable(
                                interactionSource = remember { MutableInteractionSource() },
                                indication = null,
                                onClick = onConfirm
                            )
                    )

                    // Right red "خیر" button hit zone
                    Box(
                        modifier = Modifier
                            .offset(x = w * 0.52f, y = h * 0.50f)
                            .width(w * 0.39f)
                            .height(h * 0.36f)
                            .clickable(
                                interactionSource = remember { MutableInteractionSource() },
                                indication = null,
                                onClick = onDismiss
                            )
                    )
                }
            }
        }
    }
}
