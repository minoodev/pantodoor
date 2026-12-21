package ir.blpsoft.pantomdoor.core

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.sin

class SoundEffects(private val context: Context) {
    private val scope = CoroutineScope(Dispatchers.Default)
    var soundEnabled: Boolean = true
    var vibrateEnabled: Boolean = true

    private fun playTone(freqHz: Double, durationMs: Int, volume: Double = 0.25) {
        if (!soundEnabled) return
        scope.launch {
            val sampleRate = 44100
            val count = (sampleRate * (durationMs / 1000.0)).toInt()
            val samples = ShortArray(count)
            for (i in 0 until count) {
                val env = when {
                    i < 400 -> i / 400.0
                    i > count - 600 -> (count - i) / 600.0
                    else -> 1.0
                }
                val wave = sin(2.0 * PI * i / (sampleRate / freqHz))
                samples[i] = (wave * env * volume * Short.MAX_VALUE).toInt().toShort()
            }

            try {
                val track = AudioTrack.Builder()
                    .setAudioAttributes(
                        AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_GAME)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                            .build()
                    )
                    .setAudioFormat(
                        AudioFormat.Builder()
                            .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                            .setSampleRate(sampleRate)
                            .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                            .build()
                    )
                    .setBufferSizeInBytes(samples.size * 2)
                    .setTransferMode(AudioTrack.MODE_STATIC)
                    .build()

                track.write(samples, 0, samples.size)
                track.play()
                Thread.sleep(durationMs.toLong() + 40L)
                track.release()
            } catch (_: Exception) {
                // Ignore audio hardware issues silently
            }
        }
    }

    fun vibrate(durationMs: Long = 45L) {
        if (!vibrateEnabled) return
        try {
            val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val vm = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
                vm.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                context.getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator.vibrate(VibrationEffect.createOneShot(durationMs, VibrationEffect.DEFAULT_AMPLITUDE))
            } else {
                @Suppress("DEPRECATION")
                vibrator.vibrate(durationMs)
            }
        } catch (_: Exception) {
            // Ignore missing vibrator
        }
    }

    fun playCorrect() {
        playTone(523.25, 110, 0.28)
        playTone(783.99, 180, 0.30)
        vibrate(55)
    }

    fun playSkip() {
        playTone(340.0, 120, 0.18)
    }

    fun playFoul() {
        playTone(170.0, 220, 0.28)
        vibrate(140)
    }

    fun playTick(urgent: Boolean) {
        playTone(if (urgent) 960.0 else 620.0, 55, if (urgent) 0.22 else 0.12)
    }

    fun playTimeUp() {
        playTone(440.0, 180, 0.25)
        playTone(280.0, 280, 0.26)
        vibrate(220)
    }

    fun playVictory() {
        playTone(523.25, 150, 0.25)
        playTone(659.25, 150, 0.25)
        playTone(783.99, 320, 0.30)
        vibrate(120)
    }
}
