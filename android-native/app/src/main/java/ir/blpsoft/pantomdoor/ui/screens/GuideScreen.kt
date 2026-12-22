package ir.blpsoft.pantomdoor.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Groups
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.OpenInNew
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material.icons.rounded.Bolt
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.PlatformTextStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ir.blpsoft.pantomdoor.R
import ir.blpsoft.pantomdoor.designsystem.buttons.DsGameButton
import ir.blpsoft.pantomdoor.designsystem.buttons.GameButtonVariant
import ir.blpsoft.pantomdoor.designsystem.components.DsJewelFrame
import ir.blpsoft.pantomdoor.designsystem.components.JewelFrameTone
import ir.blpsoft.pantomdoor.designsystem.theme.GameColors

private data class GuideStep(
    val icon: ImageVector,
    val tint: Color,
    val title: String,
    val body: String
)

private const val PKG_NAME = "ir.blpsoft.pantomdoor"

@Composable
fun GuideScreen(
    onOpenPantomime: () -> Unit,
    onOpenDowr: () -> Unit
) {
    val context = LocalContext.current
    var selectedTab by remember { mutableIntStateOf(0) } // 0 = Pantomime, 1 = Dowr

    fun openStore(appUri: String, webUrl: String) {
        val openedApp = runCatching {
            context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(appUri)).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            })
        }.isSuccess
        if (!openedApp) {
            runCatching {
                context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(webUrl)).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                })
            }
        }
    }

    val pantomimeSteps = remember {
        listOf(
            GuideStep(
                Icons.Rounded.Groups, Color(0xFFFFE047),
                "۱. تیم‌بندی و انتخاب موضوع",
                "۲ تا ۶ تیم بسازید، موضوعات دلخواه را تیک بزنید و زمان هر نوبت را مشخص کنید."
            ),
            GuideStep(
                Icons.Rounded.AutoAwesome, Color(0xFF4CF59F),
                "۲. انتخاب کارت و امتیاز (۲ / ۴ / ۶)",
                "در حالت ۳ کارتی، مجری بین کلمه آسان (۲)، متوسط (۴) یا سخت (۶) امتیاز انتخاب می‌کند."
            ),
            GuideStep(
                Icons.Rounded.Timer, Color(0xFF67E8F9),
                "۳. اجرا بدون حرف و صدا",
                "فقط با حرکت دست، صورت و بدن کلمه را برسانید؛ صحبت کردن یا اشاره به اشیای واقعی خطاست."
            ),
            GuideStep(
                Icons.Rounded.Warning, Color(0xFFFF8FA3),
                "۴. خطا، تعویض و درست",
                "با حدس درست «صحیح» بزنید، برای رد کردن از «تعویض» و در صورت تخلف از «خطا» استفاده کنید."
            ),
            GuideStep(
                Icons.Rounded.Bolt, Color(0xFFC084FC),
                "۵. دور سرعت (پشت‌سرهم)",
                "با روشن بودن دور سرعت، بعد از هر حدس درست بلافاصله کلمه بعدی نمایش داده می‌شود."
            ),
            GuideStep(
                Icons.Rounded.CheckCircle, Color(0xFFFFE047),
                "۶. جدول نهایی و قهرمان",
                "پس از پایان دورها، مجموع امتیازها در جدول نهایی کریستالی ثبت و تیم برنده معرفی می‌شود."
            )
        )
    }

    val dowrSteps = remember {
        listOf(
            GuideStep(
                Icons.Rounded.Groups, Color(0xFFFFE047),
                "۱. چیدمان روبه‌رو دور میز گرد",
                "۲ تا ۵ تیم دونفره بسازید؛ اعضای هر تیم روبه‌روی هم می‌نشینند تا نوبت‌ها روی میز مشخص باشد."
            ),
            GuideStep(
                Icons.Rounded.MusicNote, Color(0xFF4CF59F),
                "۲. تایمر یکسره با آهنگ هیجانی",
                "زمان کل بازی یکسره کم می‌شود و متوقف نمی‌شود؛ نزدیک پایان، ریتم آهنگ تندتر می‌شود."
            ),
            GuideStep(
                Icons.Rounded.CheckCircle, Color(0xFF4CF59F),
                "۳. دکمه «صحیح» و پاس خودکار",
                "به‌محض اینکه هم‌تیمی کلمه را گفت، «صحیح» را بزنید و سریع گوشی را به نفر بعدی بدهید."
            ),
            GuideStep(
                Icons.Rounded.Bolt, Color(0xFFFFE047),
                "۴. امتیازدهی سرعتی و کلمه بعدی",
                "حدس زیر ۱۰ ثانیه امتیاز کامل (+۱۰) دارد و هر ۵ ثانیه تأخیر ۲ امتیاز کم می‌شود."
            ),
            GuideStep(
                Icons.Rounded.Shield, Color(0xFFFF8FA3),
                "۵. کلمات ممنوعه (دُور پلاس)",
                "اگر کلمات ممنوعه روشن باشد، گوینده نباید از کلمات ممنوعه در توضیح استفاده کند."
            ),
            GuideStep(
                Icons.Rounded.Warning, Color(0xFFFF8FA3),
                "۶. پایان زمان و جریمه تیم",
                "وقتی تایمر به صفر برسد، گوشی دست هر تیمی که باشد جریمه (-۲ / -۵ / -۱۰) می‌گیرد!"
            )
        )
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(start = 14.dp, end = 14.dp, top = 14.dp, bottom = 114.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Header Banner
        DsJewelFrame(modifier = Modifier.fillMaxWidth(), tone = JewelFrameTone.GOLD) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Image(
                    painter = painterResource(id = R.drawable.nav_ico_guide_gold),
                    contentDescription = "آموزش",
                    contentScale = ContentScale.Fit,
                    modifier = Modifier.size(56.dp)
                )
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(
                        text = "آموزش و قوانین بازی",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = GameColors.GoldBright,
                        style = TextStyle(platformStyle = PlatformTextStyle(includeFontPadding = false))
                    )
                    Text(
                        text = "راهنمای کامل پانتومیم و بازی دُور",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFFE9D5FF),
                        style = TextStyle(platformStyle = PlatformTextStyle(includeFontPadding = false))
                    )
                }
            }
        }

        // Crystal Tab Switcher
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            DsGameButton(
                onClick = { selectedTab = 0 },
                variant = if (selectedTab == 0) GameButtonVariant.PRIMARY_GOLD else GameButtonVariant.GLASS,
                modifier = Modifier.weight(1f),
                height = 54.dp,
                contentPadding = PaddingValues(horizontal = 8.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Image(
                        painter = painterResource(id = R.drawable.badge_pantomime_masks),
                        contentDescription = null,
                        contentScale = ContentScale.Fit,
                        modifier = Modifier.size(28.dp)
                    )
                    Text("پانتومیم", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, maxLines = 1)
                }
            }

            DsGameButton(
                onClick = { selectedTab = 1 },
                variant = if (selectedTab == 1) GameButtonVariant.PRIMARY_GOLD else GameButtonVariant.GLASS,
                modifier = Modifier.weight(1f),
                height = 54.dp,
                contentPadding = PaddingValues(horizontal = 8.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Image(
                        painter = painterResource(id = R.drawable.badge_dor_ribbon),
                        contentDescription = null,
                        contentScale = ContentScale.Fit,
                        modifier = Modifier.size(28.dp)
                    )
                    Text("بازی دُور", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, maxLines = 1)
                }
            }
        }

        // Active Tab Guide Card
        val steps = if (selectedTab == 0) pantomimeSteps else dowrSteps
        DsJewelFrame(
            modifier = Modifier.fillMaxWidth(),
            tone = if (selectedTab == 0) JewelFrameTone.PURPLE else JewelFrameTone.BLUE
        ) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(
                        imageVector = if (selectedTab == 0) Icons.Rounded.AutoAwesome else Icons.Rounded.Refresh,
                        contentDescription = null,
                        tint = GameColors.GoldBright,
                        modifier = Modifier.size(20.dp)
                    )
                    Text(
                        text = if (selectedTab == 0) "روش اجرای پانتومیم" else "روش اجرای بازی دُور (میز گرد)",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = GameColors.GoldBright
                    )
                }

                steps.forEach { step ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(14.dp))
                            .background(Color(0xB8140736))
                            .border(1.dp, Color(0x44C084FC), RoundedCornerShape(14.dp))
                            .padding(horizontal = 11.dp, vertical = 10.dp),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalAlignment = Alignment.Top
                    ) {
                        Box(
                            modifier = Modifier
                                .size(38.dp)
                                .clip(RoundedCornerShape(11.dp))
                                .background(Color(0x22FFFFFF))
                                .border(1.dp, Color(0x33FFFFFF), RoundedCornerShape(11.dp)),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = step.icon,
                                contentDescription = null,
                                tint = step.tint,
                                modifier = Modifier.size(20.dp)
                            )
                        }
                        Column(
                            modifier = Modifier.weight(1f),
                            verticalArrangement = Arrangement.spacedBy(2.dp)
                        ) {
                            Text(
                                text = step.title,
                                color = Color.White,
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 13.sp,
                                style = TextStyle(platformStyle = PlatformTextStyle(includeFontPadding = false))
                            )
                            Text(
                                text = step.body,
                                color = Color(0xFFE9D5FF),
                                fontWeight = FontWeight.Medium,
                                fontSize = 11.5.sp,
                                lineHeight = 18.sp
                            )
                        }
                    }
                }

                DsGameButton(
                    onClick = { if (selectedTab == 0) onOpenPantomime() else onOpenDowr() },
                    variant = if (selectedTab == 0) GameButtonVariant.SUCCESS else GameButtonVariant.SECONDARY_BLUE,
                    modifier = Modifier.fillMaxWidth(),
                    height = 48.dp
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Icon(Icons.Rounded.PlayArrow, contentDescription = null, modifier = Modifier.size(18.dp))
                        Text(
                            text = if (selectedTab == 0) "رفتن به راه‌اندازی پانتومیم" else "رفتن به راه‌اندازی بازی دُور",
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 13.5.sp
                        )
                    }
                }
            }
        }

        // Golden Crystal Rate Us Card (Google Play, Myket, Cafe Bazaar)
        DsJewelFrame(modifier = Modifier.fillMaxWidth(), tone = JewelFrameTone.GOLD) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Row(horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                    repeat(5) {
                        Icon(
                            imageVector = Icons.Rounded.Star,
                            contentDescription = null,
                            tint = Color(0xFFFFE047),
                            modifier = Modifier.size(26.dp)
                        )
                    }
                }
                Text(
                    text = "امتیاز به ما و ثبت نظر",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = GameColors.GoldBright,
                    textAlign = TextAlign.Center
                )
                Text(
                    text = "اگر از بازی پانتوم دور لذت بردید، با ثبت ۵ ستاره و نظر خودتان از ما حمایت کنید!",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFFFFF3CC),
                    textAlign = TextAlign.Center
                )

                Column(
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    DsGameButton(
                        onClick = {
                            openStore(
                                "market://details?id=$PKG_NAME",
                                "https://play.google.com/store/apps/details?id=$PKG_NAME"
                            )
                        },
                        variant = GameButtonVariant.PRIMARY_GOLD,
                        modifier = Modifier.fillMaxWidth(),
                        height = 50.dp,
                        contentPadding = PaddingValues(horizontal = 16.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Icon(Icons.Rounded.Star, contentDescription = null, modifier = Modifier.size(18.dp))
                                Text("ثبت نظر در گوگل پلی", fontWeight = FontWeight.ExtraBold, fontSize = 13.5.sp)
                            }
                            Icon(Icons.Rounded.OpenInNew, contentDescription = null, modifier = Modifier.size(16.dp))
                        }
                    }

                    DsGameButton(
                        onClick = {
                            openStore(
                                "myket://comment?id=$PKG_NAME",
                                "https://myket.ir/app/$PKG_NAME"
                            )
                        },
                        variant = GameButtonVariant.PRIMARY_GOLD,
                        modifier = Modifier.fillMaxWidth(),
                        height = 50.dp,
                        contentPadding = PaddingValues(horizontal = 16.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Icon(Icons.Rounded.Star, contentDescription = null, modifier = Modifier.size(18.dp))
                                Text("ثبت نظر در مایکت", fontWeight = FontWeight.ExtraBold, fontSize = 13.5.sp)
                            }
                            Icon(Icons.Rounded.OpenInNew, contentDescription = null, modifier = Modifier.size(16.dp))
                        }
                    }

                    DsGameButton(
                        onClick = {
                            openStore(
                                "bazaar://details?id=$PKG_NAME",
                                "https://cafebazaar.ir/app/$PKG_NAME"
                            )
                        },
                        variant = GameButtonVariant.PRIMARY_GOLD,
                        modifier = Modifier.fillMaxWidth(),
                        height = 50.dp,
                        contentPadding = PaddingValues(horizontal = 16.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Icon(Icons.Rounded.Star, contentDescription = null, modifier = Modifier.size(18.dp))
                                Text("ثبت نظر در بازار", fontWeight = FontWeight.ExtraBold, fontSize = 13.5.sp)
                            }
                            Icon(Icons.Rounded.OpenInNew, contentDescription = null, modifier = Modifier.size(16.dp))
                        }
                    }
                }
            }
        }
    }
}
