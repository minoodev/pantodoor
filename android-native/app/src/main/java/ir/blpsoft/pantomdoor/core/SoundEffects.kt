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
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.sin

class SoundEffects(private val context: Context) {
    private val scope = CoroutineScope(Dispatchers.Default)
    private var musicJob: Job? = null
    @Volatile private var currentRemainingSec: Int = 120
    @Volatile private var currentTotalSec: Int = 120

    var soundEnabled: Boolean = true
    var vibrateEnabled: Boolean = true

    private fun playToneSync(freqHz: Double, durationMs: Int, volume: Double = 0.25) {
        if (!soundEnabled) return
        val sampleRate = 22050
        val count = (sampleRate * (durationMs / 1000.0)).toInt().coerceAtLeast(1)
        val samples = ShortArray(count)
        for (i in 0 until count) {
            val env = when {
                i < 160 -> i / 160.0
                i > count - 260 -> (count - i) / 260.0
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
            Thread.sleep(durationMs.toLong() + 25L)
            track.release()
        } catch (_: Exception) {
            // Ignore audio hardware issues silently
        }
    }

    private fun playTone(freqHz: Double, durationMs: Int, volume: Double = 0.25) {
        if (!soundEnabled) return
        scope.launch { playToneSync(freqHz, durationMs, volume) }
    }

    /**
     * Starts an escalating background tension loop that speeds up and grows
     * more dramatic as the 2-minute countdown approaches 00:00.
     */
    fun startTensionMusic(remainingSec: Int, totalSec: Int) {
        currentRemainingSec = remainingSec
        currentTotalSec = totalSec.coerceAtLeast(1)
        if (musicJob?.isActive == true || !soundEnabled) return

        val calmNotes = doubleArrayOf(220.0, 261.63, 293.66, 329.63)
        val tenseNotes = doubleArrayOf(220.0, 233.08, 293.66, 207.65)
        val dangerNotes = doubleArrayOf(440.0, 466.16, 440.0, 587.33)
        var step = 0

        musicJob = scope.launch {
            while (isActive) {
                if (!soundEnabled) {
                    delay(200L)
                    continue
                }
                val rem = currentRemainingSec
                val ratio = rem.toDouble() / currentTotalSec.toDouble()
                val (intervalMs, freq, vol) = when {
                    rem <= 10 -> Triple(175L, dangerNotes[step % dangerNotes.size], 0.20)
                    rem <= 25 -> Triple(240L, tenseNotes[step % tenseNotes.size], 0.16)
                    ratio <= 0.5 -> Triple(340L, calmNotes[step % calmNotes.size] * 1.12, 0.13)
                    else -> Triple(440L, calmNotes[step % calmNotes.size], 0.10)
                }
                playToneSync(freq, (intervalMs * 0.55).toInt(), vol)
                step += 1
                delay((intervalMs * 0.45).toLong().coerceAtLeast(40L))
            }
        }
    }

    fun updateTensionProgress(remainingSec: Int, totalSec: Int) {
        currentRemainingSec = remainingSec
        currentTotalSec = totalSec.coerceAtLeast(1)
    }

    fun stopTensionMusic() {
        musicJob?.cancel()
        musicJob = null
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
        scope.launch {
            playToneSync(523.25, 95, 0.28)
            playToneSync(783.99, 150, 0.30)
        }
        vibrate(55)
    }

    fun playSkip() {
        playTone(340.0, 110, 0.18)
    }

    fun playFoul() {
        playTone(165.0, 220, 0.28)
        vibrate(140)
    }

    fun playBombPenalty() {
        scope.launch {
            playToneSync(130.0, 180, 0.35)
            playToneSync(92.5, 240, 0.38)
            playToneSync(65.4, 340, 0.38)
        }
        vibrate(320)
    }

    fun playTick(urgent: Boolean) {
        playTone(if (urgent) 960.0 else 620.0, 55, if (urgent) 0.22 else 0.12)
    }

    fun playTimeUp() {
        scope.launch {
            playToneSync(440.0, 170, 0.25)
            playToneSync(280.0, 260, 0.26)
        }
        vibrate(220)
    }

    fun playVictory() {
        scope.launch {
            playToneSync(523.25, 130, 0.25)
            playToneSync(659.25, 130, 0.25)
            playToneSync(783.99, 280, 0.30)
        }
        vibrate(120)
    }
}
