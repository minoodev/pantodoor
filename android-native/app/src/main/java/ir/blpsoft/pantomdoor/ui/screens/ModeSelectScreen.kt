package ir.blpsoft.pantomdoor.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.PlatformTextStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.R
import ir.blpsoft.pantomdoor.designsystem.components.DsJewelFrame
import ir.blpsoft.pantomdoor.designsystem.components.JewelFrameTone
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors

/**
 * Exact blank frame from user-provided backgrounds_6b63cfb7.jpeg (left panel)
 * with pixel-aligned interactive overlays for بازی دور, بازی پانتومیم,
 * راهنما, تنظیمات, and خروج.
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
            .padding(start = 14.dp, end = 14.dp, top = 10.dp, bottom = 108.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
            BoxWithConstraints(
                modifier = Modifier
                    .fillMaxWidth()
                    .aspectRatio(708f / 1308f)
                    .clip(RoundedCornerShape(20.dp))
            ) {
                val w = maxWidth
                val h = maxHeight

                Image(
                    painter = painterResource(id = R.drawable.bg_mode_select_frame),
                    contentDescription = "انتخاب حالت بازی",
                    contentScale = ContentScale.FillBounds,
                    modifier = Modifier.fillMaxSize()
                )

                // Upper plaque title: "دور و" crafted in exact chunky 3D metallic beveled gold matching "پانتومیم"
                val density = LocalDensity.current
                val titleFontSize = with(density) { (w * 0.145f).toSp() }
                val outerStrokePx = with(density) { (w * 0.022f).toPx() }
                val midStrokePx = with(density) { (w * 0.015f).toPx() }
                val rimStrokePx = with(density) { (w * 0.0065f).toPx() }
                Box(
                    modifier = Modifier
                        .offset(x = w * 0.16f, y = h * 0.130f)
                        .width(w * 0.68f)
                        .height(h * 0.105f),
                    contentAlignment = Alignment.Center
                ) {
                    val baseTitleStyle = TextStyle(
                        fontSize = titleFontSize,
                        fontWeight = FontWeight.Black,
                        platformStyle = PlatformTextStyle(includeFontPadding = false)
                    )
                    // Deep purple 3D outer shadow extrusion
                    Text(
                        text = "دور و",
                        style = baseTitleStyle.copy(
                            color = Color(0xFF230847),
                            drawStyle = Stroke(width = outerStrokePx, join = StrokeJoin.Round)
                        ),
                        maxLines = 1,
                        modifier = Modifier.offset(y = w * 0.010f)
                    )
                    // Mid violet-bronze 3D bevel extrusion
                    Text(
                        text = "دور و",
                        style = baseTitleStyle.copy(
                            color = Color(0xFF3B125E),
                            drawStyle = Stroke(width = midStrokePx, join = StrokeJoin.Round)
                        ),
                        maxLines = 1,
                        modifier = Modifier.offset(y = w * 0.005f)
                    )
                    // Crisp dark bronze rim outline directly around gold face
                    Text(
                        text = "دور و",
                        style = baseTitleStyle.copy(
                            color = Color(0xFF5A2204),
                            drawStyle = Stroke(width = rimStrokePx, join = StrokeJoin.Round)
                        ),
                        maxLines = 1
                    )
                    // Lush metallic 3D gold gradient face
                    Text(
                        text = "دور و",
                        style = baseTitleStyle.copy(
                            brush = Brush.verticalGradient(
                                listOf(
                                    Color(0xFFFFFDE8),
                                    Color(0xFFFFE668),
                                    Color(0xFFF5B427),
                                    Color(0xFFDF8B12),
                                    Color(0xFFB86206)
                                )
                            )
                        ),
                        maxLines = 1
                    )
                }

                // Subtitle ribbon: exact pixel-measured y=37.0%..40.4%
                Box(
                    modifier = Modifier
                        .offset(x = w * 0.24f, y = h * 0.369f)
                        .width(w * 0.52f)
                        .height(h * 0.036f),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "حالت بازی را انتخاب کنید",
                        color = Color(0xFFFFF3B0),
                        fontSize = 13.5.sp,
                        fontWeight = FontWeight.ExtraBold,
                        maxLines = 1
                    )
                }

                // Left Card: بازی دور (Royal Sapphire, y=45%..81%)
                Box(
                    modifier = Modifier
                        .offset(x = w * 0.072f, y = h * 0.45f)
                        .width(w * 0.412f)
                        .height(h * 0.36f)
                        .clickable(onClick = onSelectDowr)
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(h * 0.27f)
                            .padding(top = 12.dp, start = 6.dp, end = 6.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(3.dp, Alignment.CenterVertically)
                    ) {
                        Image(
                            painter = painterResource(id = R.drawable.badge_dor_table),
                            contentDescription = "بازی دور",
                            contentScale = ContentScale.Fit,
                            modifier = Modifier.size(w * 0.245f)
                        )
                        Text(
                            text = "بازی دور",
                            color = Color.White,
                            fontSize = 17.sp,
                            fontWeight = FontWeight.ExtraBold,
                            textAlign = TextAlign.Center
                        )
                        Text(
                            text = "چالش حدس کلمه و سرعت عمل",
                            color = Color(0xFFE0F2FE),
                            fontSize = 9.5.sp,
                            fontWeight = FontWeight.Bold,
                            textAlign = TextAlign.Center,
                            lineHeight = 12.sp
                        )
                    }
                    // Gold inner button center: exact pixel y = (0.734-0.450)*h = 0.284*h, height = 0.042*h
                    Box(
                        modifier = Modifier
                            .offset(x = w * 0.041f, y = h * 0.281f)
                            .width(w * 0.330f)
                            .height(h * 0.044f),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = "شروع بازی دور",
                            color = Color(0xFF2B0F00),
                            fontSize = 12.5.sp,
                            fontWeight = FontWeight.ExtraBold,
                            maxLines = 1
                        )
                    }
                }

                // Right Card: بازی پانتومیم (Amethyst Violet, y=45%..81%)
                Box(
                    modifier = Modifier
                        .offset(x = w * 0.516f, y = h * 0.45f)
                        .width(w * 0.412f)
                        .height(h * 0.36f)
                        .clickable(onClick = onSelectPantomime)
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(h * 0.27f)
                            .padding(top = 12.dp, start = 6.dp, end = 6.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(3.dp, Alignment.CenterVertically)
                    ) {
                        Image(
                            painter = painterResource(id = R.drawable.badge_pantomime_masks),
                            contentDescription = "بازی پانتومیم",
                            contentScale = ContentScale.Fit,
                            modifier = Modifier.size(w * 0.235f)
                        )
                        Text(
                            text = "بازی پانتومیم",
                            color = Color.White,
                            fontSize = 17.sp,
                            fontWeight = FontWeight.ExtraBold,
                            textAlign = TextAlign.Center
                        )
                        Text(
                            text = "مسابقه ایما و اشاره با کارت",
                            color = Color(0xFFF3E8FF),
                            fontSize = 9.5.sp,
                            fontWeight = FontWeight.Bold,
                            textAlign = TextAlign.Center,
                            lineHeight = 12.sp
                        )
                    }
                    Box(
                        modifier = Modifier
                            .offset(x = w * 0.041f, y = h * 0.281f)
                            .width(w * 0.330f)
                            .height(h * 0.044f),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = "شروع پانتومیم",
                            color = Color(0xFF2B0F00),
                            fontSize = 12.5.sp,
                            fontWeight = FontWeight.ExtraBold,
                            maxLines = 1
                        )
                    }
                }

                // Bottom 3 exact pill buttons (y=89.6%..94.0%)
                Box(
                    modifier = Modifier
                        .offset(x = w * 0.072f, y = h * 0.896f)
                        .width(w * 0.255f)
                        .height(h * 0.044f)
                        .clickable { showHelp = !showHelp },
                    contentAlignment = Alignment.Center
                ) {
                    Text("راهنما", color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.ExtraBold)
                }
                Box(
                    modifier = Modifier
                        .offset(x = w * 0.372f, y = h * 0.896f)
                        .width(w * 0.256f)
                        .height(h * 0.044f)
                        .clickable(onClick = onOpenSettings),
                    contentAlignment = Alignment.Center
                ) {
                    Text("تنظیمات", color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.ExtraBold)
                }
                Box(
                    modifier = Modifier
                        .offset(x = w * 0.673f, y = h * 0.896f)
                        .width(w * 0.255f)
                        .height(h * 0.044f)
                        .clickable(onClick = onBack),
                    contentAlignment = Alignment.Center
                ) {
                    Text("خروج", color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.ExtraBold)
                }
            }
        }

        if (showHelp) {
            DsJewelFrame(
                modifier = Modifier.fillMaxWidth(),
                tone = JewelFrameTone.PURPLE
            ) {
                Column(
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Text(
                        text = "• بازی دور: تیم‌های دونفره دور میز گرد سه‌بعدی با آهنگ هیجانی و امتیاز سرعتی.",
                        color = Color.White,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = "• پانتومیم: هر نوبت همه کارت‌های انتخابی با امتیازهای ۲، ۴ و ۶ نمایش داده می‌شوند (حداکثر ۱ تعویض کلمه با ۱- امتیاز).",
                        color = Color(0xFFA7F3D0),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }
    }
}
